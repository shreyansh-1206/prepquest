import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const EXTRACTION_PROMPT = `You are an expert at extracting multiple-choice questions from educational documents.

Extract ALL multiple-choice questions from the following text. For each question, return a JSON array with this exact structure:
[
  {
    "text": "The question text",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct_answer": 0,
    "explanation": "Brief explanation of why this is correct",
    "difficulty": "easy",
    "category": "aptitude",
    "company": "general",
    "xp_reward": 15,
    "coin_reward": 5
  }
]

Rules:
- difficulty must be one of: "easy", "medium", "hard"
- category must be one of: "aptitude", "coding", "reasoning", "verbal", "technical"
- company must be one of: "tcs", "amazon", "infosys", "google", "wipro", "microsoft", "general"
- xp_reward: 15 for easy, 25 for medium, 35 for hard
- coin_reward: 5 for easy, 10 for medium, 15 for hard
- correct_answer is the 0-based index of the correct option
- If you cannot determine the correct answer, use 0 as a placeholder
- Return ONLY the JSON array, no markdown, no extra text
- IMPORTANT: Ensure proper spacing between words in the question text and options. Do not squash words together (e.g., use "CHOOSE THE CORRECT SYNONYM", not "CHOOSETHECORRECTSYNONYM").

Document content:
`;

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    if (!['admin', 'super_admin'].includes(profile?.role ?? '')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const fileId = formData.get('fileId') as string | null;

    if (!file || !fileId) {
      return NextResponse.json({ error: 'No file or fileId provided' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    let textContent = '';

    // ── Extract text from file ──────────────────────────────────────────────────
    if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
      if (typeof global.DOMMatrix === 'undefined') {
        (global as any).DOMMatrix = class DOMMatrix {
          a=1; b=0; c=0; d=1; e=0; f=0;
          constructor() {}
        };
      }
      try {
        const PDFParser = require('pdf2json');
        textContent = await new Promise<string>((resolve, reject) => {
          const pdfParser = new PDFParser(null, 1);
          pdfParser.on('pdfParser_dataError', (errData: any) => reject(errData.parserError));
          pdfParser.on('pdfParser_dataReady', () => resolve(pdfParser.getRawTextContent()));
          pdfParser.parseBuffer(buffer);
        });
      } catch (pdfError: any) {
        console.error('PDF extraction error:', pdfError);
        return NextResponse.json({ error: `PDF extraction failed: ${pdfError.message}` }, { status: 500 });
      }
    } else if (file.name.endsWith('.docx')) {
      const mammoth = await import('mammoth');
      const result = await mammoth.extractRawText({ buffer });
      textContent = result.value;
    } else {
      textContent = buffer.toString('utf-8');
    }

    if (!textContent || textContent.trim().length < 50) {
      return NextResponse.json({ error: 'Could not extract text from file. Please ensure it contains readable text.' }, { status: 400 });
    }

    // Truncate to fit within Groq context window
    const truncated = textContent.slice(0, 12000);

    // ── Call Groq API (OpenAI-compatible, FREE tier) ────────────────────────────
    const groqApiKey = process.env.GROQ_API_KEY ?? '';
    if (!groqApiKey || groqApiKey === 'PASTE_YOUR_GROQ_KEY_HERE') {
      return NextResponse.json({ error: '[GROQ-TRACE-V2] Groq API key not configured. Add GROQ_API_KEY to your environment variables.' }, { status: 500 });
    }

    const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${groqApiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'You are an expert at extracting multiple-choice questions from educational documents. You always return valid JSON arrays only, with no additional text or markdown.',
          },
          {
            role: 'user',
            content: EXTRACTION_PROMPT + truncated,
          },
        ],
        temperature: 0.2,
        max_tokens: 8000,
      }),
    });

    if (!groqResponse.ok) {
      const errText = await groqResponse.text();
      console.error('Groq API Error:', groqResponse.status, errText);
      return NextResponse.json({ error: `Groq API Error: ${groqResponse.statusText}. Check your GROQ_API_KEY.` }, { status: 500 });
    }

    const groqResult = await groqResponse.json();
    const responseText: string = groqResult.choices?.[0]?.message?.content ?? '';

    // ── Parse the JSON response ─────────────────────────────────────────────────
    let extractedQuestions: object[] = [];
    try {
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        extractedQuestions = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON array found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse Groq response:', responseText);
      return NextResponse.json({ error: `[GROQ-TRACE-V2] AI could not extract questions from this document. Please try a different file.` }, { status: 422 });
    }

    if (extractedQuestions.length === 0) {
      return NextResponse.json({ error: '[GROQ-TRACE-V2] No questions found in document.' }, { status: 422 });
    }

    // ── Save to database for admin review ───────────────────────────────────────
    const toInsert = extractedQuestions.map(q => ({
      file_id: fileId,
      question_data: q,
      status: 'pending' as const,
    }));

    const { data: saved, error: dbError } = await supabase.from('extracted_questions').insert(toInsert).select();
    if (dbError) return NextResponse.json({ error: `[GROQ-TRACE-V2] ${dbError.message}` }, { status: 500 });

    await supabase.from('uploaded_files').update({ status: 'done' }).eq('id', fileId);

    return NextResponse.json({ questions: saved, count: saved?.length ?? 0 });

  } catch (error) {
    console.error('Extract questions error:', error);
    const msg = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: `[GROQ-TRACE-V2] ${msg}` }, { status: 500 });
  }
}
