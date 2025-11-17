import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Card, Button, Badge } from 'react-bootstrap';
import { useNotification } from '../../context/NotificationContext';

const JobDetails = () => {
    const { id } = useParams();
    const { user, token } = useAuth();
    const [job, setJob] = useState(null);
    const navigate = useNavigate();
    const [appliedJobs, setAppliedJobs] = useState([]);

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
        if (user, token) {
            fetchJobDetails();
            fetchAppliedJobs();
        }
    }, [id, user, token]);

    const fetchJobDetails = async () => {
        try {
            const response = await axios.get(`http://localhost:8080/api/jobs/getJobById/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            setJob(response.data);
        } catch (error) {
            showError('Error fetching job details:', error);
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


    const handleApply = async () => {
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
                jobId: id,
                candidateId: candidateResponse.data.id,
            };

            await axios.post('http://localhost:8080/api/jobapplication/applyForJob', payload, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const updatedAppliedJobs = [...appliedJobs, id];
            setAppliedJobs(updatedAppliedJobs);
            success('Application submitted successfully!');
        } catch (error) {
            showError('Failed to apply for job.');
        }
    };

    if (!job) return <p className="text-center mt-5">Loading job details...</p>;

    return (
        <div className="container mt-4">
            <Card className="shadow-lg p-4">
                <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h2>{job.companyResponseDTO?.name}</h2>
                        <Badge bg={job.status === 'OPEN' ? 'success' : 'danger'}>
                            {job.status}
                        </Badge>
                    </div>
                    <p>{job.companyResponseDTO.description}</p>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <p><strong>Posted Date:</strong> {new Date(job.postedDate).toLocaleDateString()}</p>
                        <p><strong>Available Openings:</strong> {job.availableOpenings}</p>
                    </div>
                    <hr />
                    <h5 className="text-muted">{job.jobTitle}</h5>
                    <p>{job.description}</p>
                    <p><strong>Location:</strong> {job.location}</p>
                    <p><strong>Job Type:</strong> {job.jobType}</p>
                    <p><strong>Salary:</strong> ₹{job.salary.toLocaleString()}</p>
                    <p><strong>Required Skills:</strong> {job.requiredSkills}</p>
                    <hr />
                    <div className="d-flex justify-content-between">
                        <Button variant="secondary" onClick={() => navigate('/jobs')}>
                            Back to Jobs
                        </Button>
                        <Button
                            variant={appliedJobs.includes(id) ? 'success' : 'primary'}
                            onClick={handleApply}
                            disabled={appliedJobs.includes(id) || job.status !== 'OPEN' || user.role === 'ADMIN'}
                        >

                            {appliedJobs.includes(id)
                                ? 'Applied'
                                : user.role === 'ADMIN'
                                    ? 'Admins Cannot Apply'
                                    : 'Apply Now'}

                        </Button>
                    </div>
                </Card.Body>
            </Card>
        </div>
    );
};

export default JobDetails;

