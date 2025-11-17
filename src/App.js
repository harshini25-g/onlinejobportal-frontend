import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import Home from './pages/Home';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import CompanyDashboard from './components/company/CompanyDashboard';
import './App.css';
import Jobs from './components/jobs/Jobs';
import JobApplication from './components/candidate/JobApplication';
import { NotificationProvider } from './context/NotificationContext';
import AdminDashboard from './components/company/AdminDashboard';
import JobDetails from './components/jobs/JobDetails';
import Notification from './components/common/Notification';
import ProtectedRoute from './components/common/ProtectedRoute';


function App() {
  return (
    <Router>
      <NotificationProvider>
        <AuthProvider>

          <div className="App d-flex flex-column min-vh-100">
            <Navbar />
            <Notification />
            <main className="flex-grow-1">
              <div className="container-fluid">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/jobs" element={
                    <Jobs />
                  } />
                  <Route path="/company/dashboard" element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <CompanyDashboard />
                    </ProtectedRoute>
                  } />
                  <Route path="/candidate/resume" element={<ProtectedRoute allowedRoles={['CANDIDATE']}>
                    <JobApplication />
                  </ProtectedRoute>} />
                  <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminDashboard />
                  </ProtectedRoute>} />
                  <Route path="/jobDetails/:id" element={<JobDetails />} />

                  <Route path="*" element={<Navigate to="/" />} />
                </Routes>
              </div>
            </main>
            <Footer />
          </div>
        </AuthProvider>
      </NotificationProvider>
    </Router>
  );

}



export default App;