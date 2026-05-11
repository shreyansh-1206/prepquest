import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Run with: node --env-file=.env.local scripts/seed-questions.mjs");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const companies = ['tcs', 'amazon', 'infosys', 'google', 'wipro'];
const sections = ['aptitude', 'reasoning', 'verbal'];

const templates = {
  aptitude: [
    { text: "What is 20% of 150?", options: ["20", "30", "40", "50"], correct: 1 },
    { text: "If a train travels at 60 km/h, how far will it go in 3.5 hours?", options: ["180 km", "200 km", "210 km", "240 km"], correct: 2 },
    { text: "Solve for x: 3x + 15 = 45", options: ["5", "10", "15", "20"], correct: 1 },
    { text: "What is the square root of 144?", options: ["10", "12", "14", "16"], correct: 1 },
    { text: "If the cost price is $80 and selling price is $100, what is the profit percentage?", options: ["20%", "25%", "30%", "40%"], correct: 1 }
  ],
  reasoning: [
    { text: "If A is taller than B, and B is taller than C, who is the tallest?", options: ["A", "B", "C", "Cannot be determined"], correct: 0 },
    { text: "What comes next in the sequence: 2, 4, 8, 16, ...", options: ["24", "30", "32", "64"], correct: 2 },
    { text: "All cats are mammals. Fluffy is a cat. Therefore, Fluffy is a...", options: ["Dog", "Reptile", "Mammal", "Bird"], correct: 2 },
    { text: "Find the odd one out.", options: ["Apple", "Banana", "Carrot", "Orange"], correct: 2 },
    { text: "If 'MOCK' is coded as 'NPDL', how is 'TEST' coded?", options: ["UFTU", "UFUT", "VGUV", "TSET"], correct: 0 }
  ],
  verbal: [
    { text: "Choose the synonym for 'Abundant':", options: ["Scarce", "Plentiful", "Empty", "Rare"], correct: 1 },
    { text: "Identify the antonym for 'Expand':", options: ["Grow", "Increase", "Shrink", "Multiply"], correct: 2 },
    { text: "Find the correct spelling:", options: ["Accommodate", "Accomodate", "Acommodate", "Acomodate"], correct: 0 },
    { text: "Complete the sentence: She ______ to the store yesterday.", options: ["go", "goes", "went", "gone"], correct: 2 },
    { text: "What is the plural of 'Focus'?", options: ["Focuses", "Foci", "Both A and B", "None of the above"], correct: 2 }
  ]
};

async function seed() {
  console.log('Starting question seeding...');
  const questionsToInsert = [];

  for (const company of companies) {
    for (const section of sections) {
      // Generate 50 questions
      for (let i = 0; i < 50; i++) {
        const template = templates[section][i % templates[section].length];
        
        // Add some variation so they aren't identical
        const varText = `[Mock #${i + 1}] ${template.text}`;
        
        questionsToInsert.push({
          text: varText,
          options: template.options,
          correct_answer: template.correct,
          explanation: `This is a mock explanation for question #${i + 1} (${company} - ${section}).`,
          difficulty: i % 3 === 0 ? 'hard' : i % 2 === 0 ? 'medium' : 'easy',
          category: section,
          company: company,
          xp_reward: i % 3 === 0 ? 35 : i % 2 === 0 ? 25 : 15,
          coin_reward: i % 3 === 0 ? 15 : i % 2 === 0 ? 10 : 5,
          status: 'active',
          created_by: null // system generated
        });
      }
    }
  }

  console.log(`Prepared ${questionsToInsert.length} questions. Inserting in batches of 100...`);

  const batchSize = 100;
  for (let i = 0; i < questionsToInsert.length; i += batchSize) {
    const batch = questionsToInsert.slice(i, i + batchSize);
    const { error } = await supabase.from('questions').insert(batch);
    if (error) {
      console.error(`Error inserting batch ${i / batchSize + 1}:`, error);
    } else {
      console.log(`Inserted batch ${i / batchSize + 1}`);
    }
  }

  console.log('Seeding complete! 750 questions generated.');
}

seed().catch(console.error);
