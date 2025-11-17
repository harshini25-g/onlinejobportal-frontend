import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useState, useRef, useEffect } from 'react';

const Navbar = () => {
  const { user, logout, isAuthenticated, token } = useAuth();
  const navigate = useNavigate();
  const searchRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('recentJobSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };


  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const updatedSearches = [
        searchQuery.trim(),
        ...recentSearches.filter(s => s !== searchQuery.trim())
      ].slice(0, 5);
      setRecentSearches(updatedSearches);
      localStorage.setItem('recentJobSearches', JSON.stringify(updatedSearches));
      navigate(`/jobs?search=${encodeURIComponent(searchQuery)}`);
      setShowSuggestions(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch(e);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setSearchQuery(suggestion);
    navigate(`/jobs?search=${encodeURIComponent(suggestion)}`);
    setShowSuggestions(false);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    setSearchQuery('');
    localStorage.removeItem('recentJobSearches');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">
          <i className="fas fa-briefcase me-2"></i>
          JobPortal
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className="nav-link text-white" to="/jobs">
                <i className="fas fa-search me-1"></i>
                Browse Jobs
              </Link>
            </li>
            {isAuthenticated && user?.role === 'ADMIN' && (
              <>
                <li className="nav-item">
                  <Link className="nav-link text-white" to="/company/dashboard">
                    <i className="fas fa-building me-1"></i>
                    Post Jobs
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white" to="/admin/dashboard">
                    <i className="fas fa-chart-line me-1"></i>
                    Dashboard
                  </Link>
                </li>
              </>
            )}
          </ul>

          <div className="d-flex me-3 position-relative" style={{ maxWidth: '400px', flex: '1' }} ref={searchRef}>
            <form onSubmit={handleSearch} className="d-flex w-100">
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search jobs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={handleKeyPress}
                  onFocus={() => setShowSuggestions(true)}
                  style={{ minWidth: '250px' }}
                />
                <button
                  className="btn btn-primary"
                  type="submit"
                // disabled={!searchQuery.trim()}
                >
                  <i className="fas fa-search"></i>
                </button>
              </div>
            </form>

            {showSuggestions && recentSearches.length > 0 && (
              <div className="position-absolute top-100 start-0 end-0 mt-1 bg-white rounded shadow-lg z-3">
                <div className="p-2 border-bottom d-flex justify-content-between align-items-center">
                  <small className="text-muted">Recent Searches</small>
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    onClick={clearRecentSearches}
                  >
                    Clear
                  </button>
                </div>
                {recentSearches.map((search, index) => (
                  <div
                    key={index}
                    className="suggestion-item p-2 border-bottom hover-bg-light cursor-pointer"
                    onClick={() => handleSuggestionClick(search)}
                  >
                    <i className="fas fa-history text-muted me-2"></i>
                    {search}
                  </div>
                ))}
              </div>
            )}
          </div>

          <ul className="navbar-nav">
            {isAuthenticated ? (
              <li className="nav-item dropdown">
                <a
                  className="nav-link dropdown-toggle text-white d-flex align-items-center"
                  href="#"
                  role="button"
                  data-bs-toggle="dropdown"
                >
                  <div
                    className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-2"
                    style={{ width: '32px', height: '32px' }}
                  >
                    <span className="text-white fw-bold small">
                      {user?.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  {user.name}
                </a>
                <ul className="dropdown-menu dropdown-menu-end">
                  {isAuthenticated && user?.role === 'CANDIDATE' && (
                    <>
                      <li>
                        <Link className="dropdown-item" to="/candidate/resume">
                          <i className="fas fa-user me-2"></i>
                          My Profile
                        </Link>
                      </li>
                      <li><hr className="dropdown-divider" /></li>
                    </>
                  )}
                  <li>
                    <button className="dropdown-item text-danger" onClick={handleLogout}>
                      <i className="fas fa-sign-out-alt me-2"></i>
                      Logout
                    </button>
                  </li>
                </ul>
              </li>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link text-white" to="/login">
                    <i className="fas fa-sign-in-alt me-1"></i>
                    Login
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="btn btn-modern text-white ms-2" to="/register">
                    Get Started
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};


export default Navbar;

