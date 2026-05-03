import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.resolve(__dirname, '../.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
envContent.split('\n').forEach(line => {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    const key = match[1];
    let value = match[2] || '';
    if (value.length > 0 && value.charAt(0) === '"' && value.charAt(value.length - 1) === '"') {
      value = value.replace(/\\n/gm, '\n');
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
});

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const mockQuestions = [
  { text: 'If the sum of two numbers is 15 and their difference is 3...', category: 'aptitude', difficulty: 'easy', company: 'TCS', xp_reward: 15, coin_reward: 5, status: 'active', options: ['A: 9 and 6', 'B: 10 and 5', 'C: 12 and 3', 'D: 8 and 7'], correct_answer: 0 },
  { text: 'Find the next number in the series: 2, 6, 12, 20...', category: 'reasoning', difficulty: 'medium', company: 'Infosys', xp_reward: 25, coin_reward: 10, status: 'active', options: ['A: 30', 'B: 24', 'C: 28', 'D: 32'], correct_answer: 0 },
  { text: 'Implement a function to reverse a linked list...', category: 'coding', difficulty: 'hard', company: 'Amazon', xp_reward: 35, coin_reward: 15, status: 'active', options: ['A: O(n) Time, O(1) Space', 'B: O(n) Time, O(n) Space', 'C: O(1) Time, O(1) Space', 'D: O(n^2) Time, O(1) Space'], correct_answer: 0 },
  { text: 'Choose the correct synonym for "Ephemeral"...', category: 'verbal', difficulty: 'easy', company: 'general', xp_reward: 15, coin_reward: 5, status: 'active', options: ['A: Eternal', 'B: Short-lived', 'C: Strong', 'D: Weak'], correct_answer: 1 },
  { text: 'What is the time complexity of merge sort?', category: 'coding', difficulty: 'medium', company: 'Google', xp_reward: 25, coin_reward: 10, status: 'active', options: ['A: O(n)', 'B: O(n^2)', 'C: O(n log n)', 'D: O(log n)'], correct_answer: 2 },
  { text: 'A train 150m long passes a pole in 15 seconds...', category: 'aptitude', difficulty: 'medium', company: 'TCS', xp_reward: 25, coin_reward: 10, status: 'active', options: ['A: 10 m/s', 'B: 15 m/s', 'C: 20 m/s', 'D: 25 m/s'], correct_answer: 0 },
  { text: 'Find the odd one out: Lion, Tiger, Elephant...', category: 'reasoning', difficulty: 'easy', company: 'Wipro', xp_reward: 15, coin_reward: 5, status: 'active', options: ['A: Lion', 'B: Tiger', 'C: Elephant', 'D: Dog'], correct_answer: 2 },
  { text: 'Design a URL shortener system...', category: 'coding', difficulty: 'hard', company: 'Google', xp_reward: 35, coin_reward: 15, status: 'active', options: ['A: Use SQL', 'B: Base62 Encoding', 'C: Just UUIDs', 'D: Redis only'], correct_answer: 1 },
];

const mockQuizzes = [
  { title: 'TCS NQT 2026 — Full Mock', category: 'aptitude', duration: 60, passing_score: 60, xp_reward: 150, coin_reward: 50, status: 'active', company: 'TCS', is_live: false },
  { title: 'Amazon Coding Challenge', category: 'coding', duration: 45, passing_score: 70, xp_reward: 200, coin_reward: 80, status: 'active', company: 'Amazon', is_live: false },
  { title: 'Infosys Reasoning Sprint', category: 'reasoning', duration: 30, passing_score: 65, xp_reward: 100, coin_reward: 30, status: 'active', company: 'Infosys', is_live: false },
  { title: 'Verbal Ability Master Test', category: 'verbal', duration: 40, passing_score: 75, xp_reward: 120, coin_reward: 40, status: 'active', company: 'general', is_live: false },
  { title: 'Google System Design Prep', category: 'coding', duration: 90, passing_score: 80, xp_reward: 300, coin_reward: 100, status: 'active', company: 'Google', is_live: false },
  { title: 'Wipro NLTH Mock 2026', category: 'aptitude', duration: 75, passing_score: 60, xp_reward: 180, coin_reward: 60, status: 'active', company: 'Wipro', is_live: false },
];

async function seed() {
  console.log('Fetching super_admin user...');
  const { data: profiles } = await supabase.from('profiles').select('id').eq('role', 'super_admin').limit(1);
  const adminId = profiles?.[0]?.id;

  if (!adminId) {
    console.error('No super_admin found to attach data to. Create an admin user first!');
    process.exit(1);
  }

  console.log('Inserting 8 mock questions...');
  const qsToInsert = mockQuestions.map(q => ({ ...q, created_by: adminId }));
  const { data: insertedQs, error: qErr } = await supabase.from('questions').insert(qsToInsert).select('id');
  
  if (qErr) {
    console.error('Failed to insert questions:', qErr);
    return;
  }

  console.log('Inserting 6 mock quizzes...');
  const quizzesToInsert = mockQuizzes.map(qz => ({ ...qz, created_by: adminId }));
  const { data: insertedQuizzes, error: qzErr } = await supabase.from('quizzes').insert(quizzesToInsert).select('id');

  if (qzErr) {
    console.error('Failed to insert quizzes:', qzErr);
    return;
  }

  console.log('Linking questions to quizzes...');
  for (const quiz of insertedQuizzes) {
    // Link 2 random questions to each quiz
    const q1 = insertedQs[Math.floor(Math.random() * insertedQs.length)].id;
    let q2 = insertedQs[Math.floor(Math.random() * insertedQs.length)].id;
    while (q1 === q2) q2 = insertedQs[Math.floor(Math.random() * insertedQs.length)].id;

    await supabase.from('quiz_questions').insert([
      { quiz_id: quiz.id, question_id: q1, sort_order: 0 },
      { quiz_id: quiz.id, question_id: q2, sort_order: 1 },
    ]);
  }

  console.log('Database successfully seeded with mock company questions and quizzes!');
}

seed().catch(console.error);
