import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Run with: node --env-file=.env.local scripts/seed-questions.mjs");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const companies = ['tcs', 'amazon', 'infosys', 'google', 'wipro'];
const categories = ['reading comprehension', 'sentence correction', 'vocabulary', 'grammar'];

const questionTemplates = {
  'reading comprehension': [
    { text: "Read the passage: 'Although modern tech increases efficiency, it can also lead to cognitive dependency.' What is the author's primary warning?", options: ["Technology is always bad.", "Dependency on technology is a risk.", "Efficiency is not important.", "Dependency leads to efficiency."], correct: 1, explanation: "The passage warns that increasing efficiency can lead to cognitive dependency, indicating a risk of over-relying on technology." },
    { text: "From the statement: 'Recent studies indicate a correlation between sleep quality and cognitive retention.' What can be inferred?", options: ["More sleep always makes you smarter.", "Sleep quality affects how well you remember things.", "Cognitive retention is irrelevant to sleep.", "Cognitive retention causes sleep."], correct: 1, explanation: "A correlation between sleep quality and cognitive retention implies that how well we sleep has an effect on our memory processes." },
    { text: "What is the tone of a passage that describes economic collapse as: 'A necessary realignment of bloated assets that, while painful, paves the path for robust future growth'?", options: ["Melancholic", "Indifferent", "Pragmatically optimistic", "Alarmist"], correct: 2, explanation: "The tone is pragmatically optimistic as it acknowledges the pain but focuses on the positive future outcome." }
  ],
  'sentence correction': [
    { text: "Identify the correction for: 'Each of the students have to submit their work.'", options: ["Each of the students has to submit their work.", "Each of the student has to submit their work.", "Each of the students have to submit his work.", "No correction needed"], correct: 0, explanation: "'Each' is a singular pronoun and requires the singular verb 'has'." },
    { text: "Correct the sentence: 'Being a rainy day, he decided to stay inside.'", options: ["Because of a rainy day, he stayed inside.", "As it was a rainy day, he decided to stay inside.", "It being a rainy day, he decided staying inside.", "No correction needed"], correct: 1, explanation: "The original sentence has a dangling modifier. 'As it was a rainy day' provides a clear subject for the clause." },
    { text: "Find the optimal choice: 'If he would have studied harder, he would have passed.'", options: ["If he had studied harder, he would have passed.", "If he studied harder, he would have passed.", "Had he would have studied harder, he would have passed.", "No correction needed"], correct: 0, explanation: "In conditional sentences referring to past events, the 'if' clause uses the past perfect tense ('had studied')." }
  ],
  'vocabulary': [
    { text: "Choose the synonym for 'Pragmatic':", options: ["Idealistic", "Practical", "Indifferent", "Playful"], correct: 1, explanation: "Pragmatic means dealing with things sensibly and realistically in a way that is based on practical rather than theoretical considerations." },
    { text: "Choose the antonym for 'Loquacious':", options: ["Talkative", "Silent", "Eloquent", "Articulate"], correct: 1, explanation: "Loquacious means talkative; therefore, silent or quiet is the antonym." },
    { text: "Choose the word that fits the context: 'The lawyer's arguments were so ______ that the jury was quickly convinced.'", options: ["redundant", "cogent", "spurious", "tenuous"], correct: 1, explanation: "'Cogent' means clear, logical, and convincing, which fits the context of convincing the jury." }
  ],
  'grammar': [
    { text: "Select the correct pronoun: 'Between you and ______, this plan is bound to fail.'", options: ["I", "me", "myself", "we"], correct: 1, explanation: "'Between' is a preposition and must be followed by object pronouns like 'me'." },
    { text: "Choose the correct verb: 'Three miles ______ too far to walk in this heat.'", options: ["is", "are", "were", "are being"], correct: 0, explanation: "Periods of time, sums of money, or distances are considered as singular units and take singular verbs." },
    { text: "Fill in the blank: 'Neither of the proposals ______ approved by the board.'", options: ["is", "are", "were", "are being"], correct: 0, explanation: "'Neither' is a singular subject and takes the singular verb 'is'." }
  ]
};

