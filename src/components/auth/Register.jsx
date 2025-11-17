import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import 'bootstrap/dist/css/bootstrap.min.css';

const Register = () => {
  const [activeTab, setActiveTab] = useState('CANDIDATE');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
    location: '',
    companyName: ''
  });

  const [loading, setLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const navigate = useNavigate();
  const { registerCandidate, registerAdmin } = useAuth();

  const location = useLocation();
  const { success, error: showError, info } = useNotification();
  const successMessage = location.state?.message;
  useEffect(() => {
    if (successMessage) {
      success(successMessage);
      window.history.replaceState({}, document.title);
    }
  }, [successMessage, success]);


  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = () => {

    const nameRegex = /^[A-Za-z\s]+$/;
    if (!formData.name || !nameRegex.test(formData.name)) {
      showError('Name should contain only letters and spaces (no numbers or special characters)');
      return false;
    }

    if (!formData.name || formData.name.trim().length < 3) {
      showError('Full Name must be at least 3 characters long');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      showError('Please enter a valid email address');
      return false;
    }

    const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;

    if (!passwordRegex.test(formData.password)) {
      showError('Password must be at least 8 characters long and include uppercase, lowercase, number, and special character');
      return false;
    }

    if (formData.password.length < 6) {
      showError('Password must be at least 6 characters long');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      showError('Passwords do not match');
      return false;
    }
    if (activeTab === 'ADMIN') {
      if (!formData.location || formData.location.trim().length < 2) {
        showError('Location is required');
        return false;
      }

      const phoneRegex = /^[0-9]{10}$/;
      if (!phoneRegex.test(formData.phoneNumber)) {
        showError('Phone Number must be 10 digits');
        return false;
      }
    }
    if (!agreedToTerms) {
      showError('Please agree to the Terms and Conditions');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      let result;
      if (activeTab === 'CANDIDATE') {
        result = await registerCandidate({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: 'CANDIDATE'
        });
      } else {
        result = await registerAdmin({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phoneNumber: formData.phoneNumber,
          location: formData.location,
          role: 'ADMIN'
        });
      }

      if (result.success) {
        success(`Welcome to JobPortal! Your ${activeTab === 'CANDIDATE' ? 'candidate' : 'employer'} account has been created successfully.`);
        navigate('/login');
      } else {
        showError(result.message || 'Registration failed. Please try again.');
      }
    } catch (error) {
      showError('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    info(`Switched to ${tab === 'CANDIDATE' ? 'Job Seeker' : 'Employer'} registration`);
  };

  return (
    <div className="container-fluid py-5 bg-light">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="modern-card p-4">
            <div className="text-center mb-4">
              <Link to="/" className="text-decoration-none">
                <h2 className="fw-bold text-primary mb-2">JobPortal</h2>
              </Link>
              <h4 className="fw-bold text-dark">Create Your Account</h4>
              <p className="text-muted">Join thousands of candidates and employers</p>
            </div>

            <div className="mb-4">
              <ul className="nav nav-pills nav-justified bg-light rounded-3 p-2">
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === 'CANDIDATE' ? 'active' : ''} fw-semibold`}
                    onClick={() => handleTabChange('CANDIDATE')}
                  >
                    <i className="fas fa-user-graduate me-2"></i>
                    Job Seeker
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === 'ADMIN' ? 'active' : ''} fw-semibold`}
                    onClick={() => handleTabChange('ADMIN')}
                  >
                    <i className="fas fa-building me-2"></i>
                    Employer
                  </button>
                </li>
              </ul>
            </div>

            <form onSubmit={handleSubmit} className="modern-form">
              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      <i className="fas fa-user me-2 text-primary"></i>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      className="form-control form-control-lg"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      <i className="fas fa-envelope me-2 text-primary"></i>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      className="form-control form-control-lg"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      required
                    />
                  </div>
                </div>
              </div>

              {activeTab === 'ADMIN' && (
                <>
                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          <i className="fas fa-map-marker-alt me-2 text-primary"></i>
                          Location *
                        </label>
                        <input
                          type="text"
                          name="location"
                          className="form-control form-control-lg"
                          value={formData.location}
                          onChange={handleChange}
                          placeholder="Enter company location"
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          <i className="fas fa-phone me-2 text-primary"></i>
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          name="phoneNumber"
                          className="form-control form-control-lg"
                          value={formData.phoneNumber}
                          onChange={handleChange}
                          placeholder="Enter phone number"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      <i className="fas fa-lock me-2 text-primary"></i>
                      Password *
                    </label>
                    <input
                      type="password"
                      name="password"
                      className="form-control form-control-lg"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Create a password"
                      required
                    />
                    <small className="text-muted">Minimum 6 characters</small>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      <i className="fas fa-lock me-2 text-primary"></i>
                      Confirm Password *
                    </label>
                    <input
                      type="password"
                      name="confirmPassword"
                      className="form-control form-control-lg"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm your password"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="agreedToTerms"
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                  />
                  <label className="form-check-label text-muted" htmlFor="agreedToTerms">
                    I agree to the{' '}
                    <Link to="/terms" className="text-primary text-decoration-none">Terms and Conditions</Link>
                    {' '}and{' '}
                    <Link to="/privacy" className="text-primary text-decoration-none">Privacy Policy</Link>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg w-100 py-3 fw-semibold"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Creating Account...
                  </>
                ) : (
                  <>
                    <i className="fas fa-user-plus me-2"></i>
                    Create {activeTab === 'CANDIDATE' ? 'Candidate' : 'Employer'} Account

                  </>
                )}
              </button>
            </form>

            <div className="text-center mt-4">
              <p className="text-muted">
                Already have an account?{' '}
                <Link to="/login" className="text-primary fw-semibold text-decoration-none">
                  Sign in here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;


