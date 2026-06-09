export interface Company {
  id: string;
  name: string;
  logo: string;
  description: string;
  color: string;
  papers: Paper[];
  categories: string[];
}

export interface Paper {
  id: string;
  year: number;
  title: string;
  category: string;
  questionCount: number;
  duration: number;
  difficulty: 'easy' | 'medium' | 'hard';
  completed: boolean;
  score?: number;
}

export const companies: Company[] = [
  {
    id: 'amazon',
    name: 'Amazon',
    logo: '🔶',
    description: 'Practice with Amazon placement papers covering Reading Comprehension, Sentence Correction, Vocabulary, and Grammar assessments.',
    color: '#f59e0b',
    categories: ['reading comprehension', 'sentence correction', 'vocabulary', 'grammar'],
    papers: [
      { id: 'amz-2026', year: 2026, title: 'Amazon Verbal Paper 2026', category: 'reading comprehension', questionCount: 30, duration: 45, difficulty: 'hard', completed: false },
      { id: 'amz-2025', year: 2025, title: 'Amazon Verbal Paper 2025', category: 'reading comprehension', questionCount: 30, duration: 45, difficulty: 'hard', completed: true, score: 72 },
      { id: 'amz-2024', year: 2024, title: 'Amazon Verbal Paper 2024', category: 'vocabulary', questionCount: 25, duration: 40, difficulty: 'medium', completed: true, score: 80 },
      { id: 'amz-2023', year: 2023, title: 'Amazon Verbal Paper 2023', category: 'grammar', questionCount: 25, duration: 40, difficulty: 'medium', completed: true, score: 85 },
    ],
  },
  {
    id: 'tcs',
    name: 'TCS',
    logo: '🔷',
    description: 'TCS NQT and placement papers with comprehensive Sentence Correction and Vocabulary sections.',
    color: '#3b82f6',
    categories: ['reading comprehension', 'sentence correction', 'vocabulary', 'grammar'],
    papers: [
      { id: 'tcs-2026', year: 2026, title: 'TCS NQT Verbal Paper 2026', category: 'reading comprehension', questionCount: 35, duration: 60, difficulty: 'medium', completed: false },
      { id: 'tcs-2025', year: 2025, title: 'TCS NQT Verbal Paper 2025', category: 'sentence correction', questionCount: 35, duration: 60, difficulty: 'medium', completed: true, score: 88 },
      { id: 'tcs-2024', year: 2024, title: 'TCS NQT Verbal Paper 2024', category: 'vocabulary', questionCount: 30, duration: 50, difficulty: 'easy', completed: true, score: 92 },
      { id: 'tcs-2023', year: 2023, title: 'TCS NQT Verbal Paper 2023', category: 'grammar', questionCount: 30, duration: 50, difficulty: 'easy', completed: true, score: 78 },
    ],
  },
  {
    id: 'infosys',
    name: 'Infosys',
    logo: '🟢',
    description: 'Infosys placement papers with focus on Reading Comprehension and Grammar.',
    color: '#10b981',
    categories: ['reading comprehension', 'sentence correction', 'grammar'],
    papers: [
      { id: 'infy-2026', year: 2026, title: 'Infosys Verbal 2026', category: 'reading comprehension', questionCount: 25, duration: 40, difficulty: 'medium', completed: false },
      { id: 'infy-2025', year: 2025, title: 'Infosys Verbal 2025', category: 'sentence correction', questionCount: 25, duration: 40, difficulty: 'medium', completed: true, score: 70 },
      { id: 'infy-2024', year: 2024, title: 'Infosys Verbal 2024', category: 'grammar', questionCount: 20, duration: 35, difficulty: 'easy', completed: true, score: 76 },
      { id: 'infy-2023', year: 2023, title: 'Infosys Verbal 2023', category: 'grammar', questionCount: 20, duration: 35, difficulty: 'easy', completed: false },
    ],
  },
  {
    id: 'google',
    name: 'Google',
    logo: '🟣',
    description: 'Google interview preparation papers focusing on Reading Comprehension and Vocabulary.',
    color: '#8b5cf6',
    categories: ['reading comprehension', 'sentence correction', 'vocabulary', 'grammar'],
    papers: [
      { id: 'goog-2026', year: 2026, title: 'Google Verbal Prep 2026', category: 'reading comprehension', questionCount: 15, duration: 90, difficulty: 'hard', completed: false },
      { id: 'goog-2025', year: 2025, title: 'Google Verbal Prep 2025', category: 'sentence correction', questionCount: 15, duration: 90, difficulty: 'hard', completed: true, score: 55 },
      { id: 'goog-2024', year: 2024, title: 'Google Verbal Prep 2024', category: 'vocabulary', questionCount: 12, duration: 75, difficulty: 'hard', completed: false },
      { id: 'goog-2023', year: 2023, title: 'Google Verbal Prep 2023', category: 'grammar', questionCount: 12, duration: 75, difficulty: 'hard', completed: false },
    ],
  },
  {
    id: 'wipro',
    name: 'Wipro',
    logo: '🔴',
    description: 'Wipro placement papers covering Sentence Correction and Vocabulary assessments.',
    color: '#f43f5e',
    categories: ['reading comprehension', 'sentence correction', 'vocabulary', 'grammar'],
    papers: [
      { id: 'wip-2026', year: 2026, title: 'Wipro Verbal 2026', category: 'reading comprehension', questionCount: 30, duration: 50, difficulty: 'medium', completed: false },
      { id: 'wip-2025', year: 2025, title: 'Wipro Verbal 2025', category: 'sentence correction', questionCount: 30, duration: 50, difficulty: 'medium', completed: true, score: 74 },
      { id: 'wip-2024', year: 2024, title: 'Wipro Verbal 2024', category: 'vocabulary', questionCount: 25, duration: 40, difficulty: 'easy', completed: true, score: 82 },
      { id: 'wip-2023', year: 2023, title: 'Wipro Verbal 2023', category: 'grammar', questionCount: 25, duration: 40, difficulty: 'easy', completed: false },
    ],
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    logo: '🟦',
    description: 'Microsoft interview preparation focusing on Reading Comprehension, Sentence Correction, and Vocabulary.',
    color: '#3b82f6',
    categories: ['reading comprehension', 'sentence correction', 'vocabulary', 'grammar'],
    papers: [
      { id: 'ms-2026', year: 2026, title: 'Microsoft Verbal 2026', category: 'reading comprehension', questionCount: 20, duration: 60, difficulty: 'hard', completed: false },
      { id: 'ms-2025', year: 2025, title: 'Microsoft Verbal 2025', category: 'sentence correction', questionCount: 18, duration: 60, difficulty: 'hard', completed: false },
      { id: 'ms-2024', year: 2024, title: 'Microsoft Verbal 2024', category: 'vocabulary', questionCount: 15, duration: 50, difficulty: 'medium', completed: false },
      { id: 'ms-2023', year: 2023, title: 'Microsoft Verbal 2023', category: 'grammar', questionCount: 15, duration: 50, difficulty: 'medium', completed: false },
    ],
  },
];
