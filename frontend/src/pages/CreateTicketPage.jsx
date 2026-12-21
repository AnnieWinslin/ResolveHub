import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../api/api';
import { TICKET_CATEGORIES, TICKET_PRIORITIES, getErrorMessage } from '../utils/constants';

const CreateTicketPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    category: 'IT Support',
    priority: 'Medium',
    description: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.title.trim().length < 3) {
      setError('Please enter a ticket title (at least 3 characters).');
      return;
    }
    if (formData.description.trim().length < 10) {
      setError('Please provide a clear description (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/tickets', {
        title: formData.title.trim(),
        category: formData.category,
        priority: formData.priority,
        description: formData.description.trim(),
      });

      navigate('/dashboard', {
        state: {
          toast: {
            type: 'success',
            message: data.message || 'Support ticket submitted successfully!',
          },
        },
      });
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to create ticket. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout
      title="Create Support Ticket"
      subtitle="Describe your issue clearly so our team can resolve it quickly."
    >
      <div className="mb-3">
        <Link to="/dashboard" className="btn btn-sm btn-light border rounded-3 text-secondary">
          <i className="bi bi-arrow-left me-1" />
          Back to Dashboard
        </Link>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="rh-card p-4">
            <div className="d-flex align-items-center gap-2 mb-4 pb-3 border-bottom">
              <div
                className="rounded-3 d-inline-flex align-items-center justify-content-center"
                style={{ width: 40, height: 40, background: '#eff6ff', color: '#2563eb' }}
              >
                <i className="bi bi-plus-circle-fill fs-5" />
              </div>
              <div>
                <h5 className="fw-bold mb-0">New Service Request</h5>
                <div className="text-muted small">A unique Ticket ID (e.g. RH-1009) will be generated automatically.</div>
              </div>
            </div>

            {error && (
              <div className="alert alert-danger d-flex align-items-center gap-2 py-2 px-3 rounded-3 small mb-3">
                <i className="bi bi-exclamation-circle-fill flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="ticketTitle" className="form-label">
                  Ticket Title <span className="text-danger">*</span>
                </label>
                <input
                  id="ticketTitle"
                  name="title"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Unable to access office Wi-Fi on 2nd floor"
                  value={formData.title}
                  onChange={handleChange}
                  maxLength={120}
                  required
                />
                <div className="form-text text-end">{formData.title.length}/120</div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label htmlFor="ticketCategory" className="form-label">
                    Category <span className="text-danger">*</span>
                  </label>
                  <select
                    id="ticketCategory"
                    name="category"
                    className="form-select"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    {TICKET_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6">
                  <label htmlFor="ticketPriority" className="form-label">
                    Priority Level <span className="text-danger">*</span>
                  </label>
                  <select
                    id="ticketPriority"
                    name="priority"
                    className="form-select"
                    value={formData.priority}
                    onChange={handleChange}
                  >
                    {TICKET_PRIORITIES.map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="ticketDescription" className="form-label">
                  Description <span className="text-danger">*</span>
                </label>
                <textarea
                  id="ticketDescription"
                  name="description"
                  className="form-control"
                  rows="6"
                  placeholder="Include error messages, steps to reproduce, device name, or room number..."
                  value={formData.description}
                  onChange={handleChange}
                  maxLength={2000}
                  required
                />
                <div className="form-text d-flex justify-content-between">
                  <span>Minimum 10 characters required.</span>
                  <span>{formData.description.length}/2000</span>
                </div>
              </div>

              <div className="d-flex flex-wrap justify-content-end gap-2">
                <Link to="/dashboard" className="btn btn-light border rounded-3 px-4">
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="btn btn-primary rounded-3 px-4 d-inline-flex align-items-center gap-2"
                  disabled={submitting}
                >
                  {submitting && <span className="spinner-border spinner-border-sm" />}
                  <i className={`bi ${submitting ? 'd-none' : 'bi-send'}`} />
                  <span>{submitting ? 'Submitting...' : 'Submit Ticket'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Helpful Guide Sidebar */}
        <div className="col-lg-4">
          <div className="rh-card p-4 mb-3">
            <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <i className="bi bi-lightbulb text-primary" />
              <span>Priority Guidelines</span>
            </h6>
            <div className="mb-3">
              <span className="rh-badge rh-priority-high mb-1">High</span>
              <p className="text-muted small mb-0">
                Work completely blocked, network outage, security issue, or urgent deadline.
              </p>
            </div>
            <div className="mb-3">
              <span className="rh-badge rh-priority-medium mb-1">Medium</span>
              <p className="text-muted small mb-0">
                Partial disruption, software access request, or account issue with workaround.
              </p>
            </div>
            <div>
              <span className="rh-badge rh-priority-low mb-1">Low</span>
              <p className="text-muted small mb-0">
                General inquiries, minor facilities fix, or non-urgent configuration updates.
              </p>
            </div>
          </div>

          <div className="rh-card p-4" style={{ background: '#f8fbff' }}>
            <h6 className="fw-bold mb-2 d-flex align-items-center gap-2">
              <i className="bi bi-shield-check text-primary" />
              <span>Tips for Faster Resolution</span>
            </h6>
            <ul className="text-muted small ps-3 mb-0">
              <li className="mb-1">Keep the title short and specific.</li>
              <li className="mb-1">Include exact error messages if shown.</li>
              <li className="mb-1">Mention your location, device, or app name.</li>
              <li>Track updates directly from your dashboard.</li>
            </ul>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CreateTicketPage;
