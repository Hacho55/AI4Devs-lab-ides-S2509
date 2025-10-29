import { body, validationResult, ValidationChain } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import { ApiResponse, ValidationError } from '../types';

// Validation rules for candidate creation
export const validateCreateCandidate: ValidationChain[] = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Name is required and must be between 1 and 100 characters'),
  
  body('surname')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Surname is required and must be between 1 and 100 characters'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email address is required'),
  
  body('phone')
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage('Phone number is required and must be between 1 and 20 characters'),
  
  body('address')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Address is required'),
  
  body('education')
    .optional()
    .isArray()
    .withMessage('Education must be an array'),
  
  body('education.*.degree')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Education degree must be between 1 and 200 characters'),
  
  body('education.*.institution')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Education institution must be between 1 and 200 characters'),
  
  body('education.*.year')
    .optional()
    .trim()
    .isLength({ min: 4, max: 4 })
    .isNumeric()
    .withMessage('Education year must be a 4-digit number'),
  
  body('workExperience')
    .optional()
    .isArray()
    .withMessage('Work experience must be an array'),
  
  body('workExperience.*.company')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Company name must be between 1 and 200 characters'),
  
  body('workExperience.*.position')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Position must be between 1 and 200 characters'),
  
  body('workExperience.*.duration')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Duration must be between 1 and 100 characters'),
];

// Validation rules for candidate update
export const validateUpdateCandidate: ValidationChain[] = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Name must be between 1 and 100 characters'),
  
  body('surname')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Surname must be between 1 and 100 characters'),
  
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email address is required'),
  
  body('phone')
    .optional()
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage('Phone number must be between 1 and 20 characters'),
  
  body('address')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Address is required'),
  
  body('education')
    .optional()
    .isArray()
    .withMessage('Education must be an array'),
  
  body('education.*.degree')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Education degree must be between 1 and 200 characters'),
  
  body('education.*.institution')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Education institution must be between 1 and 200 characters'),
  
  body('education.*.year')
    .optional()
    .trim()
    .isLength({ min: 4, max: 4 })
    .isNumeric()
    .withMessage('Education year must be a 4-digit number'),
  
  body('workExperience')
    .optional()
    .isArray()
    .withMessage('Work experience must be an array'),
  
  body('workExperience.*.company')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Company name must be between 1 and 200 characters'),
  
  body('workExperience.*.position')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Position must be between 1 and 200 characters'),
  
  body('workExperience.*.duration')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Duration must be between 1 and 100 characters'),
];

// Middleware to handle validation errors
export const handleValidationErrors = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const validationErrors: ValidationError[] = errors.array().map(error => ({
      field: error.type === 'field' ? error.path : 'unknown',
      message: error.msg
    }));
    
    const response: ApiResponse = {
      success: false,
      message: 'Validation failed',
      error: 'Invalid input data',
      data: { validationErrors }
    };
    
    return res.status(400).json(response);
  }
  
  next();
};

// File upload validation
export const validateFileUpload = (req: Request, res: Response, next: NextFunction) => {
  if (!req.file) {
    const response: ApiResponse = {
      success: false,
      message: 'No file uploaded',
      error: 'File is required'
    };
    return res.status(400).json(response);
  }
  
  const allowedMimeTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  
  const maxSize = 3 * 1024 * 1024; // 3MB
  
  if (!allowedMimeTypes.includes(req.file.mimetype)) {
    const response: ApiResponse = {
      success: false,
      message: 'Invalid file type',
      error: 'Only PDF and DOCX files are allowed'
    };
    return res.status(400).json(response);
  }
  
  if (req.file.size > maxSize) {
    const response: ApiResponse = {
      success: false,
      message: 'File too large',
      error: 'File size must be less than 3MB'
    };
    return res.status(400).json(response);
  }
  
  next();
};
