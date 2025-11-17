import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
    const { isAuthenticated, user } = useAuth();

    return (
        <div className="home-page">
            <section className="hero-section bg-secondary text-white py-5">
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-lg-6 ">
                            <h1 className="display-4 fw-bold mb-4">
                                Find Your Dream Job or Perfect Candidate
                            </h1>
                            <p className="lead mb-4">
                                Connect with top companies and talented professionals.
                                Whether you're looking for your next career move or your next hire,
                                we've got you covered.
                            </p>
                            <div className="d-flex gap-3">
                                {!isAuthenticated ? (
                                    <>
                                        <Link to="/register" className="btn btn-light btn-lg">
                                            Get Started
                                        </Link>
                                        <Link to="/jobs" className="btn btn-outline-light btn-lg">
                                            Browse Jobs
                                        </Link>
                                    </>
                                ) : user?.role === 'CANDIDATE' ? (
                                    <Link to="/jobs" className="btn btn-light btn-lg">
                                        Browse Jobs
                                    </Link>
                                ) : (
                                    <Link to="/company/dashboard" className="btn btn-light btn-lg">
                                        Post a Job
                                    </Link>
                                )}
                            </div>
                        </div>
                        <div className="col-lg-6 text-center">
                            <div className="hero-image mt-4 mt-lg-0">
                                <i className="fas fa-briefcase display-1"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="features-section py-5">
                <div className="container">
                    <div className="row text-center mb-5">
                        <div className="col-12">
                            <h2 className="fw-bold">Why Choose JobPortal?</h2>
                            <p className="text-muted">We provide the best platform for job seekers and employers</p>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-md-4 mb-4">
                            <div className="card h-100 border-0 shadow-sm">
                                <div className="card-body text-center">
                                    <i className="fas fa-search text-primary fa-3x mb-3"></i>
                                    <h5>Smart Job Search</h5>
                                    <p className="text-muted">
                                        Find jobs that match your skills and preferences with our advanced search.
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4 mb-4">
                            <div className="card h-100 border-0 shadow-sm">
                                <div className="card-body text-center">
                                    <i className="fas fa-users text-primary fa-3x mb-3"></i>
                                    <h5>Top Companies</h5>
                                    <p className="text-muted">
                                        Connect with leading companies and startups across various industries.
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4 mb-4">
                            <div className="card h-100 border-0 shadow-sm">
                                <div className="card-body text-center">
                                    <i className="fas fa-bolt text-primary fa-3x mb-3"></i>
                                    <h5>Quick Hiring</h5>
                                    <p className="text-muted">
                                        Streamlined application process for faster hiring decisions.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;