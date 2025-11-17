import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useLocation, useNavigate } from 'react-router-dom';
import { useNotification } from '../../context/NotificationContext';

const JobApplication = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    skills: '',
    experience: '',
    location: '',
    resume: null
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const location = useLocation();
  const { success, error: showError, info } = useNotification();
  const successMessage = location.state?.message;
  useEffect(() => {
    if (successMessage) {
      success(successMessage);
      window.history.replaceState({}, document.title);
    }
  }, [successMessage, success]);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        email: user.email || '',
        name: user.name || ''
      }));
    }
  }, [user]);

  useEffect(() => {
    const fetchCandidate = async () => {
      try {
        const response = await axios.get(`http://localhost:8080/api/candidates/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const candidate = response.data;

        setFormData({
          name: candidate.name || '',
          email: candidate.email || '',
          skills: candidate.skills || '',
          experience: candidate.experience || '',
          location: candidate.location || '',
          resumeUrl: candidate.resumeUrl || '',
          resume: null
        });
      } catch (error) {
        showError('Failed to load candidate details');
      }
    };

    fetchCandidate();
  }, [token, showError]);



  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setFormData(prev => ({ ...prev, resume: e.target.files[0] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');


    if (!formData.name || !formData.email || !formData.skills || !formData.experience || !formData.location || !formData.resume) {
      setMessage('Please fill all required fields');
      setLoading(false);
      return;
    }

    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('email', formData.email);
    submitData.append('skills', formData.skills);
    submitData.append('experience', formData.experience);
    submitData.append('location', formData.location || '');

    if (formData.resume) {
      submitData.append('resume', formData.resume);
    }

    try {
      const currentCandidate = await axios.get(`http://localhost:8080/api/candidates/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const response = await axios.put(
        `http://localhost:8080/api/candidates/updateCandidate/${currentCandidate.data.id}`,
        submitData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      success('Profile updated successfully!');
      navigate('/jobs');

      setFormData(prev => ({
        name: prev.name,
        email: prev.email,
        skills: '',
        experience: '',
        location: '',
        resume: null
      }));

      document.getElementById('resume').value = '';
    } catch (error) {
      showError(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const viewResume = async (resumeUrl) => {
    try {
      const response = await fetch(resumeUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch resume");

      const blob = await response.blob();
      const fileURL = window.URL.createObjectURL(blob);
      window.open(fileURL, "_blank");
    } catch (error) {
      showError("Error viewing resume:", error);
    }
  };

  return (
    <div className="container mt-4">
      <div className="card shadow-lg p-4">
        <h2 className="mb-4 text-center">Update Profile</h2>
        {message && (
          <div className={`alert ${message.includes('successfully') ? 'alert-success' : 'alert-danger'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="row mb-3">
            <div className="col-md-6">
              <label className="form-label">Name *</label>
              <input
                type="text"
                name="name"
                className="form-control"
                value={formData.name}
                onChange={handleInputChange}
                disabled
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Email *</label>
              <input
                type="email"
                name="email"
                className="form-control"
                value={formData.email}
                onChange={handleInputChange}
                disabled
              />
            </div>
          </div>
          <div className="row mb-3">
            <div className="col-md-6">
              <label className="form-label">Skills *</label>
              <input
                type="text"
                name="skills"
                className="form-control"
                value={formData.skills}
                onChange={handleInputChange}
                placeholder="e.g., Java, Spring Boot, React"
                required
              />
              <small className="text-muted">Enter skills separated by commas</small>
            </div>
            <div className="col-md-6">
              <label className="form-label">Experience (years) *</label>
              <input
                type="number"
                name="experience"
                className="form-control"
                value={formData.experience}
                onChange={handleInputChange}
                min="0"
                step="0.5"
                placeholder="e.g., 2.5"
                required
              />
            </div>
          </div>
          <div className="row mb-3">
            <div className="col-12">
              <label className="form-label">Location *</label>
              <input
                type="text"
                name="location"
                className="form-control"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="Your current location"
              />
            </div>
          </div>
          <div className="mb-3">
            <label className="form-label">Upload Resume *</label>
            {formData.resumeUrl && (
              <div className="mb-2">
                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => viewResume(formData.resumeUrl)}
                >
                  View Current Resume
                </button>
              </div>
            )}
            <input
              type="file"
              id="resume"
              name="resume"
              className="form-control"
              onChange={handleFileChange}
              accept=".pdf,.doc,.docx,.txt"
            />
            <small className="text-muted">
              Accepted formats: PDF, DOC, DOCX, TXT (Max: 10MB)
            </small>
          </div>
          <div className="d-grid">
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
            >
              {loading ? 'Updating...' : 'Update Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

};

export default JobApplication;

