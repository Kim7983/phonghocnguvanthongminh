export interface Grade {
  id: string;
  name: string;
}

export interface AcademicYear {
  id: string;
  name: string;
  isActive: boolean;
}

export interface LiteratureClass {
  id: string;
  name: string;
  gradeId: string;
  academicYearId?: string;
}

export interface GameLink {
  id: string;
  title: string;
  description: string;
  url: string;
  type: string;
  createdAt: string;
}

export interface LessonVideo {
  id: string;
  title: string;
  youtubeUrl: string;
  youtubeId: string;
  description: string;
  gradeId: string;
  createdAt: string;
}

export interface ExamPaper {
  id: string;
  title: string;
  linkUrl: string;
  isUpload: boolean;
  description: string;
  gradeId: string;
  createdAt: string;
}

export interface Student {
  id: string;
  name: string;
  grade: string;
  points: number;
  rating: string;
}

export interface Rubric {
  spelling: number;
  logic: number;
  style: number;
  score: number;
  comment: string;
}

export interface Exam {
  id: string;
  title: string;
  time: string;
  prompt: string;
  sampleAnswer: string;
  rubric: Rubric;
}

export interface Lesson {
  id: string;
  title: string;
  grade: string;
  skill: string;
  author: string;
  type: string;
  downloads: string;
  rating: number;
  image: string;
  popular: boolean;
  newest: boolean;
  body?: string;
}

export interface Annotation {
  word: string;
  type: string;
  meaning: string;
  effect: string;
}

export interface StudentPoem {
  id: string;
  title: string;
  author: string;
  genre: string;
  content: string;
  likes: number;
}

export interface Quiz {
  q: string;
  answers: string[];
  correct: number;
}
