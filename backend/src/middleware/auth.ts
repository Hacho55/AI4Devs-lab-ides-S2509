import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { AuthRequest, ApiResponse } from '../types';

// Simple admin authentication (for now)
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@ats.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Simple admin login endpoint
export const adminLogin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      const response: ApiResponse = {
        success: false,
        message: 'Email and password are required',
        error: 'Missing credentials'
      };
      return res.status(400).json(response);
    }
    
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const token = jwt.sign(
        { id: 1, email: ADMIN_EMAIL, role: 'admin' },
        JWT_SECRET,
        { expiresIn: '24h' }
      );
      
      const response: ApiResponse = {
        success: true,
        message: 'Login successful',
        data: { token, user: { id: 1, email: ADMIN_EMAIL, role: 'admin' } }
      };
      
      return res.status(200).json(response);
    } else {
      const response: ApiResponse = {
        success: false,
        message: 'Invalid credentials',
        error: 'Authentication failed'
      };
      return res.status(401).json(response);
    }
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      message: 'Login failed',
      error: 'Internal server error'
    };
    return res.status(500).json(response);
  }
};

// Middleware to verify JWT token
export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
  
  if (!token) {
    const response: ApiResponse = {
      success: false,
      message: 'Access token required',
      error: 'Authentication required'
    };
    return res.status(401).json(response);
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role
    };
    next();
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      message: 'Invalid or expired token',
      error: 'Authentication failed'
    };
    return res.status(403).json(response);
  }
};

// Middleware to check admin role
export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user || req.user.role !== 'admin') {
    const response: ApiResponse = {
      success: false,
      message: 'Admin access required',
      error: 'Insufficient permissions'
    };
    return res.status(403).json(response);
  }
  next();
};
