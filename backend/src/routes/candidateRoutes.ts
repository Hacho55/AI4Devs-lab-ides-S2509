import { Router } from 'express';
import { CandidateController } from '../controllers/candidateController';
import { validateCreateCandidate, validateUpdateCandidate, handleValidationErrors, validateFileUpload } from '../middleware/validation';
import { upload } from '../middleware/upload';

const router = Router();

// All candidate routes are now public (no authentication required)

// CRUD operations for candidates
router.post('/candidates', 
  validateCreateCandidate, 
  handleValidationErrors, 
  CandidateController.createCandidate
);

router.get('/candidates', CandidateController.getCandidates);

router.get('/candidates/:id', CandidateController.getCandidateById);

router.put('/candidates/:id', 
  validateUpdateCandidate, 
  handleValidationErrors, 
  CandidateController.updateCandidate
);

router.delete('/candidates/:id', CandidateController.deleteCandidate);

// File upload routes
router.post('/candidates/:id/resume', 
  upload.single('resume'),
  validateFileUpload,
  CandidateController.uploadResume
);

router.get('/candidates/:id/resume', CandidateController.downloadResume);

export default router;
