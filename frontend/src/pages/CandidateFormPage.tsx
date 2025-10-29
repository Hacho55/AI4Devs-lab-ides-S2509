import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CreateCandidateRequest, UpdateCandidateRequest, EducationEntry, WorkExperienceEntry } from '../types';
import { ApiService } from '../services/api';
import { toast } from 'react-toastify';
import LoadingSpinner from '../components/LoadingSpinner';

const CandidateFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();

  const [formData, setFormData] = useState<CreateCandidateRequest>({
    name: '',
    surname: '',
    email: '',
    phone: '',
    address: '',
    education: [],
    workExperience: [],
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(isEdit);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const loadCandidate = useCallback(async () => {
    if (!id) return;
    try {
      setIsLoadingData(true);
      const candidate = await ApiService.getCandidateById(parseInt(id));
      setFormData({
        name: candidate.name,
        surname: candidate.surname,
        email: candidate.email,
        phone: candidate.phone,
        address: candidate.address,
        education: candidate.education || [],
        workExperience: candidate.workExperience || [],
      });
    } catch (error) {
      console.error('Error loading candidate:', error);
      toast.error('Failed to load candidate');
      navigate('/dashboard');
    } finally {
      setIsLoadingData(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    if (isEdit && id) {
      loadCandidate();
    }
  }, [isEdit, id, loadCandidate]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.surname.trim()) newErrors.surname = 'Surname is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setIsLoading(true);
      
      if (isEdit) {
        await ApiService.updateCandidate(parseInt(id!), formData as UpdateCandidateRequest);
        toast.success('Candidate updated successfully');
      } else {
        await ApiService.createCandidate(formData);
        toast.success('Candidate created successfully');
      }
      
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Error saving candidate:', error);
      toast.error(error.response?.data?.message || 'Failed to save candidate');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const addEducation = () => {
    setFormData(prev => ({
      ...prev,
      education: [...(prev.education || []), { degree: '', institution: '', year: '' }],
    }));
  };

  const removeEducation = (index: number) => {
    setFormData(prev => ({
      ...prev,
      education: (prev.education || []).filter((_, i) => i !== index),
    }));
  };

  const updateEducation = (index: number, field: keyof EducationEntry, value: string) => {
    setFormData(prev => ({
      ...prev,
      education: (prev.education || []).map((edu, i) => 
        i === index ? { ...edu, [field]: value } : edu
      ),
    }));
  };

  const addWorkExperience = () => {
    setFormData(prev => ({
      ...prev,
      workExperience: [...(prev.workExperience || []), { company: '', position: '', duration: '' }],
    }));
  };

  const removeWorkExperience = (index: number) => {
    setFormData(prev => ({
      ...prev,
      workExperience: (prev.workExperience || []).filter((_, i) => i !== index),
    }));
  };

  const updateWorkExperience = (index: number, field: keyof WorkExperienceEntry, value: string) => {
    setFormData(prev => ({
      ...prev,
      workExperience: (prev.workExperience || []).map((exp, i) => 
        i === index ? { ...exp, [field]: value } : exp
      ),
    }));
  };

  if (isLoadingData) {
    return (
      <div className="min-h-screen bg-light d-flex justify-content-center align-items-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light">
      <div className="container py-4">
        <div className="row justify-content-center">
          <div className="col-md-8">
            <div className="card">
              <div className="card-header">
                <div className="d-flex justify-content-between align-items-center">
                  <h4 className="mb-0">
                    {isEdit ? 'Edit Candidate' : 'Add New Candidate'}
                  </h4>
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="btn btn-outline-secondary"
                  >
                    Back to Dashboard
                  </button>
                </div>
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmit}>
                  {/* Basic Information */}
                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label htmlFor="name" className="form-label">Name *</label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter first name"
                      />
                      {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="surname" className="form-label">Surname *</label>
                      <input
                        type="text"
                        id="surname"
                        name="surname"
                        className={`form-control ${errors.surname ? 'is-invalid' : ''}`}
                        value={formData.surname}
                        onChange={handleChange}
                        placeholder="Enter last name"
                      />
                      {errors.surname && <div className="invalid-feedback">{errors.surname}</div>}
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label htmlFor="email" className="form-label">Email *</label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter email address"
                      />
                      {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="phone" className="form-label">Phone *</label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="Enter phone number"
                      />
                      {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                    </div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="address" className="form-label">Address *</label>
                    <textarea
                      id="address"
                      name="address"
                      className={`form-control ${errors.address ? 'is-invalid' : ''}`}
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Enter full address"
                      rows={3}
                    />
                    {errors.address && <div className="invalid-feedback">{errors.address}</div>}
                  </div>

                  {/* Education */}
                  <div className="mb-4">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h5>Education</h5>
                      <button
                        type="button"
                        onClick={addEducation}
                        className="btn btn-outline-primary btn-sm"
                      >
                        + Add Education
                      </button>
                    </div>
                    
                    {(formData.education || []).map((edu, index) => (
                      <div key={index} className="card mb-2">
                        <div className="card-body">
                          <div className="row">
                            <div className="col-md-4">
                              <input
                                type="text"
                                className="form-control"
                                placeholder="Degree"
                                value={edu.degree}
                                onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                              />
                            </div>
                            <div className="col-md-4">
                              <input
                                type="text"
                                className="form-control"
                                placeholder="Institution"
                                value={edu.institution}
                                onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                              />
                            </div>
                            <div className="col-md-3">
                              <input
                                type="text"
                                className="form-control"
                                placeholder="Year"
                                value={edu.year}
                                onChange={(e) => updateEducation(index, 'year', e.target.value)}
                              />
                            </div>
                            <div className="col-md-1">
                              <button
                                type="button"
                                onClick={() => removeEducation(index)}
                                className="btn btn-outline-danger btn-sm"
                              >
                                ×
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Work Experience */}
                  <div className="mb-4">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h5>Work Experience</h5>
                      <button
                        type="button"
                        onClick={addWorkExperience}
                        className="btn btn-outline-primary btn-sm"
                      >
                        + Add Experience
                      </button>
                    </div>
                    
                    {(formData.workExperience || []).map((exp, index) => (
                      <div key={index} className="card mb-2">
                        <div className="card-body">
                          <div className="row">
                            <div className="col-md-4">
                              <input
                                type="text"
                                className="form-control"
                                placeholder="Company"
                                value={exp.company}
                                onChange={(e) => updateWorkExperience(index, 'company', e.target.value)}
                              />
                            </div>
                            <div className="col-md-4">
                              <input
                                type="text"
                                className="form-control"
                                placeholder="Position"
                                value={exp.position}
                                onChange={(e) => updateWorkExperience(index, 'position', e.target.value)}
                              />
                            </div>
                            <div className="col-md-3">
                              <input
                                type="text"
                                className="form-control"
                                placeholder="Duration"
                                value={exp.duration}
                                onChange={(e) => updateWorkExperience(index, 'duration', e.target.value)}
                              />
                            </div>
                            <div className="col-md-1">
                              <button
                                type="button"
                                onClick={() => removeWorkExperience(index)}
                                className="btn btn-outline-danger btn-sm"
                              >
                                ×
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Submit Button */}
                  <div className="d-flex justify-content-end gap-2">
                    <button
                      type="button"
                      onClick={() => navigate('/dashboard')}
                      className="btn btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          {isEdit ? 'Updating...' : 'Creating...'}
                        </>
                      ) : (
                        isEdit ? 'Update Candidate' : 'Create Candidate'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateFormPage;