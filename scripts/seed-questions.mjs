import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing env vars. Run with: node --env-file=.env.local scripts/seed-questions.mjs");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const companies = ['tcs', 'amazon', 'infosys', 'google', 'wipro'];
const categories = ['reading comprehension', 'sentence correction', 'vocabulary', 'grammar'];

// ─── 20 unique question templates per category ───

const templates = {
  'reading comprehension': [
    { text: "Read: 'Although modern tech increases efficiency, it can also lead to cognitive dependency.' What is the author's primary warning?", options: ["Technology is always bad.", "Dependency on technology is a risk.", "Efficiency is not important.", "Dependency leads to efficiency."], correct: 1, explanation: "The passage warns about the risk of over-relying on technology." },
    { text: "From: 'Recent studies indicate a correlation between sleep quality and cognitive retention.' What can be inferred?", options: ["More sleep always makes you smarter.", "Sleep quality affects how well you remember things.", "Cognitive retention is irrelevant to sleep.", "Cognitive retention causes sleep."], correct: 1, explanation: "A correlation implies sleep quality has an effect on memory." },
    { text: "What tone describes economic collapse as 'A necessary realignment of bloated assets that paves the path for robust future growth'?", options: ["Melancholic", "Indifferent", "Pragmatically optimistic", "Alarmist"], correct: 2, explanation: "The tone acknowledges pain but focuses on positive future outcomes." },
    { text: "'The new policy, while seemingly restrictive, actually fosters innovation by eliminating redundant processes.' The author's view is:", options: ["Purely negative", "Ambivalent", "Supportive with nuance", "Sarcastic"], correct: 2, explanation: "The author supports the policy while acknowledging it seems restrictive." },
    { text: "'Biodiversity loss accelerates ecosystem fragility, making communities more vulnerable to natural disasters.' The passage implies:", options: ["Natural disasters cause biodiversity loss.", "Biodiversity protects against ecosystem fragility.", "Communities are always vulnerable.", "Ecosystems are inherently fragile."], correct: 1, explanation: "The passage implies biodiversity acts as a buffer against fragility." },
    { text: "'The company's pivot from hardware to SaaS resulted in a 300% increase in recurring revenue.' What drove the revenue increase?", options: ["Hardware sales improvement", "Shift to subscription-based software", "Cost cutting measures", "Market expansion"], correct: 1, explanation: "SaaS (Software as a Service) is subscription-based, creating recurring revenue." },
    { text: "'Despite vocal opposition, the council approved the rezoning plan, citing long-term economic benefits.' The council prioritized:", options: ["Public opinion", "Environmental concerns", "Economic growth", "Short-term gains"], correct: 2, explanation: "The council cited long-term economic benefits as their rationale." },
    { text: "'Artificial intelligence augments human decision-making rather than replacing it entirely.' The author believes AI is:", options: ["A replacement for humans", "A collaborative tool", "Dangerous to employment", "Unreliable"], correct: 1, explanation: "'Augments' means to enhance, implying AI works alongside humans." },
    { text: "'The decline in print media readership has been offset by a surge in digital subscriptions.' This suggests:", options: ["Print media is dying", "People stopped reading", "The medium changed, not the habit", "Digital is inferior"], correct: 2, explanation: "The offset shows reading continues but through different channels." },
    { text: "'Early intervention programs for at-risk youth have shown a 40% reduction in recidivism.' This supports:", options: ["Punishment over rehabilitation", "Preventive approaches are effective", "Youth crime is declining naturally", "Intervention is unnecessary"], correct: 1, explanation: "The 40% reduction directly supports the effectiveness of intervention." },
    { text: "'Quantum computing promises to solve problems that classical computers cannot address in practical timeframes.' The key advantage is:", options: ["Lower cost", "Computational speed for complex problems", "Easier programming", "Better graphics"], correct: 1, explanation: "The passage emphasizes solving problems beyond classical computing's practical reach." },
    { text: "'The author argues that urbanization, while driving economic growth, erodes cultural heritage in rural communities.' The author's stance is:", options: ["Pro-urbanization", "Anti-urbanization", "Balanced critique", "Indifferent"], correct: 2, explanation: "The author acknowledges both benefits (economic growth) and drawbacks (cultural erosion)." },
    { text: "'Remote work adoption has permanently altered commercial real estate valuations in metropolitan areas.' What caused the change?", options: ["New construction", "Remote work reducing office demand", "Population growth", "Government regulation"], correct: 1, explanation: "Remote work reduces the need for office space, affecting real estate values." },
    { text: "'The study concludes that bilingual individuals show greater cognitive flexibility in problem-solving tasks.' Bilingualism leads to:", options: ["Better physical health", "Enhanced mental adaptability", "Higher IQ scores", "Faster reading speed"], correct: 1, explanation: "Cognitive flexibility refers to mental adaptability in approaching problems." },
    { text: "'Renewable energy investments now outpace fossil fuel funding globally for the first time.' This milestone indicates:", options: ["Fossil fuels are extinct", "A shift in energy investment priorities", "Renewable energy is cheaper", "Governments mandate renewables"], correct: 1, explanation: "Outpacing in investment signals a shift in where capital flows." },
    { text: "'The memoir reveals that the scientist's greatest discoveries came not from methodical research but from serendipitous observations.' The author values:", options: ["Only planned experiments", "Lucky accidents in science", "Abandoning methodology", "Theoretical frameworks"], correct: 1, explanation: "'Serendipitous observations' highlights the role of fortunate chance in discovery." },
    { text: "'Critics argue the new tax policy disproportionately burdens middle-income households.' The criticism targets:", options: ["Tax evasion", "Unfair distribution of tax impact", "Corporate tax rates", "International trade"], correct: 1, explanation: "'Disproportionately burdens' means the impact falls unfairly on one group." },
    { text: "'The archaeological evidence suggests that trade networks existed long before written records.' This implies:", options: ["Writing predated trade", "Commerce is older than documented history", "Archaeological methods are unreliable", "Written records are unnecessary"], correct: 1, explanation: "Evidence of trade predating writing shows commerce is ancient." },
    { text: "'The novelist's use of unreliable narration forces readers to question every stated fact.' The literary technique creates:", options: ["Boredom", "Reader engagement through uncertainty", "Simpler storytelling", "Historical accuracy"], correct: 1, explanation: "Unreliable narration deliberately makes readers actively question the narrative." },
    { text: "'Global supply chain disruptions have accelerated the trend toward regional manufacturing hubs.' The disruptions caused:", options: ["More global trade", "A shift to local production", "Lower manufacturing costs", "Reduced demand"], correct: 1, explanation: "Disruptions pushed companies to bring manufacturing closer to home." },
  ],
  'sentence correction': [
    { text: "Identify the correction: 'Each of the students have to submit their work.'", options: ["Each of the students has to submit their work.", "Each of the student has to submit their work.", "Each of the students have to submit his work.", "No correction needed"], correct: 0, explanation: "'Each' is singular and requires 'has'." },
    { text: "Correct: 'Being a rainy day, he decided to stay inside.'", options: ["Because of a rainy day, he stayed inside.", "As it was a rainy day, he decided to stay inside.", "It being a rainy day, he decided staying inside.", "No correction needed"], correct: 1, explanation: "The original has a dangling modifier; 'As it was' provides a clear subject." },
    { text: "Fix: 'If he would have studied harder, he would have passed.'", options: ["If he had studied harder, he would have passed.", "If he studied harder, he would have passed.", "Had he would have studied harder, he would have passed.", "No correction needed"], correct: 0, explanation: "Past unreal conditionals use 'had + past participle' in the if-clause." },
    { text: "Correct: 'Neither the manager nor the employees was aware of the changes.'", options: ["Neither the manager nor the employees were aware of the changes.", "Neither the manager nor the employees is aware of the changes.", "Neither the manager or the employees was aware of the changes.", "No correction needed"], correct: 0, explanation: "With 'neither...nor', the verb agrees with the nearer subject ('employees' → 'were')." },
    { text: "Fix: 'The committee have decided to postpone the meeting.'", options: ["The committee has decided to postpone the meeting.", "The committee have decide to postpone the meeting.", "The committee are decided to postpone the meeting.", "No correction needed"], correct: 0, explanation: "In American English, 'committee' is treated as singular → 'has decided'." },
    { text: "Correct: 'She is one of those people who always complains about everything.'", options: ["She is one of those people who always complain about everything.", "She is one of those people who always are complaining.", "She is one of those person who always complains.", "No correction needed"], correct: 0, explanation: "'Who' refers to 'people' (plural), so the verb must be 'complain'." },
    { text: "Fix: 'The reason is because he arrived late.'", options: ["The reason is that he arrived late.", "The reason is due to he arrived late.", "The reason is since he arrived late.", "No correction needed"], correct: 0, explanation: "'The reason is because' is redundant. Use 'The reason is that'." },
    { text: "Correct: 'Between you and I, this project is doomed.'", options: ["Between you and me, this project is doomed.", "Between you and myself, this project is doomed.", "Between I and you, this project is doomed.", "No correction needed"], correct: 0, explanation: "'Between' is a preposition requiring object pronouns: 'me', not 'I'." },
    { text: "Fix: 'He runs faster than any boy in his class.'", options: ["He runs faster than any other boy in his class.", "He runs faster than every boy in his class.", "He runs more faster than any boy in his class.", "No correction needed"], correct: 0, explanation: "When comparing within the same group, use 'any other' to exclude the subject." },
    { text: "Correct: 'Scarcely had he reached the station, then the train departed.'", options: ["Scarcely had he reached the station when the train departed.", "Scarcely he had reached the station, then the train departed.", "Scarcely had he reach the station, when the train departed.", "No correction needed"], correct: 0, explanation: "'Scarcely...when' is the correct correlative conjunction pair, not 'then'." },
    { text: "Fix: 'The data shows that the experiment was successful.'", options: ["The data show that the experiment was successful.", "The data is showing that the experiment was successful.", "The datas show that the experiment was successful.", "No correction needed"], correct: 0, explanation: "'Data' is technically plural (datum is singular), so it takes 'show'." },
    { text: "Correct: 'I would have preferred to go yesterday than today.'", options: ["I would have preferred going yesterday to going today.", "I would have preferred to go yesterday rather than today.", "I would prefer to go yesterday than today.", "No correction needed"], correct: 1, explanation: "'Prefer' comparisons use 'rather than' or 'to', not 'than' alone with infinitives." },
    { text: "Fix: 'Not only he solved the problem, but he also explained it clearly.'", options: ["Not only did he solve the problem, but he also explained it clearly.", "Not only he solved the problem, but also he explained it clearly.", "Not only has he solved the problem, but he also explained it clearly.", "No correction needed"], correct: 0, explanation: "'Not only' at the start requires subject-verb inversion: 'did he solve'." },
    { text: "Correct: 'The teacher along with her students were attending the seminar.'", options: ["The teacher along with her students was attending the seminar.", "The teacher along with her students are attending the seminar.", "The teachers along with her students were attending the seminar.", "No correction needed"], correct: 0, explanation: "'Along with' does not change the subject. 'Teacher' is singular → 'was'." },
    { text: "Fix: 'Despite of the heavy rain, the match continued.'", options: ["Despite the heavy rain, the match continued.", "In despite of the heavy rain, the match continued.", "Despite off the heavy rain, the match continued.", "No correction needed"], correct: 0, explanation: "'Despite' is never followed by 'of'. Use 'despite' alone or 'in spite of'." },
    { text: "Correct: 'He insisted on me going to the doctor immediately.'", options: ["He insisted on my going to the doctor immediately.", "He insisted me to go to the doctor immediately.", "He insisted for me going to the doctor immediately.", "No correction needed"], correct: 0, explanation: "Before a gerund, use the possessive form: 'my going', not 'me going'." },
    { text: "Fix: 'Supposing if it rains, what will you do?'", options: ["Supposing it rains, what will you do?", "Suppose if it rains, what will you do?", "Supposing if it will rain, what will you do?", "No correction needed"], correct: 0, explanation: "'Supposing' already implies a condition; 'if' is redundant." },
    { text: "Correct: 'The number of applicants are increasing every year.'", options: ["The number of applicants is increasing every year.", "A number of applicants is increasing every year.", "The numbers of applicants are increasing every year.", "No correction needed"], correct: 0, explanation: "'The number of' is treated as singular → 'is increasing'." },
    { text: "Fix: 'She could not help but laughed at the joke.'", options: ["She could not help but laugh at the joke.", "She could not help but to laugh at the joke.", "She could not help but laughing at the joke.", "No correction needed"], correct: 0, explanation: "After 'cannot/could not help but', use the bare infinitive: 'laugh'." },
    { text: "Correct: 'Hardly I had reached home when it started raining.'", options: ["Hardly had I reached home when it started raining.", "Hardly I reached home when it started raining.", "Hardly had I reach home when it started raining.", "No correction needed"], correct: 0, explanation: "'Hardly' at the beginning requires inversion: 'Hardly had I'." },
  ],
  'vocabulary': [
    { text: "Choose the synonym for 'Pragmatic':", options: ["Idealistic", "Practical", "Indifferent", "Playful"], correct: 1, explanation: "Pragmatic means practical and realistic." },
    { text: "Choose the antonym for 'Loquacious':", options: ["Talkative", "Silent", "Eloquent", "Articulate"], correct: 1, explanation: "Loquacious means talkative; its antonym is silent." },
    { text: "The word that fits: 'The lawyer's arguments were so ______ that the jury was quickly convinced.'", options: ["redundant", "cogent", "spurious", "tenuous"], correct: 1, explanation: "'Cogent' means clear, logical, and convincing." },
    { text: "Choose the synonym for 'Ephemeral':", options: ["Permanent", "Fleeting", "Significant", "Ancient"], correct: 1, explanation: "Ephemeral means lasting for a very short time." },
    { text: "Choose the antonym for 'Benevolent':", options: ["Kind", "Generous", "Malevolent", "Charitable"], correct: 2, explanation: "Benevolent means well-meaning; malevolent means wishing harm." },
    { text: "Fill in: 'The politician's ______ speech won over even the skeptics.'", options: ["mundane", "eloquent", "ambiguous", "terse"], correct: 1, explanation: "'Eloquent' means fluent and persuasive in speaking." },
    { text: "Choose the synonym for 'Ubiquitous':", options: ["Rare", "Everywhere", "Unique", "Hidden"], correct: 1, explanation: "Ubiquitous means found everywhere or very common." },
    { text: "Choose the antonym for 'Verbose':", options: ["Wordy", "Concise", "Lengthy", "Elaborate"], correct: 1, explanation: "Verbose means using too many words; concise means brief and clear." },
    { text: "'The detective's ______ observation led to solving the case.' Choose the best fit:", options: ["astute", "casual", "reckless", "vague"], correct: 0, explanation: "'Astute' means having a sharp ability to assess situations accurately." },
    { text: "Choose the synonym for 'Ameliorate':", options: ["Worsen", "Improve", "Maintain", "Destroy"], correct: 1, explanation: "Ameliorate means to make something better." },
    { text: "Choose the antonym for 'Ostentatious':", options: ["Showy", "Modest", "Grand", "Lavish"], correct: 1, explanation: "Ostentatious means excessively showy; modest is its opposite." },
    { text: "Fill in: 'His ______ behavior at the meeting shocked his usually calm colleagues.'", options: ["placid", "belligerent", "amiable", "docile"], correct: 1, explanation: "'Belligerent' means hostile and aggressive." },
    { text: "Choose the synonym for 'Candid':", options: ["Deceptive", "Frank", "Reserved", "Secretive"], correct: 1, explanation: "Candid means truthful and straightforward." },
    { text: "Choose the antonym for 'Prosaic':", options: ["Dull", "Ordinary", "Imaginative", "Tedious"], correct: 2, explanation: "Prosaic means dull and unimaginative; imaginative is the opposite." },
    { text: "'The CEO showed remarkable ______ in navigating the financial crisis.'", options: ["ineptitude", "acumen", "apathy", "frivolity"], correct: 1, explanation: "'Acumen' means keen insight and good judgment." },
    { text: "Choose the synonym for 'Arduous':", options: ["Simple", "Strenuous", "Quick", "Pleasant"], correct: 1, explanation: "Arduous means requiring great effort; strenuous is synonymous." },
    { text: "Choose the antonym for 'Frugal':", options: ["Thrifty", "Economical", "Extravagant", "Careful"], correct: 2, explanation: "Frugal means sparing with money; extravagant means spending lavishly." },
    { text: "'The diplomat's ______ handling of the situation prevented an international incident.'", options: ["clumsy", "adroit", "careless", "indifferent"], correct: 1, explanation: "'Adroit' means clever and skillful." },
    { text: "Choose the synonym for 'Pernicious':", options: ["Beneficial", "Harmful", "Neutral", "Gentle"], correct: 1, explanation: "Pernicious means having a harmful effect, especially gradually." },
    { text: "Choose the antonym for 'Zealous':", options: ["Enthusiastic", "Passionate", "Apathetic", "Fervent"], correct: 2, explanation: "Zealous means having great energy or enthusiasm; apathetic means lacking interest." },
  ],
  'grammar': [
    { text: "Select the correct pronoun: 'Between you and ______, this plan is bound to fail.'", options: ["I", "me", "myself", "we"], correct: 1, explanation: "'Between' is a preposition and requires the object pronoun 'me'." },
    { text: "Choose the correct verb: 'Three miles ______ too far to walk in this heat.'", options: ["is", "are", "were", "are being"], correct: 0, explanation: "Distances are treated as singular units and take singular verbs." },
    { text: "Fill in: 'Neither of the proposals ______ approved by the board.'", options: ["is", "are", "were", "are being"], correct: 0, explanation: "'Neither' is singular and takes the singular verb 'is'." },
    { text: "Choose the correct form: 'If I ______ you, I would accept the offer.'", options: ["was", "were", "am", "had been"], correct: 1, explanation: "In hypothetical conditionals, use 'were' regardless of the subject." },
    { text: "Select the right article: 'She is ______ European, not ______ Asian.'", options: ["a, an", "an, a", "a, a", "an, an"], correct: 0, explanation: "'European' starts with a consonant sound /j/, so use 'a'. 'Asian' starts with a vowel sound, so use 'an'." },
    { text: "Choose the correct tense: 'By next July, she ______ at this company for ten years.'", options: ["will work", "will have worked", "will be working", "would work"], correct: 1, explanation: "Future perfect ('will have worked') is used for actions completed before a future point." },
    { text: "Fill in: 'The news ______ shocking to everyone in the room.'", options: ["was", "were", "are", "have been"], correct: 0, explanation: "'News' is an uncountable noun treated as singular → 'was'." },
    { text: "Select correct usage: 'He is taller than ______ in the team.'", options: ["I", "me", "myself", "mine"], correct: 0, explanation: "After 'than' in comparisons, use the subject pronoun 'I' (He is taller than I [am])." },
    { text: "Choose the correct preposition: 'She has been working here ______ 2018.'", options: ["from", "since", "for", "by"], correct: 1, explanation: "'Since' is used with a specific point in time; 'for' is used with duration." },
    { text: "Fill in: 'Everyone ______ expected to attend the meeting tomorrow.'", options: ["is", "are", "were", "have been"], correct: 0, explanation: "'Everyone' is an indefinite pronoun treated as singular → 'is'." },
    { text: "Choose the correct form: '______ you mind closing the window?'", options: ["Will", "Would", "Do", "Shall"], correct: 1, explanation: "'Would you mind' is the polite form for making requests." },
    { text: "Select the right option: 'The team, along with its coach, ______ heading to the tournament.'", options: ["is", "are", "were", "have been"], correct: 0, explanation: "'Along with' doesn't change the subject. 'Team' is singular → 'is'." },
    { text: "Fill in: 'I wish I ______ a better answer at the interview.'", options: ["give", "gave", "had given", "would give"], correct: 2, explanation: "'I wish + past perfect' expresses regret about a past event." },
    { text: "Choose the correct relative pronoun: 'The book ______ I borrowed from the library is overdue.'", options: ["who", "whom", "which", "whose"], correct: 2, explanation: "'Which' is used for things; 'who/whom' is for people." },
    { text: "Select: 'He asked me where ______ going.'", options: ["was I", "I was", "am I", "I am"], correct: 1, explanation: "In reported speech, use statement word order: 'I was', not question order." },
    { text: "Fill in: 'Bread and butter ______ his usual breakfast.'", options: ["is", "are", "were", "have been"], correct: 0, explanation: "When two nouns refer to a single concept (bread and butter), use a singular verb." },
    { text: "Choose the correct modal: 'You ______ have told me earlier about the deadline.'", options: ["should", "would", "could", "may"], correct: 0, explanation: "'Should have' expresses an obligation that was not fulfilled in the past." },
    { text: "Select: 'One of the chairs ______ broken during the move.'", options: ["was", "were", "are", "have been"], correct: 0, explanation: "'One' is the subject (singular), not 'chairs' → 'was'." },
    { text: "Fill in: 'No sooner ______ he arrived than the meeting started.'", options: ["has", "had", "did", "was"], correct: 1, explanation: "'No sooner...than' uses past perfect in the first clause: 'had arrived'." },
    { text: "Choose: 'The scissors ______ on the table.'", options: ["is", "are", "was", "has been"], correct: 1, explanation: "'Scissors' is always plural and takes a plural verb → 'are'." },
  ]
};

