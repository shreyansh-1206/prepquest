export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  company: string;
  xpReward: number;
  coinReward: number;
}

export const questionBank: Question[] = [
  // Grammar - TCS
  { 
    id: 'q1', 
    text: 'Choose the correct option: "Neither the teacher nor the students ______ present at the meeting."', 
    options: ['was', 'were', 'is', 'are'], 
    correctAnswer: 1, 
    explanation: 'In a subject joined by "neither... nor", the verb agrees with the closer subject ("students", which is plural), hence "were" is correct for past tense.', 
    difficulty: 'easy', 
    category: 'grammar', 
    company: 'tcs', 
    xpReward: 15, 
    coinReward: 5 
  },
  { 
    id: 'q2', 
    text: 'Select the correct preposition: "She has been studying here ______ three years."', 
    options: ['since', 'for', 'from', 'during'], 
    correctAnswer: 1, 
    explanation: '"For" is used to denote a period/duration of time, whereas "since" denotes a specific starting point in time.', 
    difficulty: 'easy', 
    category: 'grammar', 
    company: 'tcs', 
    xpReward: 15, 
    coinReward: 5 
  },
  { 
    id: 'q3', 
    text: 'Choose the correct form of verb: "By the time the doctor arrived, the patient ______."', 
    options: ['died', 'has died', 'had died', 'was dying'], 
    correctAnswer: 2, 
    explanation: 'For two past actions, the action that happened first takes the Past Perfect tense ("had died").', 
    difficulty: 'medium', 
    category: 'grammar', 
    company: 'tcs', 
    xpReward: 25, 
    coinReward: 10 
  },

  // Vocabulary - Infosys
  { 
    id: 'q4', 
    text: 'Choose the synonym of "Ephemeral":', 
    options: ['Permanent', 'Transient', 'Eternal', 'Durable'], 
    correctAnswer: 1, 
    explanation: '"Ephemeral" means lasting for a very short time, which matches "Transient".', 
    difficulty: 'easy', 
    category: 'vocabulary', 
    company: 'infosys', 
    xpReward: 15, 
    coinReward: 5 
  },
  { 
    id: 'q5', 
    text: 'Choose the antonym of "Benevolent":', 
    options: ['Kind', 'Generous', 'Malevolent', 'Charitable'], 
    correctAnswer: 2, 
    explanation: '"Benevolent" means well-meaning and kindly. Its antonym is "Malevolent" (wishing evil to others).', 
    difficulty: 'easy', 
    category: 'vocabulary', 
    company: 'infosys', 
    xpReward: 15, 
    coinReward: 5 
  },
  { 
    id: 'q6', 
    text: 'What does the idiom "Spill the beans" mean?', 
    options: ['Reveal a secret', 'Waste food', 'Work hard', 'Create a mess'], 
    correctAnswer: 0, 
    explanation: '"Spill the beans" means to disclose confidential information or reveal a secret prematurely.', 
    difficulty: 'medium', 
    category: 'vocabulary', 
    company: 'infosys', 
    xpReward: 25, 
    coinReward: 10 
  },

  // Sentence Correction - Amazon
  { 
    id: 'q7', 
    text: 'Identify the correction for: "One of the key factor of success is hard work."', 
    options: [
      'One of the key factor of success are hard work.',
      'One of the key factors of success is hard work.',
      'One of the key factors of success are hard work.',
      'No correction needed'
    ], 
    correctAnswer: 1, 
    explanation: 'The phrase "one of the" must be followed by a plural noun ("key factors") but takes a singular verb ("is").', 
    difficulty: 'medium', 
    category: 'sentence correction', 
    company: 'amazon', 
    xpReward: 25, 
    coinReward: 10 
  },
  { 
    id: 'q8', 
    text: 'Correct the sentence: "Although he worked hard, but he failed the exam."', 
    options: [
      'Although he worked hard, he failed the exam.',
      'Although he worked hard but he failed the exam.',
      'Although he worked hard, yet he failed the exam.',
      'He worked hard, although he failed the exam.'
    ], 
    correctAnswer: 0, 
    explanation: 'Do not use both "although" and "but" in the same sentence as they are redundant. Use a comma instead.', 
    difficulty: 'medium', 
    category: 'sentence correction', 
    company: 'amazon', 
    xpReward: 25, 
    coinReward: 10 
  },

  // Reading Comprehension - Google
  { 
    id: 'q9', 
    text: 'Read the text and answer: "The rise of automation has sparked debates about the future of labor. While optimists argue it increases efficiency, pessimists fear widespread unemployment." What is the main idea?', 
    options: [
      'Automation will lead to 100% unemployment.',
      'The impact of automation on labor is highly debated.',
      'Automation is universally accepted as positive.',
      'Manual labor is superior to automation.'
    ], 
    correctAnswer: 1, 
    explanation: 'The text highlights both optimistic and pessimistic viewpoints, showing that the overall impact is highly debated.', 
    difficulty: 'hard', 
    category: 'reading comprehension', 
    company: 'google', 
    xpReward: 35, 
    coinReward: 15 
  },
];

export interface Quiz {
  id: string;
  title: string;
  category: string;
  company: string;
  difficulty: 'easy' | 'medium' | 'hard';
  questionCount: number;
  duration: number;
  xpReward: number;
  coinReward: number;
  unlocked: boolean;
  bestScore?: number;
  attempts: number;
}

export const quizzes: Quiz[] = [
  { id: 'quiz-1', title: 'TCS Grammar Basics', category: 'grammar', company: 'tcs', difficulty: 'easy', questionCount: 3, duration: 10, xpReward: 75, coinReward: 25, unlocked: true, bestScore: 80, attempts: 3 },
  { id: 'quiz-2', title: 'Amazon Sentence Correction', category: 'sentence correction', company: 'amazon', difficulty: 'medium', questionCount: 2, duration: 15, xpReward: 125, coinReward: 50, unlocked: true, bestScore: 60, attempts: 2 },
  { id: 'quiz-3', title: 'Infosys Vocabulary Duel', category: 'vocabulary', company: 'infosys', difficulty: 'medium', questionCount: 3, duration: 12, xpReward: 100, coinReward: 40, unlocked: true, attempts: 0 },
  { id: 'quiz-4', title: 'Google Reading Prep', category: 'reading comprehension', company: 'google', difficulty: 'hard', questionCount: 1, duration: 20, xpReward: 200, coinReward: 80, unlocked: true, attempts: 0 },
];

export function getQuizQuestions(quizId: string): Question[] {
  const quiz = quizzes.find(q => q.id === quizId);
  if (!quiz) return [];
  const filtered = questionBank.filter(q =>
    (quiz.company === 'mixed' || q.company === quiz.company) && q.category === quiz.category
  );
  return filtered.slice(0, quiz.questionCount);
}
