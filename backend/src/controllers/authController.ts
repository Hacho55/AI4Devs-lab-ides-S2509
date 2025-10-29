import { Request, Response } from 'express';
import { adminLogin } from '../middleware/auth';
import { ApiResponse } from '../types';

export class AuthController {
  static async login(req: Request, res: Response) {
    return adminLogin(req, res);
  }
}