async function seed() {
  console.log('🧹 Cleaning up existing question data...');
  await supabase.from('quiz_questions').delete().neq('quiz_id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('quiz_attempts').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('quizzes').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('questions').delete().neq('id', '00000000-0000-0000-0000-000000000000');

  console.log('📝 Generating questions: 20 per section × 4 sections × 5 companies = 400 questions...');
  const questionsToInsert = [];

  for (const company of companies) {
    for (const category of categories) {
      const tpls = templates[category];
      for (let i = 0; i < tpls.length; i++) {
        const t = tpls[i];
        questionsToInsert.push({
          text: `[${company.toUpperCase()} #${i + 1}] ${t.text}`,
          options: t.options,
          correct_answer: t.correct,
          explanation: t.explanation,
          difficulty: i % 3 === 0 ? 'hard' : i % 2 === 0 ? 'medium' : 'easy',
          category,
          company,
          xp_reward: i % 3 === 0 ? 35 : i % 2 === 0 ? 25 : 15,
          coin_reward: i % 3 === 0 ? 15 : i % 2 === 0 ? 10 : 5,
          status: 'active',
          created_by: null
        });
      }
    }
  }

  console.log(`Inserting ${questionsToInsert.length} questions in batches...`);

  const insertedQuestions = [];
  const batchSize = 100;
  for (let i = 0; i < questionsToInsert.length; i += batchSize) {
    const batch = questionsToInsert.slice(i, i + batchSize);
    const { data, error } = await supabase.from('questions').insert(batch).select('*');
    if (error) {
      console.error(`❌ Error inserting batch ${i / batchSize + 1}:`, error.message);
    } else {
      console.log(`  ✅ Batch ${i / batchSize + 1} inserted (${data.length} rows)`);
      insertedQuestions.push(...data);
    }
  }

  console.log(`\n📦 Seeded ${insertedQuestions.length} questions. Creating practice quizzes...`);

  const quizzesToInsert = [];
  for (const company of companies) {
    for (const category of categories) {
      quizzesToInsert.push({
        title: `${company.toUpperCase()} ${category.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')} Challenge`,
        description: `Practice ${category} questions matching ${company.toUpperCase()} placement standards.`,
        category,
        company,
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
    console.error('❌ Error seeding quizzes:', quizError?.message);
    return;
  }

  console.log(`  ✅ Created ${insertedQuizzes.length} quizzes. Linking questions...`);

  const quizLinks = [];
  for (const quiz of insertedQuizzes) {
    const matchQs = insertedQuestions.filter(q => q.company === quiz.company && q.category === quiz.category);
    matchQs.slice(0, 10).forEach((q, idx) => {
      quizLinks.push({ quiz_id: quiz.id, question_id: q.id, sort_order: idx });
    });
  }

  for (let i = 0; i < quizLinks.length; i += batchSize) {
    const batch = quizLinks.slice(i, i + batchSize);
    const { error } = await supabase.from('quiz_questions').insert(batch);
    if (error) console.error(`❌ Error linking batch:`, error.message);
  }

  console.log('\n🎉 Database seeding complete!');
  console.log(`   ${insertedQuestions.length} questions across ${companies.length} companies × ${categories.length} categories`);
  console.log(`   ${insertedQuizzes.length} practice quizzes created and linked`);
}

seed().catch(console.error);
