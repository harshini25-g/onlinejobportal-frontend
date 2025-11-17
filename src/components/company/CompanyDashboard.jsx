import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from 'react-router-dom';
import { useNotification } from '../../context/NotificationContext';

const CompanyDashboard = () => {
  const { token } = useAuth();
  const [adminId, setAdminId] = useState(null);
  const [company, setCompany] = useState(null);
  const [showCompanyForm, setShowCompanyForm] = useState(false);
  const [showJobForm, setShowJobForm] = useState(false);
  const [editingJob, setEditingJob] = useState(null);

  const [companyForm, setCompanyForm] = useState({
    name: '',
    description: '',
    location: '',
    website: ''
  });

  const [jobForm, setJobForm] = useState({
    jobTitle: '',
    description: '',
    location: '',
    jobType: '',
    requiredSkills: '',
    salary: '',
    postedDate: new Date().toISOString().split('T')[0],
    availableOpenings: '',
    status: ''
  });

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
    fetchAdminAndCompany();
  }, []);

  const fetchAdminAndCompany = async () => {
    try {
      const currentAdmin = await axios.get(`http://localhost:8080/api/admin/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAdminId(currentAdmin.data.id);

      const response = await axios.get(
        `http://localhost:8080/api/admin/getAdminById/${currentAdmin.data.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.companyResponseDTO) {
        setCompany(response.data.companyResponseDTO);
      } else {
        setCompany(null);
      }
    } catch (error) {
      showError('Error fetching admin/company details');
    }
  };

  const handleCompanyChange = (e) => {
    setCompanyForm({ ...companyForm, [e.target.name]: e.target.value });
  };

  const handleJobChange = (e) => {
    setJobForm({ ...jobForm, [e.target.name]: e.target.value });
  };

  const handleCompanySubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        `http://localhost:8080/api/companies/createCompany/${adminId}`,
        companyForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      success('Company created successfully!');
      setShowCompanyForm(false);
      fetchAdminAndCompany();
    } catch (error) {
      showError('Error creating company');
    }
  };

  const handleJobSubmit = async (e) => {


    const nameRegex = /^[A-Za-z\s]+$/;
    if (!nameRegex.test(jobForm.jobTitle)) {
      showError('Job Title should contain only letters and spaces');
      return;
    }


    const skillsArray = jobForm.requiredSkills.split(',').map(skill => skill.trim());
    if (skillsArray.length === 0 || skillsArray.some(skill => skill === '')) {
      showError('Skills must be separated by commas and cannot be empty');
      return;
    }


    if (jobForm.salary < 10000 || jobForm.salary > 10000000) {
      showError('Salary must be between ₹10,000 and ₹10,000,000');
      return;
    }

    e.preventDefault();
    try {
      if (editingJob) {
        await axios.put(
          `http://localhost:8080/api/jobs/updateJob/${editingJob.id}`,
          jobForm,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        await axios.post(
          `http://localhost:8080/api/jobs/createJob/${company.id}`,
          jobForm,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
      success('Job saved successfully!');
      setShowJobForm(false);
      setEditingJob(null);
      fetchAdminAndCompany();
    } catch (error) {
      showError('Error saving job');
    }
  };

  const openCompanyForm = () => {
    setCompanyForm({ name: '', description: '', location: '', website: '' });
    setShowCompanyForm(true);
    setShowJobForm(false);
  };

  const openJobForm = (job = null) => {
    if (job) {
      setEditingJob(job);
      setJobForm({
        jobTitle: job.jobTitle,
        description: job.description,
        location: job.location,
        jobType: job.jobType,
        requiredSkills: job.requiredSkills,
        salary: job.salary,
        postedDate: job.postedDate,
        availableOpenings: job.availableOpenings,
        status: job.status
      });
    } else {
      setEditingJob(null);
      setJobForm({
        jobTitle: '',
        description: '',
        location: '',
        jobType: '',
        requiredSkills: '',
        salary: '',
        postedDate: new Date().toISOString().split('T')[0],
        availableOpenings: '',
        status: ''
      });
    }
    setShowJobForm(true);
    setShowCompanyForm(false);
  };

  return (
    <div className="container mt-4 w-75">
      <h2>Company Dashboard</h2>

      {!company ? (
        <div>
          <p>No company found. Create one!</p>
          <button className="btn btn-primary" onClick={openCompanyForm}>Create Company</button>
        </div>
      ) : (
        <div className="card p-4 mb-4">
          <h5>{company.name}</h5>
          <p><strong>Description:</strong> {company.description}</p>
          <p><strong>Location:</strong> {company.location}</p>
          <p><strong>Website:</strong> <a href={company.website} target="_blank" rel="noopener noreferrer">
            {company.website}
          </a></p>

          <div className="mt-3">
            <h6>Jobs</h6>
            {company.jobs && company.jobs.length > 0 ? (
              company.jobs.map((job) => (
                <div key={job.id} className="border p-3 mb-2">
                  <p><strong>Title:</strong> {job.jobTitle}</p>
                  <p><strong>Description:</strong> {job.description}</p>
                  <p><strong>Location:</strong> {job.location}</p>
                  <p><strong>Type:</strong> {job.jobType}</p>
                  <p><strong>Skills:</strong> {job.requiredSkills}</p>
                  <p><strong>Salary:</strong> {job.salary}</p>
                  <p><strong>Available Jobs:</strong>{job.availableOpenings}</p>
                  <p><strong>Status:</strong>{job.status}</p>
                  <button className="btn btn-warning btn-sm" onClick={() => openJobForm(job)}>Edit Job</button>
                </div>
              ))
            ) : (
              <p>No jobs added yet.</p>
            )}
            <button className="btn btn-success mt-3" onClick={() => openJobForm()}>Add Job</button>
          </div>
        </div>
      )}

      {showCompanyForm && (
        <div className="card p-4 mb-4">
          <h5>Create Company</h5>
          <form onSubmit={handleCompanySubmit}>
            <input type="text" name="name" className="form-control mb-2" placeholder="Company Name" value={companyForm.name} onChange={handleCompanyChange} required />
            <textarea name="description" className="form-control mb-2" placeholder="Description" value={companyForm.description} onChange={handleCompanyChange} required />
            <input type="text" name="location" className="form-control mb-2" placeholder="Location" value={companyForm.location} onChange={handleCompanyChange} required />
            <input type="url" name="website" className="form-control mb-2" placeholder="Website" value={companyForm.website} onChange={handleCompanyChange} />
            <button type="submit" className="btn btn-primary">Save Company</button>
          </form>
        </div>
      )}

      {showJobForm && (
        <div className="card p-4">
          <h5>{editingJob ? 'Edit Job' : 'Create Job'}</h5>
          <form onSubmit={handleJobSubmit}>
            <input type="text" name="jobTitle" className="form-control mb-2" placeholder="Job Title" value={jobForm.jobTitle} onChange={handleJobChange} required />
            <textarea name="description" className="form-control mb-2" placeholder="Description" value={jobForm.description} onChange={handleJobChange} required />
            <input type="text" name="location" className="form-control mb-2" placeholder="Location" value={jobForm.location} onChange={handleJobChange} required />

            <select
              name="jobType"
              className="form-select mb-2"
              value={jobForm.jobType}
              placeholder="Job Type"
              onChange={handleJobChange}
              required
            >
              <option value="">Select Job Type</option>
              <option value="Fulltime">Full-time</option>
              <option value="Parttime">Part-time</option>
              <option value="Internship">Internship</option>
              <option value="Contract">Contract</option>
            </select>

            <small className="text-muted">Example: Java, Spring Boot, React</small>
            <input
              type="text"
              name="requiredSkills"
              className="form-control mb-2"
              placeholder="Required Skills (comma-separated)"
              value={jobForm.requiredSkills}
              onChange={handleJobChange}
              pattern="^[A-Za-z\s]+(,\s*[A-Za-z\s]+)*$"
              title="Skills must be letters only, separated by commas"
              required
            />

            <small className="text-muted">Enter salary in INR (₹)</small>
            <input
              type="number"
              name="salary"
              className="form-control mb-2"
              placeholder="Salary (₹)"
              value={jobForm.salary}
              onChange={handleJobChange}
              min="10000"
              max="10000000"
              required
            />
            <small className="text-muted">Posted date cannot be in the future</small>
            <input
              type="date"
              name="postedDate"
              className="form-control mb-2"
              value={jobForm.postedDate}
              onChange={handleJobChange}
              max={new Date().toISOString().split('T')[0]}
              required
            />

            <input
              type="number"
              name="availableOpenings"
              className="form-control mb-2"
              placeholder="Available Openings"
              value={jobForm.availableOpenings}
              onChange={handleJobChange}
              min="1"
              required
            />

            <select
              name="status"
              className="form-select mb-2"
              value={jobForm.status}
              onChange={handleJobChange}
            >
              <option value="">Select Status</option>
              <option value="OPEN">Open</option>
              <option value="CLOSED">Closed</option>
            </select>
            <br />
            <button type="submit" className="btn btn-primary">{editingJob ? 'Update Job' : 'Create Job'}</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default CompanyDashboard;