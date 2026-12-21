import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/constants';

const LoginPage = () => {
  const { login, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Redirect already authenticated users to their role dashboard
  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/dashboard' : '/dashboard'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login(email.trim(), password);
      navigate(loggedInUser.role === 'admin' ? '/admin/dashboard' : '/dashboard', {
        replace: true,
      });
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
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
                Streamline IT &amp; workplace support in one place.
              </h2>
              <p className="opacity-75 small mb-4">
                Submit support requests, track resolution progress live, and empower administrators
                with a fast, organized ticket dashboard.
              </p>

              <div className="mt-4">
                <div className="rh-feature-item">
                  <span className="rh-feature-icon">
                    <i className="bi bi-ticket-detailed" />
                  </span>
                  <div>
                    <div className="fw-semibold small">Instant Ticket Tracking</div>
                    <div className="small opacity-75">Auto-generated IDs &amp; real-time status</div>
                  </div>
                </div>
                <div className="rh-feature-item">
                  <span className="rh-feature-icon">
                    <i className="bi bi-shield-lock" />
                  </span>
                  <div>
                    <div className="fw-semibold small">Role-Based Access Control</div>
                    <div className="small opacity-75">Separate Employee &amp; Admin portals</div>
                  </div>
                </div>
                <div className="rh-feature-item mb-0">
                  <span className="rh-feature-icon">
                    <i className="bi bi-lightning-charge" />
                  </span>
                  <div>
                    <div className="fw-semibold small">Fast Resolution Workflow</div>
                    <div className="small opacity-75">Priority controls &amp; resolution notes</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="small opacity-75 position-relative" style={{ zIndex: 1 }}>
              &copy; {new Date().getFullYear()} ResolveHub &bull; React + Node.js + MySQL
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
              Welcome back
            </h3>
            <p className="text-muted small mb-4">
              Sign in with your ResolveHub account to access your dashboard.
            </p>

            {error && (
              <div className="alert alert-danger d-flex align-items-center gap-2 py-2 px-3 rounded-3 small">
                <i className="bi bi-exclamation-circle-fill flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="loginEmail" className="form-label">
                  Email Address
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-white border-end-0 text-muted">
                    <i className="bi bi-envelope" />
                  </span>
                  <input
                    id="loginEmail"
                    type="email"
                    className="form-control border-start-0 ps-0"
                    placeholder="you@resolvehub.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="loginPassword" className="form-label">
                  Password
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-white border-end-0 text-muted">
                    <i className="bi bi-lock" />
                  </span>
                  <input
                    id="loginPassword"
                    type={showPassword ? 'text' : 'password'}
                    className="form-control border-start-0 border-end-0 ps-0"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary border-start-0"
                    style={{ borderColor: '#cbd5e1' }}
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 py-2 rounded-3 fw-semibold d-flex align-items-center justify-content-center gap-2"
                disabled={submitting}
              >
                {submitting && <span className="spinner-border spinner-border-sm" />}
                <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
              </button>
            </form>

            {/* Demo Quick-Fill Credentials */}
            <div className="rh-demo-box mt-4">
              <div className="d-flex align-items-center gap-1 fw-semibold small text-primary mb-2">
                <i className="bi bi-info-circle-fill" />
                <span>Quick Demo Accounts (after running seed script)</span>
              </div>
              <div className="d-flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-white bg-white border text-dark rounded-3"
                  onClick={() => fillDemoCredentials('admin@resolvehub.com', 'Admin@123')}
                >
                  <i className="bi bi-shield-check text-primary me-1" />
                  Fill Admin Demo
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-white bg-white border text-dark rounded-3"
                  onClick={() => fillDemoCredentials('rahul@resolvehub.com', 'Employee@123')}
                >
                  <i className="bi bi-person text-info me-1" />
                  Fill Employee Demo
                </button>
              </div>
            </div>

            <p className="text-center text-muted small mt-4 mb-0">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="fw-semibold text-primary">
                Create an Employee account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
