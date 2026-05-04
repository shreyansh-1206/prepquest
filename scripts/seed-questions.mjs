import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Very basic env parser
const envPath = path.resolve(__dirname, '../.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
envContent.split('\n').forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) {
    process.env[match[1].trim()] = match[2].trim();
  }
});

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Basic pool of generic question templates to duplicate and randomize
const baseQuestions = [
  { category: 'aptitude', difficulty: 'easy', text: 'If 2x = 10, what is x?', options: ['5', '10', '2', '20'], correct_answer: 0, explanation: 'Divide both sides by 2.' },
  { category: 'aptitude', difficulty: 'medium', text: 'A train 120m long passes a pole in 6s. Speed?', options: ['20 m/s', '72 km/hr', 'Both A and B', 'None'], correct_answer: 2, explanation: 'Speed = D/T = 120/6 = 20 m/s = 72 km/hr.' },
  { category: 'coding', difficulty: 'easy', text: 'What is the time complexity of accessing an array element by index?', options: ['O(1)', 'O(n)', 'O(log n)', 'O(n^2)'], correct_answer: 0, explanation: 'Arrays provide constant time access.' },
  { category: 'coding', difficulty: 'medium', text: 'Which data structure uses LIFO?', options: ['Queue', 'Stack', 'Tree', 'Graph'], correct_answer: 1, explanation: 'Stack is Last-In-First-Out.' },
  { category: 'reasoning', difficulty: 'hard', text: 'If A is B\'s brother, and C is B\'s mother. How is A related to C?', options: ['Son', 'Nephew', 'Brother', 'Father'], correct_answer: 0, explanation: 'A is the son of C.' },
  { category: 'verbal', difficulty: 'medium', text: 'Synonym of "Abundant"?', options: ['Scarce', 'Plentiful', 'Rare', 'Few'], correct_answer: 1, explanation: 'Abundant means plentiful.' },
];

async function seed() {
  console.log('Fetching quizzes...');
  const { data: quizzes, error: qErr } = await supabase.from('quizzes').select('id, title');
  if (qErr) { console.error(qErr); return; }

  console.log(`Found ${quizzes.length} quizzes.`);

  for (const quiz of quizzes) {
    console.log(`Processing quiz: ${quiz.title} (${quiz.id})`);
    
    // Check how many questions it currently has
    const { count } = await supabase
      .from('quiz_questions')
      .select('*', { count: 'exact', head: true })
      .eq('quiz_id', quiz.id);

    const currentCount = count || 0;
    if (currentCount >= 50) {
      console.log(`- Already has ${currentCount} questions. Skipping.`);
      continue;
    }

    const needed = 50 - currentCount;
    console.log(`- Needs ${needed} more questions.`);

    // Generate questions
    const newQuestions = [];
    for (let i = 0; i < needed; i++) {
      const template = baseQuestions[i % baseQuestions.length];
      newQuestions.push({
        text: `[Q${currentCount + i + 1}] ${template.text} (Auto-generated for ${quiz.title})`,
        options: template.options,
        correct_answer: template.correct_answer,
        explanation: template.explanation,
        difficulty: template.difficulty,
        category: template.category,
        company: 'general',
        xp_reward: 10 + Math.floor(Math.random() * 20),
        coin_reward: 5 + Math.floor(Math.random() * 10),
        status: 'active'
      });
    }

    // Insert into questions table
    const { data: insertedQs, error: insErr } = await supabase
      .from('questions')
      .insert(newQuestions)
      .select('id');

    if (insErr || !insertedQs) {
      console.error('- Failed to insert questions:', insErr);
      continue;
    }

    // Link to quiz_questions
    const links = insertedQs.map((q, idx) => ({
      quiz_id: quiz.id,
      question_id: q.id,
      sort_order: currentCount + idx + 1
    }));

    const { error: linkErr } = await supabase
      .from('quiz_questions')
      .insert(links);

    if (linkErr) {
      console.error('- Failed to link questions:', linkErr);
    } else {
      console.log(`- Successfully added ${needed} questions!`);
      
      // Update quiz question_count
      await supabase.from('quizzes').update({ question_count: 50 }).eq('id', quiz.id);
    }
  }

  console.log('Seeding complete!');
}

seed();