async function seed() {
  console.log('Cleaning up existing database records...');
  await supabase.from('quiz_questions').delete().neq('quiz_id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('quiz_attempts').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('quizzes').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('questions').delete().neq('id', '00000000-0000-0000-0000-000000000000');

  console.log('Starting question seeding...');
  const questionsToInsert = [];

  for (const company of companies) {
    for (const category of categories) {
      // Generate 40 questions per combination
      for (let i = 0; i < 40; i++) {
        const list = questionTemplates[category];
        const template = list[i % list.length];
        
        const varText = `[${company.toUpperCase()} Verbal #${i + 1}] ${template.text}`;
        
        questionsToInsert.push({
          text: varText,
          options: template.options,
          correct_answer: template.correct,
          explanation: template.explanation + ` (Batch variation #${i + 1} for ${company.toUpperCase()}).`,
          difficulty: i % 3 === 0 ? 'hard' : i % 2 === 0 ? 'medium' : 'easy',
          category: category,
          company: company,
          xp_reward: i % 3 === 0 ? 35 : i % 2 === 0 ? 25 : 15,
          coin_reward: i % 3 === 0 ? 15 : i % 2 === 0 ? 10 : 5,
          status: 'active',
          created_by: null
        });
      }
    }
  }

  console.log(`Prepared ${questionsToInsert.length} questions. Inserting in batches of 100...`);

  const insertedQuestions = [];
  const batchSize = 100;
  for (let i = 0; i < questionsToInsert.length; i += batchSize) {
    const batch = questionsToInsert.slice(i, i + batchSize);
    const { data, error } = await supabase.from('questions').insert(batch).select('*');
    if (error) {
      console.error(`Error inserting batch ${i / batchSize + 1}:`, error);
    } else {
      console.log(`Inserted batch ${i / batchSize + 1}`);
      if (data) insertedQuestions.push(...data);
    }
  }

  console.log(`Seeded ${insertedQuestions.length} questions. Now creating company quizzes...`);

  // Create quizzes for each company-category combination
  const quizzesToInsert = [];
  for (const company of companies) {
    for (const category of categories) {
      quizzesToInsert.push({
        title: `${company.toUpperCase()} ${category.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')} Challenge`,
        description: `Test your skills in ${category} matching ${company.toUpperCase()} placement standards.`,
        category: category,
        company: company,
        difficulty: 'medium',
        duration: 15,
        passing_score: 60,
        xp_reward: 150,
        coin_reward: 50,
        status: 'active',
        is_live: false,
        created_by: null
      });
    }
  }

  const { data: insertedQuizzes, error: quizError } = await supabase.from('quizzes').insert(quizzesToInsert).select('*');
  if (quizError || !insertedQuizzes) {
    console.error('Error seeding quizzes:', quizError);
    return;
  }

  console.log(`Seeded ${insertedQuizzes.length} quizzes. Linking questions to quizzes...`);

  const quizLinks = [];
  for (const quiz of insertedQuizzes) {
    // Get questions for this company and category
    const matchQs = insertedQuestions.filter(q => q.company === quiz.company && q.category === quiz.category);
    // Take first 5 questions
    const selectedQs = matchQs.slice(0, 5);
    selectedQs.forEach((q, idx) => {
      quizLinks.push({
        quiz_id: quiz.id,
        question_id: q.id,
        sort_order: idx
      });
    });
  }

  // Insert quiz_questions in batches
  for (let i = 0; i < quizLinks.length; i += batchSize) {
    const batch = quizLinks.slice(i, i + batchSize);
    const { error } = await supabase.from('quiz_questions').insert(batch);
    if (error) {
      console.error(`Error inserting quiz links batch:`, error);
    }
  }

  console.log('Database Seeding complete! Quizzes linked to questions successfully.');
}

seed().catch(console.error);
