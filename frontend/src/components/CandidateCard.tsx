import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Candidate } from '../types';
import { ApiService } from '../services/api';
import { toast } from 'react-toastify';

interface CandidateCardProps {
  candidate: Candidate;
  onDelete: () => void;
}

const CandidateCard: React.FC<CandidateCardProps> = ({ candidate, onDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();

  const handleEdit = () => {
    navigate(`/candidates/${candidate.id}/edit`);
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this candidate?')) {
      return;
    }

    try {
      setIsDeleting(true);
      await ApiService.deleteCandidate(candidate.id!);
      toast.success('Candidate deleted successfully');
      onDelete();
    } catch (error) {
      console.error('Error deleting candidate:', error);
      toast.error('Failed to delete candidate');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDownloadResume = async () => {
    if (!candidate.resumeFilePath) {
      toast.error('No resume file available');
      return;
    }

    try {
      const blob = await ApiService.downloadResume(candidate.id!);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = candidate.resumeFileName || 'resume.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading resume:', error);
      toast.error('Failed to download resume');
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="card h-100 card-hover">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div>
            <h5 className="card-title mb-1">
              {candidate.name} {candidate.surname}
            </h5>
            <p className="card-text text-muted small mb-0">{candidate.email}</p>
          </div>
          <div className="btn-group btn-group-sm">
            <button
              onClick={handleEdit}
              className="btn btn-outline-primary"
            >
              Edit
            </button>
            <button
              onClick={handleDelete}
              className="btn btn-outline-danger"
              disabled={isDeleting}
            >
              {isDeleting ? '...' : 'Delete'}
            </button>
          </div>
        </div>

        <div className="mb-3">
          <p className="card-text small mb-1">
            <strong>Phone:</strong> {candidate.phone}
          </p>
          <p className="card-text small mb-0">
            <strong>Address:</strong> {candidate.address}
          </p>
        </div>

        {candidate.education && candidate.education.length > 0 && (
          <div className="mb-3">
            <h6 className="small fw-bold mb-1">Education</h6>
            <p className="card-text small mb-0">
              {candidate.education[0].degree} at {candidate.education[0].institution}
              {candidate.education.length > 1 && (
                <span className="text-muted"> (+{candidate.education.length - 1} more)</span>
              )}
            </p>
          </div>
        )}

        {candidate.workExperience && candidate.workExperience.length > 0 && (
          <div className="mb-3">
            <h6 className="small fw-bold mb-1">Experience</h6>
            <p className="card-text small mb-0">
              {candidate.workExperience[0].position} at {candidate.workExperience[0].company}
              {candidate.workExperience.length > 1 && (
                <span className="text-muted"> (+{candidate.workExperience.length - 1} more)</span>
              )}
            </p>
          </div>
        )}

        <div className="d-flex justify-content-between align-items-center">
          <div className="small text-muted">
            {candidate.resumeFilePath ? (
              <span className="text-success">
                <i className="bi bi-file-earmark-check"></i> Resume available
              </span>
            ) : (
              <span className="text-muted">
                <i className="bi bi-file-earmark-x"></i> No resume
              </span>
            )}
          </div>
          
          {candidate.resumeFilePath && (
            <button
              onClick={handleDownloadResume}
              className="btn btn-outline-success btn-sm"
            >
              Download
            </button>
          )}
        </div>

        <div className="mt-2">
          <small className="text-muted">
            Created: {formatDate(candidate.createdAt)} | 
            Updated: {formatDate(candidate.updatedAt)}
          </small>
        </div>
      </div>
    </div>
  );
};

export default CandidateCard;