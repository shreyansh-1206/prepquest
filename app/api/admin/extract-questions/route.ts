import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const EXTRACTION_PROMPT = `You are an expert at extracting multiple-choice questions from educational assessment documents.

Look through the ENTIRE document carefully — every page, every section, every question. 
Extract ALL multiple-choice questions. Do NOT stop early or skip questions.

For each question, return a JSON array with this exact structure:
[
  {
    "text": "The full question text, exactly as written",
    "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
    "correct_answer": 0,
    "explanation": "Brief step-by-step solution breakdown",
    "difficulty": "easy" | "medium" | "hard",
    "domain": "Quantitative Aptitude" | "Logical Reasoning" | "Verbal Ability" | "Reading Comprehension" | "Grammar" | "Programming" | "DSA" | "Operating Systems" | "DBMS" | "Computer Networks" | "OOP" | "SQL" | "System Design",
    "category": "verbal" | "aptitude" | "technical",
    "subject": "Name of the subject (e.g., Computer Science, Aptitude, English)",
    "topic": "Name of specific topic (e.g., Arrays, Time and Work, Reading Comprehension)",
    "company": "amazon" | "microsoft" | "google" | "adobe" | "oracle" | "tcs" | "infosys" | "capgemini" | "accenture" | "wipro" | "cognizant" | "flipkart" | "general"
  }
]

Rules:
- correct_answer is the 0-based index of the correct option. If not indicated, use 0 as a placeholder.
- If difficulty is not stated, default to "medium".
- If domain is unclear, pick the closest match from the list.
- If company cannot be determined, use "general".
- Include questions with 2, 3, or 4 options — pad with empty strings if fewer than 4 options.
- Do NOT merge separate questions into one.
- Do NOT create duplicate questions or extract the same question multiple times.
- Do NOT extract section headings, page numbers, instructions, or reading passage titles as individual questions.
- Ensure the extracted question count matches 1-to-1 with the actual numbered questions in the document.
- Preserve exact question text and option text including any code snippets or mathematical expressions.
- Return ONLY the JSON array — no markdown code fences, no commentary, no extra text.
`;

/** Upload a file to Gemini File API and return its URI + name for cleanup */
async function uploadToGeminiFileAPI(
  buffer: Buffer,
  mimeType: string,
  displayName: string,
  apiKey: string
): Promise<{ fileUri: string; fileName: string }> {
  const uploadUrl = `https://generativelanguage.googleapis.com/upload/v1beta/files?key=${apiKey}`;

  // Resumable upload: initiate
  const initRes = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      'X-Goog-Upload-Protocol': 'resumable',
      'X-Goog-Upload-Command': 'start',
      'X-Goog-Upload-Header-Content-Length': buffer.length.toString(),
      'X-Goog-Upload-Header-Content-Type': mimeType,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ file: { display_name: displayName } }),
  });

  if (!initRes.ok) {
    const txt = await initRes.text();
    throw new Error(`Gemini File API init failed: ${initRes.status} ${txt}`);
  }

  const uploadSessionUrl = initRes.headers.get('x-goog-upload-url');
  if (!uploadSessionUrl) throw new Error('No upload session URL returned from Gemini File API');

  // Upload the actual bytes
  const uploadRes = await fetch(uploadSessionUrl, {
    method: 'POST',
    headers: {
      'Content-Length': buffer.length.toString(),
      'X-Goog-Upload-Offset': '0',
      'X-Goog-Upload-Command': 'upload, finalize',
    },
    body: new Uint8Array(buffer),
  });

  if (!uploadRes.ok) {
    const txt = await uploadRes.text();
    throw new Error(`Gemini File API upload failed: ${uploadRes.status} ${txt}`);
  }

  const fileData = await uploadRes.json();
  const fileUri: string = fileData.file?.uri;
  const fileName: string = fileData.file?.name;

  if (!fileUri) throw new Error('Gemini File API did not return a file URI');

  return { fileUri, fileName };
}

/** Delete uploaded file from Gemini File API after use */
async function deleteGeminiFile(fileName: string, apiKey: string) {
  try {
    await fetch(`https://generativelanguage.googleapis.com/v1beta/${fileName}?key=${apiKey}`, {
      method: 'DELETE',
    });
  } catch (e) {
    // Non-critical — files auto-expire after 48h anyway
    console.warn('Could not delete Gemini file:', e);
  }
}

