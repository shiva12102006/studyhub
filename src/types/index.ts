export type UserRole = 'student' | 'author' | 'admin';

export type ReaderTheme = 'light' | 'sepia' | 'dark';

export interface Subject {
  id: string;
  name: string;
  code: string;
  courseId: string;
}

export interface Course {
  id: string;
  name: string;
  shortName: string;
  description: string;
}

export interface PdfPage {
  pageNumber: number;
  heading: string;
  body: string;
  keyPoints?: string[];
  codeSnippet?: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  courseId: string;
  subjectId: string;
  semester: string;
  author: string;
  uploadedById: string;
  fileSize: string;
  totalPages: number;
  pdfUrl?: string;
  description: string;
  uploadedBy: string;
  createdAt: string;
  tag: 'Notes' | 'Book' | 'PYQ' | 'Lab Manual';
  pages: PdfPage[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  courseId: string;
  subjectIds: string[];
  specialization?: string;
  role: UserRole;
  verified: boolean;
  createdAt: string;
}
