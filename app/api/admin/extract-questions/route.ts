import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? '');

const EXTRACTION_PROMPT = `You are an expert at extracting multiple-choice questions from educational assessment documents.

Extract ALL multiple-choice questions from the following text. For each question, return a JSON array with this exact structure:
[
  {
    "text": "The question text",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct_answer": 0,  // index of correct option (0-based)
    "explanation": "Brief step-by-step solution breakdown",
    "difficulty": "easy" | "medium" | "hard",
    "domain": "Quantitative Aptitude" | "Logical Reasoning" | "Verbal Ability" | "Reading Comprehension" | "Grammar" | "Programming" | "DSA" | "Operating Systems" | "DBMS" | "Computer Networks" | "OOP" | "SQL" | "System Design",
    "category": "verbal" | "aptitude" | "technical",
    "subject": "Name of the subject (e.g., Computer Science, Aptitude, English)",
    "topic": "Name of specific topic (e.g., Arrays, Time and Work, Reading Comprehension)",
    "company": "amazon" | "microsoft" | "google" | "adobe" | "oracle" | "tcs" | "infosys" | "capgemini" | "accenture" | "wipro" | "cognizant" | "flipkart" | "general"
  }
]

If you cannot determine the correct answer, use 0 as a placeholder.
If you cannot determine difficulty, default to "medium".
If you cannot determine domain, select the closest fit from the list above.
Return ONLY the JSON array, no markdown wrappers or extra text.
IMPORTANT: Ensure proper spacing between words in the question text and options. Do not squash words together.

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

    let responseText = '';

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
          
          pdfParser.on('pdfParser_dataError', (errData: any) => {
            console.error('pdf2json error:', errData.parserError);
            reject(errData.parserError);
          });
          
          pdfParser.on('pdfParser_dataReady', () => {
            resolve(pdfParser.getRawTextContent());
          });
          
          pdfParser.parseBuffer(buffer);
        });

      } catch (pdfError: any) {
        console.error('PDF extraction error:', pdfError);
        return NextResponse.json({ error: `PDF extraction failed: ${pdfError.message}` }, { status: 500 });
      }
    } else {
      if (file.name.endsWith('.docx')) {
        const mammoth = await import('mammoth');
        const result = await mammoth.extractRawText({ buffer });
        textContent = result.value;
      } else {
        textContent = buffer.toString('utf-8');
      }
    }

    if (!textContent || textContent.trim().length < 50) {
      return NextResponse.json({ error: 'Could not extract text from file. Please ensure it contains readable text.' }, { status: 400 });
    }

    // Truncate if too long for API
    const truncated = textContent.slice(0, 15000);

    // Call Gemini using native fetch
    const apiKey = process.env.GEMINI_API_KEY ?? '';
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    
    const geminiResponse = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: EXTRACTION_PROMPT + truncated }]
        }],
        generationConfig: {
          temperature: 0.2,
        }
      })
    });

    if (!geminiResponse.ok) {
      const errText = await geminiResponse.text();
      console.error('Gemini API Error:', geminiResponse.status, errText);
      throw new Error(`Gemini API Error: ${geminiResponse.statusText}`);
    }

    const result = await geminiResponse.json();
    responseText = result.candidates?.[0]?.content?.parts?.[0]?.text || '';

    // Parse JSON from response
    let extractedQuestions: object[] = [];
    try {
      // Extract JSON array from response (Gemini sometimes adds markdown fences)
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        extractedQuestions = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON array found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse Gemini response:', responseText);
      return NextResponse.json({ error: 'AI could not extract questions from this document. Please try a different file.' }, { status: 422 });
    }

    if (extractedQuestions.length === 0) {
      return NextResponse.json({ error: 'No questions found in document.' }, { status: 422 });
    }

    // Save extracted questions to DB for review
    const toInsert = extractedQuestions.map(q => ({
      file_id: fileId,
      question_data: q,
      status: 'pending' as const,
    }));

    const { data: saved, error: dbError } = await supabase.from('extracted_questions').insert(toInsert).select();
    if (dbError) return NextResponse.json({ error: dbError.message }, { status: 500 });

    // Update file status to done
    await supabase.from('uploaded_files').update({ status: 'done' }).eq('id', fileId);

    return NextResponse.json({ questions: saved, count: saved?.length ?? 0 });
  } catch (error) {
    console.error('Extract questions error:', error);
    const msg = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
