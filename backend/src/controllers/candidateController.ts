import { Request, Response } from 'express';
import { CandidateService } from '../services/candidateService';
import { ApiResponse, SearchFilters, CreateCandidateRequest, UpdateCandidateRequest, Candidate } from '../types';
import { deleteFile, getFileInfo } from '../middleware/upload';

export class CandidateController {
  // Create a new candidate
  static async createCandidate(req: Request, res: Response) {
    try {
      const candidateData: CreateCandidateRequest = req.body;
      
      // Check if email already exists
      const emailExists = await CandidateService.emailExists(candidateData.email);
      if (emailExists) {
        const response: ApiResponse = {
          success: false,
          message: 'Email already exists',
          error: 'Duplicate email address'
        };
        return res.status(400).json(response);
      }
      
      const candidate = await CandidateService.createCandidate(candidateData);
      
      const response: ApiResponse<Candidate> = {
        success: true,
        message: 'Candidate successfully added',
        data: candidate
      };
      
      res.status(201).json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: 'Failed to create candidate',
        error: error.message || 'Internal server error'
      };
      res.status(500).json(response);
    }
  }

  // Get all candidates with search and pagination
  static async getCandidates(req: Request, res: Response) {
    try {
      const filters: SearchFilters = {
        search: req.query.search as string,
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 10,
        sortBy: req.query.sortBy as 'name' | 'email' | 'createdAt' || 'createdAt',
        sortOrder: req.query.sortOrder as 'asc' | 'desc' || 'desc'
      };
      
      const result = await CandidateService.getCandidates(filters);
      
      const response: ApiResponse<typeof result> = {
        success: true,
        message: 'Candidates retrieved successfully',
        data: result
      };
      
      res.status(200).json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: 'Failed to fetch candidates',
        error: error.message || 'Internal server error'
      };
      res.status(500).json(response);
    }
  }

  // Get candidate by ID
  static async getCandidateById(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        const response: ApiResponse = {
          success: false,
          message: 'Invalid candidate ID',
          error: 'ID must be a number'
        };
        return res.status(400).json(response);
      }
      
      const candidate = await CandidateService.getCandidateById(id);
      
      if (!candidate) {
        const response: ApiResponse = {
          success: false,
          message: 'Candidate not found',
          error: 'No candidate found with this ID'
        };
        return res.status(404).json(response);
      }
      
      const response: ApiResponse<Candidate> = {
        success: true,
        message: 'Candidate retrieved successfully',
        data: candidate
      };
      
      res.status(200).json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: 'Failed to fetch candidate',
        error: error.message || 'Internal server error'
      };
      res.status(500).json(response);
    }
  }

  // Update candidate
  static async updateCandidate(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        const response: ApiResponse = {
          success: false,
          message: 'Invalid candidate ID',
          error: 'ID must be a number'
        };
        return res.status(400).json(response);
      }
      
      const updateData: UpdateCandidateRequest = req.body;
      
      // Check if email already exists (excluding current candidate)
      if (updateData.email) {
        const emailExists = await CandidateService.emailExists(updateData.email, id);
        if (emailExists) {
          const response: ApiResponse = {
            success: false,
            message: 'Email already exists',
            error: 'Duplicate email address'
          };
          return res.status(400).json(response);
        }
      }
      
      const candidate = await CandidateService.updateCandidate(id, updateData);
      
      const response: ApiResponse<Candidate> = {
        success: true,
        message: 'Candidate updated successfully',
        data: candidate
      };
      
      res.status(200).json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: 'Failed to update candidate',
        error: error.message || 'Internal server error'
      };
      res.status(500).json(response);
    }
  }

  // Delete candidate
  static async deleteCandidate(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        const response: ApiResponse = {
          success: false,
          message: 'Invalid candidate ID',
          error: 'ID must be a number'
        };
        return res.status(400).json(response);
      }
      
      // Get candidate to delete associated files
      const candidate = await CandidateService.getCandidateById(id);
      if (candidate && candidate.resumeFilePath) {
        try {
          await deleteFile(candidate.resumeFilePath);
        } catch (fileError) {
          console.error('Failed to delete file:', fileError);
        }
      }
      
      await CandidateService.deleteCandidate(id);
      
      const response: ApiResponse = {
        success: true,
        message: 'Candidate deleted successfully'
      };
      
      res.status(200).json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: 'Failed to delete candidate',
        error: error.message || 'Internal server error'
      };
      res.status(500).json(response);
    }
  }

  // Upload resume file
  static async uploadResume(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        const response: ApiResponse = {
          success: false,
          message: 'Invalid candidate ID',
          error: 'ID must be a number'
        };
        return res.status(400).json(response);
      }
      
      if (!req.file) {
        const response: ApiResponse = {
          success: false,
          message: 'No file uploaded',
          error: 'File is required'
        };
        return res.status(400).json(response);
      }
      
      // Check if candidate exists
      const existingCandidate = await CandidateService.getCandidateById(id);
      if (!existingCandidate) {
        // Delete uploaded file if candidate doesn't exist
        try {
          await deleteFile(req.file.path);
        } catch (fileError) {
          console.error('Failed to delete file:', fileError);
        }
        
        const response: ApiResponse = {
          success: false,
          message: 'Candidate not found',
          error: 'No candidate found with this ID'
        };
        return res.status(404).json(response);
      }
      
      // Delete old file if exists
      if (existingCandidate.resumeFilePath) {
        try {
          await deleteFile(existingCandidate.resumeFilePath);
        } catch (fileError) {
          console.error('Failed to delete old file:', fileError);
        }
      }
      
      const fileInfo = getFileInfo(req.file);
      
      // Update candidate with new file info
      const candidate = await CandidateService.updateCandidateResume(
        id,
        fileInfo.path,
        fileInfo.originalName,
        fileInfo.size,
        fileInfo.mimeType
      );
      
      const response: ApiResponse<Candidate> = {
        success: true,
        message: 'Resume uploaded successfully',
        data: candidate
      };
      
      res.status(200).json(response);
    } catch (error: any) {
      // Clean up uploaded file on error
      if (req.file) {
        try {
          await deleteFile(req.file.path);
        } catch (fileError) {
          console.error('Failed to delete file:', fileError);
        }
      }
      
      const response: ApiResponse = {
        success: false,
        message: 'Failed to upload resume',
        error: error.message || 'Internal server error'
      };
      res.status(500).json(response);
    }
  }

  // Download resume file
  static async downloadResume(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        const response: ApiResponse = {
          success: false,
          message: 'Invalid candidate ID',
          error: 'ID must be a number'
        };
        return res.status(400).json(response);
      }
      
      const candidate = await CandidateService.getCandidateById(id);
      
      if (!candidate) {
        const response: ApiResponse = {
          success: false,
          message: 'Candidate not found',
          error: 'No candidate found with this ID'
        };
        return res.status(404).json(response);
      }
      
      if (!candidate.resumeFilePath) {
        const response: ApiResponse = {
          success: false,
          message: 'No resume file found',
          error: 'Candidate has no uploaded resume'
        };
        return res.status(404).json(response);
      }
      
      res.download(candidate.resumeFilePath, candidate.resumeFileName || 'resume.pdf');
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: 'Failed to download resume',
        error: error.message || 'Internal server error'
      };
      res.status(500).json(response);
    }
  }
}