/** For DOCX / plain-text files: fall back to sending extracted text as a text part */
async function extractTextFallback(buffer: Buffer, fileName: string): Promise<string> {
  if (fileName.endsWith('.docx')) {
    const mammoth = await import('mammoth');
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }
  return buffer.toString('utf-8');
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY ?? '';
  if (!apiKey) return NextResponse.json({ error: 'GEMINI_API_KEY not configured' }, { status: 500 });

  try {
    // Auth check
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

    const isPDF = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

    let geminiContents: object[];
    let uploadedFileName: string | null = null;

    if (isPDF) {
      // ── Strategy: Gemini Native PDF Vision ──────────────────────────────────
      // Upload the raw PDF bytes to Gemini File API, then reference the URI in
      // generateContent. Gemini reads the document visually — no text extraction,
      // no truncation, no word-merging issues.
      console.log(`[extract-questions] Uploading PDF (${buffer.length} bytes) to Gemini File API...`);

      const { fileUri, fileName } = await uploadToGeminiFileAPI(
        buffer,
        'application/pdf',
        file.name,
        apiKey
      );
      uploadedFileName = fileName;

      console.log(`[extract-questions] PDF uploaded → fileUri: ${fileUri}`);

      geminiContents = [{
        parts: [
          { text: EXTRACTION_PROMPT },
          { fileData: { mimeType: 'application/pdf', fileUri } },
        ],
      }];
    } else {
      // ── Fallback: DOCX / plain-text via text part ────────────────────────────
      const textContent = await extractTextFallback(buffer, file.name);
      if (!textContent || textContent.trim().length < 50) {
        return NextResponse.json({ error: 'Could not extract text from file. Please ensure it contains readable text.' }, { status: 400 });
      }

      geminiContents = [{
        parts: [{ text: EXTRACTION_PROMPT + '\n\nDocument content:\n' + textContent }],
      }];
    }

    // ── Call Gemini generateContent ─────────────────────────────────────────
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const geminiResponse = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: geminiContents,
        generationConfig: {
          temperature: 0.1,   // Very low — we want deterministic extraction
          maxOutputTokens: 16384, // Ample token limit for 50+ question extraction
          responseMimeType: 'text/plain',
        },
      }),
    });

    // Clean up uploaded file asap (fire-and-forget)
    if (uploadedFileName) {
      deleteGeminiFile(uploadedFileName, apiKey);
    }

    if (!geminiResponse.ok) {
      const errText = await geminiResponse.text();
      console.error('Gemini API Error:', geminiResponse.status, errText);
      throw new Error(`Gemini API Error ${geminiResponse.status}: ${errText.slice(0, 300)}`);
    }

    const result = await geminiResponse.json();
    const responseText: string = result.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

    // ── Parse the returned JSON array ───────────────────────────────────────
    let extractedQuestions: object[] = [];
    try {
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        extractedQuestions = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON array found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse Gemini response:', responseText.slice(0, 500));
      return NextResponse.json(
        { error: 'AI could not extract questions from this document. Please try a different file.' },
        { status: 422 }
      );
    }

    if (!Array.isArray(extractedQuestions) || extractedQuestions.length === 0) {
      return NextResponse.json({ error: 'No questions found in document.' }, { status: 422 });
    }

    console.log(`[extract-questions] Extracted ${extractedQuestions.length} questions from "${file.name}"`);

    // ── Persist to DB for admin review ──────────────────────────────────────
    const toInsert = extractedQuestions.map(q => ({
      file_id: fileId,
      question_data: q,
      status: 'pending' as const,
    }));

    const { data: saved, error: dbError } = await supabase.from('extracted_questions').insert(toInsert).select();
    if (dbError) return NextResponse.json({ error: dbError.message }, { status: 500 });

    await supabase.from('uploaded_files').update({ status: 'done' }).eq('id', fileId);

    return NextResponse.json({ questions: saved, count: saved?.length ?? 0 });
  } catch (error) {
    console.error('Extract questions error:', error);
    const msg = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
