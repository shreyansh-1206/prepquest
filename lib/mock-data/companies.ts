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
    description: 'Practice with Amazon placement papers covering aptitude, reasoning, and coding rounds.',
    color: '#f59e0b',
    categories: ['aptitude', 'coding', 'reasoning', 'verbal'],
    papers: [
      { id: 'amz-2026', year: 2026, title: 'Amazon Placement Paper 2026', category: 'aptitude', questionCount: 30, duration: 45, difficulty: 'hard', completed: false },
      { id: 'amz-2025', year: 2025, title: 'Amazon Placement Paper 2025', category: 'aptitude', questionCount: 30, duration: 45, difficulty: 'hard', completed: true, score: 72 },
      { id: 'amz-2024', year: 2024, title: 'Amazon Placement Paper 2024', category: 'aptitude', questionCount: 25, duration: 40, difficulty: 'medium', completed: true, score: 80 },
      { id: 'amz-2023', year: 2023, title: 'Amazon Placement Paper 2023', category: 'aptitude', questionCount: 25, duration: 40, difficulty: 'medium', completed: true, score: 85 },
    ],
  },
  {
    id: 'tcs',
    name: 'TCS',
    logo: '🔷',
    description: 'TCS NQT and placement papers with comprehensive aptitude and coding sections.',
    color: '#3b82f6',
    categories: ['aptitude', 'coding', 'reasoning', 'verbal'],
    papers: [
      { id: 'tcs-2026', year: 2026, title: 'TCS NQT Paper 2026', category: 'aptitude', questionCount: 35, duration: 60, difficulty: 'medium', completed: false },
      { id: 'tcs-2025', year: 2025, title: 'TCS NQT Paper 2025', category: 'aptitude', questionCount: 35, duration: 60, difficulty: 'medium', completed: true, score: 88 },
      { id: 'tcs-2024', year: 2024, title: 'TCS NQT Paper 2024', category: 'aptitude', questionCount: 30, duration: 50, difficulty: 'easy', completed: true, score: 92 },
      { id: 'tcs-2023', year: 2023, title: 'TCS NQT Paper 2023', category: 'aptitude', questionCount: 30, duration: 50, difficulty: 'easy', completed: true, score: 78 },
    ],
  },
  {
    id: 'infosys',
    name: 'Infosys',
    logo: '🟢',
    description: 'Infosys placement and InfyTQ papers with focus on logical reasoning and coding.',
    color: '#10b981',
    categories: ['aptitude', 'coding', 'reasoning'],
    papers: [
      { id: 'infy-2026', year: 2026, title: 'Infosys Placement 2026', category: 'reasoning', questionCount: 25, duration: 40, difficulty: 'medium', completed: false },
      { id: 'infy-2025', year: 2025, title: 'Infosys Placement 2025', category: 'reasoning', questionCount: 25, duration: 40, difficulty: 'medium', completed: true, score: 70 },
      { id: 'infy-2024', year: 2024, title: 'Infosys Placement 2024', category: 'reasoning', questionCount: 20, duration: 35, difficulty: 'easy', completed: true, score: 76 },
      { id: 'infy-2023', year: 2023, title: 'Infosys Placement 2023', category: 'reasoning', questionCount: 20, duration: 35, difficulty: 'easy', completed: false },
    ],
  },
  {
    id: 'google',
    name: 'Google',
    logo: '🟣',
    description: 'Google interview preparation papers focusing on coding, algorithms, and problem solving.',
    color: '#8b5cf6',
    categories: ['coding', 'reasoning', 'technical'],
    papers: [
      { id: 'goog-2026', year: 2026, title: 'Google Interview Prep 2026', category: 'coding', questionCount: 15, duration: 90, difficulty: 'hard', completed: false },
      { id: 'goog-2025', year: 2025, title: 'Google Interview Prep 2025', category: 'coding', questionCount: 15, duration: 90, difficulty: 'hard', completed: true, score: 55 },
      { id: 'goog-2024', year: 2024, title: 'Google Interview Prep 2024', category: 'coding', questionCount: 12, duration: 75, difficulty: 'hard', completed: false },
      { id: 'goog-2023', year: 2023, title: 'Google Interview Prep 2023', category: 'coding', questionCount: 12, duration: 75, difficulty: 'hard', completed: false },
    ],
  },
  {
    id: 'wipro',
    name: 'Wipro',
    logo: '🔴',
    description: 'Wipro NLTH and placement papers covering aptitude, verbal, and coding assessments.',
    color: '#f43f5e',
    categories: ['aptitude', 'verbal', 'coding', 'reasoning'],
    papers: [
      { id: 'wip-2026', year: 2026, title: 'Wipro NLTH 2026', category: 'aptitude', questionCount: 30, duration: 50, difficulty: 'medium', completed: false },
      { id: 'wip-2025', year: 2025, title: 'Wipro NLTH 2025', category: 'aptitude', questionCount: 30, duration: 50, difficulty: 'medium', completed: true, score: 74 },
      { id: 'wip-2024', year: 2024, title: 'Wipro NLTH 2024', category: 'aptitude', questionCount: 25, duration: 40, difficulty: 'easy', completed: true, score: 82 },
      { id: 'wip-2023', year: 2023, title: 'Wipro NLTH 2023', category: 'aptitude', questionCount: 25, duration: 40, difficulty: 'easy', completed: false },
    ],
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    logo: '🟦',
    description: 'Microsoft interview preparation focusing on DSA, system design, and problem solving.',
    color: '#3b82f6',
    categories: ['coding', 'technical', 'reasoning'],
    papers: [
      { id: 'ms-2026', year: 2026, title: 'Microsoft Interview 2026', category: 'coding', questionCount: 20, duration: 60, difficulty: 'hard', completed: false },
      { id: 'ms-2025', year: 2025, title: 'Microsoft Interview 2025', category: 'coding', questionCount: 18, duration: 60, difficulty: 'hard', completed: false },
      { id: 'ms-2024', year: 2024, title: 'Microsoft Interview 2024', category: 'coding', questionCount: 15, duration: 50, difficulty: 'medium', completed: false },
      { id: 'ms-2023', year: 2023, title: 'Microsoft Interview 2023', category: 'coding', questionCount: 15, duration: 50, difficulty: 'medium', completed: false },
    ],
  },
];
