import { useEffect, useState } from 'react';
import axios from 'axios';
import { Table } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { useLocation } from 'react-router-dom';

const AdminDashboard = () => {
    const { token } = useAuth();
    const [applications, setApplications] = useState([]);
    const [stats, setStats] = useState({ totalJobs: 0, pending: 0, accepted: 0, rejected: 0 });
    const [loading, setLoading] = useState(true);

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
        fetchCompanyJobs();
    }, []);

    const fetchCompanyJobs = async () => {
        try {
            const currentAdmin = await axios.get(`http://localhost:8080/api/admin/me`, {
                headers: { Authorization: `Bearer ${token}` },
            });


            const companyJobDetails = await axios.get(
                `http://localhost:8080/api/admin/getAdminById/${currentAdmin.data.id}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            const jobs = companyJobDetails.data.companyResponseDTO.jobs;
            const allApplications = [];

            for (const job of jobs) {
                const response = await axios.get(
                    `http://localhost:8080/api/jobapplication/getApplicationsByJobId/${job.id}`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );


                for (const app of response.data) {
                    const candidateDetails = await axios.get(`http://localhost:8080/api/candidates/getCandidateById/${app.candidateId}`, {
                        headers: { Authorization: `Bearer ${token}` },
                    });


                    allApplications.push({
                        ...app,
                        jobTitle: job.jobTitle,
                        candidateName: candidateDetails.data.name,
                        candidateEmail: candidateDetails.data.email,
                        skills: candidateDetails.data.skills,
                        resumeUrl: candidateDetails.data.resumeUrl,
                    });
                }
            }

            setApplications(allApplications);

            const pending = allApplications.filter(app => app.status === 'SUBMITTED').length;
            const accepted = allApplications.filter(app => app.status === 'ACCEPTED').length;
            const rejected = allApplications.filter(app => app.status === 'REJECTED').length;
            setStats({ totalJobs: jobs.length, pending, accepted, rejected });
            setLoading(false);
        } catch (error) {
            showError('Error fetching jobs:', error);
            setLoading(false);
        }
    };

    const updateStatus = async (applicationId, newStatus) => {
        try {
            const response = await axios.put(
                `http://localhost:8080/api/jobapplication/updateStatus/${applicationId}?status=${newStatus}`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            if (response.status == 200 && response.data.status === "ACCEPTED") {
                const { jobId } = response.data;
                const res = await axios.put(
                    `http://localhost:8080/api/jobs/updateOpenings/${jobId}`,
                    {},
                    { headers: { Authorization: `Bearer ${token}` } }
                );
            }
            setApplications(prev =>
                prev.map(app => (app.id === applicationId ? { ...app, status: newStatus } : app))
            );
            fetchCompanyJobs();
        } catch (error) {
            showError('Error updating status:', error);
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


    const downloadResume = async (resumeUrl, fileName) => {
        try {
            const response = await fetch(resumeUrl, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) throw new Error("Failed to download file");

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = url;
            link.download = fileName || "resume";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            showError("Error downloading resume:", error);
        }
    };

    if (loading) return <p className="text-center mt-5">Loading dashboard...</p>;

    return (
        <div className="container mt-4">
            <h2 className="mb-4">Admin Dashboard</h2>

            <div className="row mb-4">
                <div className="col-md-3">
                    <div className="card text-center shadow-sm">
                        <div className="card-body">
                            <h5>Total Jobs</h5>
                            <h3>{stats.totalJobs}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center shadow-sm bg-warning text-white">
                        <div className="card-body">
                            <h5>Pending</h5>
                            <h3>{stats.pending}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center shadow-sm bg-success text-white">
                        <div className="card-body">
                            <h5>Accepted</h5>
                            <h3>{stats.accepted}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center shadow-sm bg-danger text-white">
                        <div className="card-body">
                            <h5>Rejected</h5>
                            <h3>{stats.rejected}</h3>
                        </div>
                    </div>
                </div>
            </div>
            <div className="card shadow-sm p-3">
                <h4>Candidate Applications</h4>
                <Table striped bordered hover>
                    <thead>
                        <tr>
                            <th>Job Title</th>
                            <th>Candidate Name</th>
                            <th>Email</th>
                            <th>Skills</th>
                            <th>Resume</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {applications.map(app => (
                            <tr key={app.id}>
                                <td>{app.jobTitle}</td>
                                <td>{app.candidateName}</td>
                                <td>{app.candidateEmail}</td>
                                <td>{app.skills}</td>
                                <td>

                                    <button
                                        className="btn btn-link"
                                        onClick={() => viewResume(app.resumeUrl)}
                                    >
                                        View
                                    </button>
                                    <button
                                        className="btn btn-sm btn-primary ms-2"
                                        onClick={() => downloadResume(app.resumeUrl, `${app.candidateName}_Resume.pdf`)}
                                    >
                                        Download
                                    </button>
                                </td>
                                <td>
                                    <select
                                        value={app.status}
                                        onChange={e => updateStatus(app.id, e.target.value)}
                                        className="form-select"
                                    >
                                        <option value="SUBMITTED">Pending</option>
                                        <option value="ACCEPTED">Accepted</option>
                                        <option value="REJECTED">Rejected</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </div>
        </div>
    );
};

export default AdminDashboard;



