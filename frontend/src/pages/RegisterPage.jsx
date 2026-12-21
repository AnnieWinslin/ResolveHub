import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/constants';

const DEPARTMENTS = [
  'Software Engineering',
  'IT Support',
  'Human Resources',
  'Finance',
  'Operations',
  'Sales & Marketing',
  'General',
];

const RegisterPage = () => {
  const { register, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: 'Software Engineering',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/dashboard' : '/dashboard'} replace />;
  }

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        department: formData.department,
        password: formData.password,
      });
      navigate('/dashboard', {
        replace: true,
        state: {
          toast: {
            type: 'success',
            message: 'Welcome to ResolveHub! Your employee account is ready.',
          },
        },
      });
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rh-auth-page">
      <div className="rh-auth-card">
        <div className="row g-0">
          {/* Left Showcase Panel */}
          <div className="col-lg-5 rh-auth-showcase d-none d-lg-flex">
            <div>
              <div className="d-flex align-items-center gap-2 mb-4">
                <div
                  className="rounded-3 d-inline-flex align-items-center justify-content-center"
                  style={{ width: 42, height: 42, background: 'rgba(255,255,255,0.2)' }}
                >
                  <i className="bi bi-headset fs-4 text-white" />
                </div>
                <div>
                  <div className="fw-bold fs-4 lh-1">ResolveHub</div>
                  <div className="small opacity-75">Service Request Management</div>
                </div>
              </div>

              <h2 className="fw-bold mb-3" style={{ letterSpacing: '-0.02em' }}>
                Get faster help for every workplace request.
              </h2>
              <p className="opacity-75 small mb-4">
                Create your employee account in seconds and submit IT, HR, Hardware, or Facilities
                tickets directly to the support team.
              </p>

              <div className="mt-4">
                <div className="rh-feature-item">
                  <span className="rh-feature-icon">
                    <i className="bi bi-send-check" />
                  </span>
                  <div>
                    <div className="fw-semibold small">Simple Ticket Submission</div>
                    <div className="small opacity-75">Pick a category, priority &amp; describe</div>
                  </div>
                </div>
                <div className="rh-feature-item mb-0">
                  <span className="rh-feature-icon">
                    <i className="bi bi-bell" />
                  </span>
                  <div>
                    <div className="fw-semibold small">Transparent Status Updates</div>
                    <div className="small opacity-75">Know when issues move to resolved</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="small opacity-75 position-relative" style={{ zIndex: 1 }}>
              Need an Admin account? Use the seeded administrator login.
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="col-lg-7 p-4 p-sm-5">
            <div className="d-flex align-items-center gap-2 d-lg-none mb-4">
              <span className="rh-brand-icon">
                <i className="bi bi-headset" />
              </span>
              <div>
                <div className="rh-brand-title">ResolveHub</div>
                <div className="rh-brand-subtitle">Service Desk SaaS</div>
              </div>
            </div>

            <h3 className="fw-bold mb-1" style={{ letterSpacing: '-0.02em' }}>
              Create your account
            </h3>
            <p className="text-muted small mb-4">
              Register as an Employee to submit and track support requests.
            </p>

            {error && (
              <div className="alert alert-danger d-flex align-items-center gap-2 py-2 px-3 rounded-3 small">
                <i className="bi bi-exclamation-circle-fill flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="row g-3">
                <div className="col-md-6">
                  <label htmlFor="regName" className="form-label">
                    Full Name
                  </label>
                  <input
                    id="regName"
                    name="name"
                    type="text"
                    className="form-control"
                    placeholder="e.g. Aarav Patel"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label htmlFor="regDepartment" className="form-label">
                    Department
                  </label>
                  <select
                    id="regDepartment"
                    name="department"
                    className="form-select"
                    value={formData.department}
                    onChange={handleChange}
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-12">
                  <label htmlFor="regEmail" className="form-label">
                    Work Email Address
                  </label>
                  <input
                    id="regEmail"
                    name="email"
                    type="email"
                    className="form-control"
                    placeholder="aarav@resolvehub.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label htmlFor="regPassword" className="form-label">
                    Password
                  </label>
                  <input
                    id="regPassword"
                    name="password"
                    type="password"
                    className="form-control"
                    placeholder="Min. 6 characters"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label htmlFor="regConfirmPassword" className="form-label">
                    Confirm Password
                  </label>
                  <input
                    id="regConfirmPassword"
                    name="confirmPassword"
                    type="password"
                    className="form-control"
                    placeholder="Re-enter password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 py-2 rounded-3 fw-semibold mt-4 d-flex align-items-center justify-content-center gap-2"
                disabled={submitting}
              >
                {submitting && <span className="spinner-border spinner-border-sm" />}
                <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
              </button>
            </form>

            <p className="text-center text-muted small mt-4 mb-0">
              Already have an account?{' '}
              <Link to="/login" className="fw-semibold text-primary">
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
