import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [loading, setLoading] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const { success, error: showError } = useNotification();

    const successMessage = location.state?.message;
    useEffect(() => {
        if (successMessage) {
            success(successMessage);
            window.history.replaceState({}, document.title);
        }
    }, [successMessage, success]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const result = await login(formData.email, formData.password);
            if (result.success) {
                const token = localStorage.getItem("token");
                const decoded = jwtDecode(token);
                const userRole = decoded.roles[0];

                success(`Welcome back, ${decoded.username || 'User'}!`);

                if (userRole === 'ROLE_CANDIDATE') {
                    const currentCandidate = await axios.get(`http://localhost:8080/api/candidates/me`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    const res = await axios.get(
                        `http://localhost:8080/api/candidates/getCandidateById/${currentCandidate.data.id}`,
                        { headers: { Authorization: `Bearer ${token}` } }
                    );
                    const candidate = res.data;

                    const isProfileComplete =
                        candidate.skills && candidate.experience && candidate.resumeUrl;
                    if (isProfileComplete) {
                        navigate("/jobs");
                    } else {
                        navigate('/candidate/resume');
                    }

                } else if (userRole === 'ROLE_ADMIN') {
                    navigate('/company/jobApplication');
                } else {
                    navigate('/');
                }
            } else {
                showError(result.message || 'Invalid email or password');
            }
        } catch (error) {
            console.error('Login error:', error);
            showError('Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };



    return (
        <div className="container-fluid py-5 bg-light">
            <div className="row justify-content-center align-items-center min-vh-100">
                <div className="col-md-6 col-lg-4">
                    <div className="modern-card p-4">
                        <div className="text-center mb-4">
                            <Link to="/" className="text-decoration-none">
                                <h2 className="fw-bold text-primary mb-2">JobPortal</h2>
                            </Link>
                            <h4 className="fw-bold text-dark">Welcome Back</h4>
                            <p className="text-muted">Sign in to your account</p>
                        </div>

                        <form onSubmit={handleSubmit} className="modern-form">
                            <div className="mb-3">
                                <label htmlFor="email" className="form-label fw-semibold">
                                    <i className="fas fa-envelope me-2 text-primary"></i>
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    className="form-control form-control-lg"
                                    id="email"
                                    name="email"
                                    placeholder="Enter your email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="password" className="form-label fw-semibold">
                                    <i className="fas fa-lock me-2 text-primary"></i>
                                    Password
                                </label>
                                <input
                                    type="password"
                                    className="form-control form-control-lg"
                                    id="password"
                                    name="password"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <div className="form-check">
                                    <input
                                        className="form-check-input"
                                        type="checkbox"
                                        id="rememberMe"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                    />
                                    <label className="form-check-label text-muted" htmlFor="rememberMe">
                                        Remember me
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
                                        Signing in...
                                    </>
                                ) : (
                                    <>
                                        <i className="fas fa-sign-in-alt me-2"></i>
                                        Sign In
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="text-center mt-4">
                            <p className="text-muted">
                                Don't have an account?{' '}
                                <Link to="/register" className="text-primary fw-semibold text-decoration-none">
                                    Sign up here
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>

                <div className="col-md-6 col-lg-6 d-none d-md-block">
                    <div className="text-center">
                        <div className="bg-primary rounded-3 p-5 text-white">
                            <i className="fas fa-briefcase fa-6x mb-4"></i>
                            <h3 className="fw-bold mb-3">Find Your Dream Job</h3>
                            <p className="lead">
                                Connect with top companies and discover opportunities that match your skills and aspirations.
                            </p>
                            <div className="row mt-5">
                                <div className="col-4">
                                    <div className="text-center">
                                        <h4 className="fw-bold">1000+</h4>
                                        <small>Jobs Posted</small>
                                    </div>
                                </div>
                                <div className="col-4">
                                    <div className="text-center">
                                        <h4 className="fw-bold">500+</h4>
                                        <small>Companies</small>
                                    </div>
                                </div>
                                <div className="col-4">
                                    <div className="text-center">
                                        <h4 className="fw-bold">10K+</h4>
                                        <small>Candidates</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;

