// Types and interfaces for the ATS application
export interface Candidate {
  id?: number;
  name: string;
  surname: string;
  email: string;
  phone: string;
  address: string;
  education?: EducationEntry[];
  workExperience?: WorkExperienceEntry[];
  resumeFilePath?: string | null;
  resumeFileName?: string | null;
  resumeFileSize?: number | null;
  resumeFileType?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface EducationEntry {
  degree: string;
  institution: string;
  year: string;
}

export interface WorkExperienceEntry {
  company: string;
  position: string;
  duration: string;
}

export interface CreateCandidateRequest {
  name: string;
  surname: string;
  email: string;
  phone: string;
  address: string;
  education?: EducationEntry[];
  workExperience?: WorkExperienceEntry[];
}

export interface UpdateCandidateRequest {
  name?: string;
  surname?: string;
  email?: string;
  phone?: string;
  address?: string;
  education?: EducationEntry[];
  workExperience?: WorkExperienceEntry[];
}

export interface CandidateListResponse {
  candidates: Candidate[];
  total: number;
  page: number;
  limit: number;
}

export interface SearchFilters {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: 'name' | 'email' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface FileUploadResponse {
  success: boolean;
  message: string;
  filePath?: string;
  fileName?: string;
  fileSize?: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: string;
  };
}

// Import Request from express for AuthRequest
import { Request } from 'express';
