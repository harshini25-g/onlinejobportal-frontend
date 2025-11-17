const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-dark py-4 mt-5">
      <div className="container">
        <div className="row align-items-center">
          <div className="col-md-6 text-center text-md-start mb-3 mb-md-0">
            <div className="d-flex align-items-center justify-content-center justify-content-md-start">
              <i className="fas fa-briefcase text-primary me-2"></i>
              <h5 className="fw-bold mb-0 text-white">JobPortal</h5>
            </div>
          </div>
          <div className="col-md-6 text-center text-md-end">
            <p className="mb-0 text-white">
              &copy; {currentYear} JobPortal. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
