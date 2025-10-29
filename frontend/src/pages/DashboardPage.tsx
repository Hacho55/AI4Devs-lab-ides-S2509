import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Candidate } from '../types';
import { ApiService } from '../services/api';
import CandidateCard from '../components/CandidateCard';
import SearchBar from '../components/SearchBar';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'react-toastify';

const DashboardPage: React.FC = () => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCandidates, setTotalCandidates] = useState(0);
  
  const navigate = useNavigate();

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setCurrentPage(1); // Reset to first page when search changes
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Load candidates when page or search term changes
  useEffect(() => {
    const loadCandidates = async () => {
      try {
        setIsLoading(true);
        const response = await ApiService.getCandidates({
          search: debouncedSearchTerm,
          page: currentPage,
          limit: 12,
          sortBy: 'createdAt',
          sortOrder: 'desc',
        });
        
        setCandidates(response.candidates);
        setTotalCandidates(response.total);
        setTotalPages(Math.ceil(response.total / 12));
      } catch (error) {
        console.error('Error loading candidates:', error);
        toast.error('Failed to load candidates');
      } finally {
        setIsLoading(false);
      }
    };

    loadCandidates();
  }, [debouncedSearchTerm, currentPage]);

  const handleAddCandidate = () => {
    navigate('/candidates/new');
  };

  const handleCandidateDeleted = async () => {
    try {
      setIsLoading(true);
      const response = await ApiService.getCandidates({
        search: debouncedSearchTerm,
        page: currentPage,
        limit: 12,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      });
      
      setCandidates(response.candidates);
      setTotalCandidates(response.total);
      setTotalPages(Math.ceil(response.total / 12));
      toast.success('Candidate deleted successfully');
    } catch (error) {
      console.error('Error reloading candidates:', error);
      toast.error('Failed to reload candidates');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="min-h-screen bg-light">
      {/* Header */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
        <div className="container-fluid">
          <span className="navbar-brand mb-0 h1">ATS Dashboard</span>
          <button
            onClick={handleAddCandidate}
            className="btn btn-light"
          >
            + Add Candidate
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container-fluid py-4">
        {/* Search */}
        <div className="row mb-4">
          <div className="col-12">
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search candidates by name, email, or phone..."
            />
          </div>
        </div>

        {/* Stats */}
        <div className="row mb-4">
          <div className="col-md-4">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title text-primary">{totalCandidates}</h5>
                <p className="card-text">Total Candidates</p>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title text-success">
                  {candidates.filter(c => c.resumeFilePath).length}
                </h5>
                <p className="card-text">With Resume</p>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title text-info">
                  {candidates.filter(c => c.education && c.education.length > 0).length}
                </h5>
                <p className="card-text">With Education</p>
              </div>
            </div>
          </div>
        </div>

        {/* Candidates Grid */}
        {isLoading ? (
          <div className="text-center py-5">
            <LoadingSpinner size="large" />
          </div>
        ) : candidates.length === 0 ? (
          <div className="text-center py-5">
            <h5 className="text-muted">
              {searchTerm ? 'No candidates found matching your search.' : 'No candidates found.'}
            </h5>
            {!searchTerm && (
              <button
                onClick={handleAddCandidate}
                className="btn btn-primary btn-lg mt-3"
              >
                Add Your First Candidate
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="row">
              {candidates.map((candidate) => (
                <div key={candidate.id} className="col-md-6 col-lg-4 mb-4">
                  <CandidateCard
                    candidate={candidate}
                    onDelete={handleCandidateDeleted}
                  />
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <nav className="d-flex justify-content-center">
                <ul className="pagination">
                  <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                    <button
                      className="page-link"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </button>
                  </li>
                  
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <li key={page} className={`page-item ${page === currentPage ? 'active' : ''}`}>
                      <button
                        className="page-link"
                        onClick={() => handlePageChange(page)}
                      >
                        {page}
                      </button>
                    </li>
                  ))}
                  
                  <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                    <button
                      className="page-link"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </button>
                  </li>
                </ul>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;