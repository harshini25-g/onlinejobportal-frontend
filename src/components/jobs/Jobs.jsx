import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import { useNotification } from '../../context/NotificationContext';

const Jobs = () => {
    const { user, token } = useAuth();
    const [jobs, setJobs] = useState([]);
    const location = useLocation();
    const [appliedJobs, setAppliedJobs] = useState([]);
    const searchParams = new URLSearchParams(location.search);
    const searchQuery = searchParams.get('search') || '';


    const { success, error: showError, info } = useNotification();
    const successMessage = location.state?.message;
    useEffect(() => {
        if (successMessage) {
            success(successMessage);
            window.history.replaceState({}, document.title);
        }
    }, [successMessage, success]);

    const filteredJobs = searchQuery.trim()
        ? jobs.filter(job =>
            job.jobTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
            job.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
            job.requiredSkills.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : jobs;

    useEffect(() => {
        if (user, token) {
            fetchJobs();
            // fetchAppliedJobs();
        }
    }, [user, token]);

    const fetchJobs = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/jobs/getAllJobs');
            setJobs(response.data);
        } catch (error) {
            showError('Error fetching jobs:', error);
        }
    };


    const fetchAppliedJobs = async () => {
        try {
            const candidateResponse = await axios.get(`http://localhost:8080/api/candidates/me`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const appliedResponse = await axios.get(
                `http://localhost:8080/api/jobapplication/getApplicationsByCandidateId/${candidateResponse.data.id}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            const appliedJobIds = appliedResponse.data.map(app => app.jobId);
            setAppliedJobs(appliedJobIds);
        } catch (error) {
            showError('Error fetching applied jobs:', error);
        }
    };

    const handleApply = async (jobId) => {
        if (!user || !user.userId) {
            showError('Please log in as a candidate to apply.');
            return;
        }

        try {
            const candidateResponse = await axios.get(`http://localhost:8080/api/candidates/me`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const payload = {
                jobId: jobId,
                candidateId: candidateResponse.data.id,
            };

            await axios.post('http://localhost:8080/api/jobapplication/applyForJob', payload, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            success('Application submitted successfully!');
            setAppliedJobs((prev) => [...prev, jobId]);
        } catch (error) {
            showError('Failed to apply for job.');
        }
    };

    return (
        <div className="container mt-4">
            {filteredJobs.length === 0 ? (
                <p>No jobs available at the moment</p>
            ) : (
                <div className="row">
                    {filteredJobs.map(job => (
                        <div key={job.id} className="col-md-4 mb-4">
                            <div className="card h-100 shadow-sm">
                                <div className="card-body">
                                    <h5 className="card-title">{job.jobTitle}</h5>
                                    <h6 className="card-subtitle mb-2 text-muted">
                                        {job.companyResponseDTO?.name} • {job.location}
                                    </h6>
                                    <p className="card-text">{job.description}</p>

                                    <div className="mb-2">
                                        <small className="text-muted">
                                            <strong>Type:</strong> {job.jobType} |
                                            <strong> Salary:</strong> ₹{job.salary.toLocaleString()}
                                        </small>
                                    </div>

                                    <div className="mb-3">
                                        <strong>Required Skills:</strong>
                                        <br />
                                        <small>{job.requiredSkills}</small>
                                    </div>

                                    <div className="d-flex justify-content-between align-items-center">
                                        <small className="text-muted">
                                            Posted: {new Date(job.postedDate).toLocaleDateString()}
                                        </small>

                                        {appliedJobs.includes(job.id) ? (
                                            <span className="badge bg-success">Applied</span>
                                        ) : (
                                            <Link to={`/jobDetails/${job.id}`} className="btn btn-outline-primary btn-sm">
                                                View Details
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Jobs;
