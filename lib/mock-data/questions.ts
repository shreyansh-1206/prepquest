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
  // Aptitude - TCS
  { id: 'q1', text: 'A train 120m long passes a platform 80m long in 20 seconds. What is the speed of the train?', options: ['36 km/hr', '40 km/hr', '32 km/hr', '28 km/hr'], correctAnswer: 0, explanation: 'Distance = 120 + 80 = 200m. Time = 20s. Speed = 200/20 = 10 m/s = 36 km/hr.', difficulty: 'easy', category: 'aptitude', company: 'tcs', xpReward: 15, coinReward: 5 },
  { id: 'q2', text: 'If the ratio of the ages of A and B is 3:5 and the sum of their ages is 48, find B\'s age.', options: ['18', '30', '28', '20'], correctAnswer: 1, explanation: '3x + 5x = 48, so x = 6. B\'s age = 5 × 6 = 30.', difficulty: 'easy', category: 'aptitude', company: 'tcs', xpReward: 15, coinReward: 5 },
  { id: 'q3', text: 'A man can row 6 km/hr in still water. If the river flows at 2 km/hr, it takes 3 hours to row to a place and back. How far is the place?', options: ['6 km', '8 km', '4 km', '10 km'], correctAnswer: 1, explanation: 'Upstream speed = 4, downstream speed = 8. Let distance = d. d/4 + d/8 = 3. 3d/8 = 3, d = 8 km.', difficulty: 'medium', category: 'aptitude', company: 'tcs', xpReward: 25, coinReward: 10 },
  { id: 'q4', text: 'What is the compound interest on ₹10,000 at 10% per annum for 2 years?', options: ['₹2,100', '₹2,000', '₹1,900', '₹2,200'], correctAnswer: 0, explanation: 'CI = P(1+r/100)^n - P = 10000(1.1)^2 - 10000 = 12100 - 10000 = ₹2,100.', difficulty: 'easy', category: 'aptitude', company: 'tcs', xpReward: 15, coinReward: 5 },

  // Reasoning - Infosys
  { id: 'q5', text: 'Complete the series: 2, 6, 12, 20, 30, ?', options: ['42', '40', '38', '44'], correctAnswer: 0, explanation: 'Differences: 4, 6, 8, 10, 12. Next term = 30 + 12 = 42.', difficulty: 'easy', category: 'reasoning', company: 'infosys', xpReward: 15, coinReward: 5 },
  { id: 'q6', text: 'If APPLE is coded as 50, what is MANGO coded as?', options: ['52', '56', '48', '54'], correctAnswer: 1, explanation: 'A=1,P=16,P=16,L=12,E=5 → 50. M=13,A=1,N=14,G=7,O=15 → 50+6=56 (position sum).', difficulty: 'medium', category: 'reasoning', company: 'infosys', xpReward: 25, coinReward: 10 },
  { id: 'q7', text: 'If all roses are flowers, and some flowers are red, which is definitely true?', options: ['Some roses are red', 'All flowers are roses', 'Some roses may be red', 'No roses are red'], correctAnswer: 2, explanation: 'From the given statements, we can only conclude that some roses may be red. We cannot definitively say some roses ARE red.', difficulty: 'medium', category: 'reasoning', company: 'infosys', xpReward: 25, coinReward: 10 },
  { id: 'q8', text: 'A clock shows 3:15. What is the angle between the hour and minute hands?', options: ['7.5°', '0°', '15°', '22.5°'], correctAnswer: 0, explanation: 'At 3:15, minute hand is at 90°. Hour hand = 90 + 15×0.5 = 97.5°. Angle = 97.5 - 90 = 7.5°.', difficulty: 'hard', category: 'reasoning', company: 'infosys', xpReward: 35, coinReward: 15 },

  // Coding - Amazon
  { id: 'q9', text: 'What is the time complexity of binary search?', options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], correctAnswer: 1, explanation: 'Binary search divides the search space in half each time, resulting in O(log n) complexity.', difficulty: 'easy', category: 'coding', company: 'amazon', xpReward: 15, coinReward: 5 },
  { id: 'q10', text: 'Which data structure uses LIFO principle?', options: ['Queue', 'Stack', 'Array', 'Linked List'], correctAnswer: 1, explanation: 'Stack follows Last In First Out (LIFO) principle where the last element added is the first to be removed.', difficulty: 'easy', category: 'coding', company: 'amazon', xpReward: 15, coinReward: 5 },
  { id: 'q11', text: 'What is the worst-case time complexity of QuickSort?', options: ['O(n log n)', 'O(n)', 'O(n²)', 'O(log n)'], correctAnswer: 2, explanation: 'QuickSort worst case occurs when the pivot is always the smallest or largest element, giving O(n²).', difficulty: 'medium', category: 'coding', company: 'amazon', xpReward: 25, coinReward: 10 },
  { id: 'q12', text: 'In a BST, what is the in-order traversal result?', options: ['Random order', 'Sorted ascending', 'Sorted descending', 'Level order'], correctAnswer: 1, explanation: 'In-order traversal of a BST always produces elements in sorted ascending order (Left, Root, Right).', difficulty: 'medium', category: 'coding', company: 'amazon', xpReward: 25, coinReward: 10 },

  // Verbal - Wipro
  { id: 'q13', text: 'Choose the synonym of "Ephemeral":', options: ['Permanent', 'Transient', 'Eternal', 'Durable'], correctAnswer: 1, explanation: '"Ephemeral" means lasting for a very short time, i.e., transient.', difficulty: 'easy', category: 'verbal', company: 'wipro', xpReward: 15, coinReward: 5 },
  { id: 'q14', text: 'Choose the antonym of "Benevolent":', options: ['Kind', 'Generous', 'Malevolent', 'Charitable'], correctAnswer: 2, explanation: '"Benevolent" means well-meaning and kind. Its antonym is "Malevolent" meaning having evil intent.', difficulty: 'easy', category: 'verbal', company: 'wipro', xpReward: 15, coinReward: 5 },
  { id: 'q15', text: 'Select the correctly punctuated sentence:', options: ['Its a beautiful day, isnt it?', "It's a beautiful day, isn't it?", "Its a beautiful day, isn't it?", "It's a beautiful day isnt it?"], correctAnswer: 1, explanation: '"It\'s" is the contraction of "it is" and "isn\'t" is the contraction of "is not". Both need apostrophes.', difficulty: 'medium', category: 'verbal', company: 'wipro', xpReward: 25, coinReward: 10 },

  // More questions for variety
  { id: 'q16', text: 'A pipe can fill a tank in 6 hours. Another pipe can empty it in 8 hours. If both are opened, how long to fill the tank?', options: ['24 hours', '20 hours', '12 hours', '18 hours'], correctAnswer: 0, explanation: 'Fill rate = 1/6, Empty rate = 1/8. Net rate = 1/6 - 1/8 = 1/24. Time = 24 hours.', difficulty: 'medium', category: 'aptitude', company: 'amazon', xpReward: 25, coinReward: 10 },
  { id: 'q17', text: 'What is the space complexity of merge sort?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], correctAnswer: 2, explanation: 'Merge sort requires O(n) additional space for the temporary arrays used during merging.', difficulty: 'medium', category: 'coding', company: 'google', xpReward: 25, coinReward: 10 },
  { id: 'q18', text: 'Find the missing number: 1, 1, 2, 3, 5, 8, 13, ?', options: ['18', '20', '21', '16'], correctAnswer: 2, explanation: 'This is the Fibonacci sequence. Each number is the sum of the two preceding ones: 8 + 13 = 21.', difficulty: 'easy', category: 'reasoning', company: 'google', xpReward: 15, coinReward: 5 },
  { id: 'q19', text: 'What does the "volatile" keyword mean in Java?', options: ['Variable cannot be changed', 'Variable is thread-safe', 'Variable is always read from main memory', 'Variable is stored on stack'], correctAnswer: 2, explanation: 'The volatile keyword ensures the variable is always read from and written to main memory, not cached locally by threads.', difficulty: 'hard', category: 'coding', company: 'microsoft', xpReward: 35, coinReward: 15 },
  { id: 'q20', text: 'If 20% of a number equals 120, what is 35% of that number?', options: ['180', '200', '210', '240'], correctAnswer: 2, explanation: '20% of x = 120, so x = 600. 35% of 600 = 210.', difficulty: 'easy', category: 'aptitude', company: 'wipro', xpReward: 15, coinReward: 5 },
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
  { id: 'quiz-1', title: 'TCS Aptitude Basics', category: 'aptitude', company: 'tcs', difficulty: 'easy', questionCount: 5, duration: 10, xpReward: 75, coinReward: 25, unlocked: true, bestScore: 80, attempts: 3 },
  { id: 'quiz-2', title: 'Amazon Coding Challenge', category: 'coding', company: 'amazon', difficulty: 'medium', questionCount: 5, duration: 15, xpReward: 125, coinReward: 50, unlocked: true, bestScore: 60, attempts: 2 },
  { id: 'quiz-3', title: 'Infosys Reasoning Round', category: 'reasoning', company: 'infosys', difficulty: 'medium', questionCount: 5, duration: 12, xpReward: 100, coinReward: 40, unlocked: true, attempts: 0 },
  { id: 'quiz-4', title: 'Wipro Verbal Ability', category: 'verbal', company: 'wipro', difficulty: 'easy', questionCount: 5, duration: 8, xpReward: 60, coinReward: 20, unlocked: true, bestScore: 100, attempts: 1 },
  { id: 'quiz-5', title: 'Google DSA Expert', category: 'coding', company: 'google', difficulty: 'hard', questionCount: 5, duration: 20, xpReward: 200, coinReward: 80, unlocked: true, attempts: 0 },
  { id: 'quiz-6', title: 'Mixed Aptitude Challenge', category: 'aptitude', company: 'mixed', difficulty: 'medium', questionCount: 5, duration: 12, xpReward: 100, coinReward: 40, unlocked: false, attempts: 0 },
  { id: 'quiz-7', title: 'Advanced Reasoning', category: 'reasoning', company: 'mixed', difficulty: 'hard', questionCount: 5, duration: 15, xpReward: 150, coinReward: 60, unlocked: false, attempts: 0 },
  { id: 'quiz-8', title: 'Microsoft Technical', category: 'coding', company: 'microsoft', difficulty: 'hard', questionCount: 5, duration: 20, xpReward: 180, coinReward: 70, unlocked: false, attempts: 0 },
];

export function getQuizQuestions(quizId: string): Question[] {
  const quiz = quizzes.find(q => q.id === quizId);
  if (!quiz) return [];
  const filtered = questionBank.filter(q =>
    (quiz.company === 'mixed' || q.company === quiz.company) && q.category === quiz.category
  );
  return filtered.slice(0, quiz.questionCount);
}
