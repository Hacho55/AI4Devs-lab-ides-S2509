import { PrismaClient } from '@prisma/client';
import { Candidate, CreateCandidateRequest, UpdateCandidateRequest, SearchFilters, CandidateListResponse } from '../types';

const prisma = new PrismaClient();

export class CandidateService {
  // Create a new candidate
  static async createCandidate(data: CreateCandidateRequest): Promise<Candidate> {
    try {
      const candidate = await prisma.candidate.create({
        data: {
          name: data.name,
          surname: data.surname,
          email: data.email,
          phone: data.phone,
          address: data.address,
          education: (data.education || []) as any,
          workExperience: (data.workExperience || []) as any
        }
      });
      
      return {
        id: candidate.id,
        name: candidate.name,
        surname: candidate.surname,
        email: candidate.email,
        phone: candidate.phone,
        address: candidate.address,
        education: candidate.education as any,
        workExperience: candidate.workExperience as any,
        resumeFilePath: candidate.resumeFilePath,
        resumeFileName: candidate.resumeFileName,
        resumeFileSize: candidate.resumeFileSize,
        resumeFileType: candidate.resumeFileType,
        createdAt: candidate.createdAt.toISOString(),
        updatedAt: candidate.updatedAt.toISOString()
      };
    } catch (error: any) {
      if (error.code === 'P2002') {
        throw new Error('Email already exists');
      }
      throw new Error('Failed to create candidate');
    }
  }

  // Get candidate by ID
  static async getCandidateById(id: number): Promise<Candidate | null> {
    try {
      const candidate = await prisma.candidate.findUnique({
        where: { id },
        include: {
          files: true
        }
      });
      
      if (!candidate) return null;
      
      return {
        id: candidate.id,
        name: candidate.name,
        surname: candidate.surname,
        email: candidate.email,
        phone: candidate.phone,
        address: candidate.address,
        education: candidate.education as any,
        workExperience: candidate.workExperience as any,
        resumeFilePath: candidate.resumeFilePath,
        resumeFileName: candidate.resumeFileName,
        resumeFileSize: candidate.resumeFileSize,
        resumeFileType: candidate.resumeFileType,
        createdAt: candidate.createdAt.toISOString(),
        updatedAt: candidate.updatedAt.toISOString()
      };
    } catch (error) {
      throw new Error('Failed to fetch candidate');
    }
  }

  // Get all candidates with search and pagination
  static async getCandidates(filters: SearchFilters = {}): Promise<CandidateListResponse> {
    try {
      const {
        search = '',
        page = 1,
        limit = 10,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = filters;

      const skip = (page - 1) * limit;
      
      // Build search conditions
      const searchConditions = search ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { surname: { contains: search, mode: 'insensitive' as const } },
          { email: { contains: search, mode: 'insensitive' as const } },
          { phone: { contains: search, mode: 'insensitive' as const } }
        ]
      } : {};

      // Get total count
      const total = await prisma.candidate.count({
        where: searchConditions
      });

      // Get candidates with pagination
      const candidates = await prisma.candidate.findMany({
        where: searchConditions,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder
        },
        include: {
          files: true
        }
      });

      const formattedCandidates = candidates.map(candidate => ({
        id: candidate.id,
        name: candidate.name,
        surname: candidate.surname,
        email: candidate.email,
        phone: candidate.phone,
        address: candidate.address,
        education: candidate.education as any,
        workExperience: candidate.workExperience as any,
        resumeFilePath: candidate.resumeFilePath,
        resumeFileName: candidate.resumeFileName,
        resumeFileSize: candidate.resumeFileSize,
        resumeFileType: candidate.resumeFileType,
        createdAt: candidate.createdAt.toISOString(),
        updatedAt: candidate.updatedAt.toISOString()
      }));

      return {
        candidates: formattedCandidates,
        total,
        page,
        limit
      };
    } catch (error) {
      throw new Error('Failed to fetch candidates');
    }
  }

  // Update candidate
  static async updateCandidate(id: number, data: UpdateCandidateRequest): Promise<Candidate> {
    try {
      const updateData: any = {};
      if (data.name) updateData.name = data.name;
      if (data.surname) updateData.surname = data.surname;
      if (data.email) updateData.email = data.email;
      if (data.phone) updateData.phone = data.phone;
      if (data.address) updateData.address = data.address;
      if (data.education) updateData.education = data.education as any;
      if (data.workExperience) updateData.workExperience = data.workExperience as any;

      const candidate = await prisma.candidate.update({
        where: { id },
        data: updateData,
        include: {
          files: true
        }
      });
      
      return {
        id: candidate.id,
        name: candidate.name,
        surname: candidate.surname,
        email: candidate.email,
        phone: candidate.phone,
        address: candidate.address,
        education: candidate.education as any,
        workExperience: candidate.workExperience as any,
        resumeFilePath: candidate.resumeFilePath,
        resumeFileName: candidate.resumeFileName,
        resumeFileSize: candidate.resumeFileSize,
        resumeFileType: candidate.resumeFileType,
        createdAt: candidate.createdAt.toISOString(),
        updatedAt: candidate.updatedAt.toISOString()
      };
    } catch (error: any) {
      if (error.code === 'P2002') {
        throw new Error('Email already exists');
      }
      if (error.code === 'P2025') {
        throw new Error('Candidate not found');
      }
      throw new Error('Failed to update candidate');
    }
  }

  // Delete candidate
  static async deleteCandidate(id: number): Promise<void> {
    try {
      await prisma.candidate.delete({
        where: { id }
      });
    } catch (error: any) {
      if (error.code === 'P2025') {
        throw new Error('Candidate not found');
      }
      throw new Error('Failed to delete candidate');
    }
  }

  // Update candidate resume file info
  static async updateCandidateResume(
    id: number, 
    filePath: string, 
    fileName: string, 
    fileSize: number, 
    fileType: string
  ): Promise<Candidate> {
    try {
      const candidate = await prisma.candidate.update({
        where: { id },
        data: {
          resumeFilePath: filePath,
          resumeFileName: fileName,
          resumeFileSize: fileSize,
          resumeFileType: fileType
        },
        include: {
          files: true
        }
      });
      
      return {
        id: candidate.id,
        name: candidate.name,
        surname: candidate.surname,
        email: candidate.email,
        phone: candidate.phone,
        address: candidate.address,
        education: candidate.education as any,
        workExperience: candidate.workExperience as any,
        resumeFilePath: candidate.resumeFilePath,
        resumeFileName: candidate.resumeFileName,
        resumeFileSize: candidate.resumeFileSize,
        resumeFileType: candidate.resumeFileType,
        createdAt: candidate.createdAt.toISOString(),
        updatedAt: candidate.updatedAt.toISOString()
      };
    } catch (error: any) {
      if (error.code === 'P2025') {
        throw new Error('Candidate not found');
      }
      throw new Error('Failed to update candidate resume');
    }
  }

  // Check if email exists
  static async emailExists(email: string, excludeId?: number): Promise<boolean> {
    try {
      const candidate = await prisma.candidate.findFirst({
        where: {
          email,
          ...(excludeId && { id: { not: excludeId } })
        }
      });
      
      return !!candidate;
    } catch (error) {
      throw new Error('Failed to check email existence');
    }
  }
}
