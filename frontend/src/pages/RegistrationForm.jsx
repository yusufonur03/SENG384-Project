import { useState } from 'react';
import {
  UserPlus,
  User,
  Mail,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegistrationForm() {
  const [form, setForm]       = useState({ full_name: '', email: '' });
  const [errors, setErrors]   = useState({});
  const [alert, setAlert]     = useState(null);
  const [loading, setLoading] = useState(false);

  /* ── validation ── */
  const validate = () => {
    const e = {};
    if (!form.full_name.trim())          e.full_name = 'Full name is required.';
    if (!form.email.trim())              e.email = 'Email address is required.';
    else if (!EMAIL_REGEX.test(form.email)) e.email = 'Please enter a valid email address.';
    return e;
  };

  const handleChange = ({ target: { name, value } }) => {
    setForm(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
    if (alert) setAlert(null);
  };

  /* ── submit ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    setAlert(null);

    try {
      const res  = await fetch('/api/people', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      });
      const data = await res.json();

      if (res.ok) {
        setAlert({ type: 'success', message: `${form.full_name} has been registered successfully.` });
        setForm({ full_name: '', email: '' });
        setErrors({});
      } else {
        const msg =
          data.error === 'EMAIL_ALREADY_EXISTS'
            ? 'This email address is already registered.'
            : data.error || 'Something went wrong. Please try again.';
        setAlert({ type: 'error', message: msg });
      }
    } catch {
      setAlert({ type: 'error', message: 'Network error — please check your connection.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Page header */}
      <div className="page-header">
        <div className="page-icon-wrap">
          <UserPlus size={22} strokeWidth={2} />
        </div>
        <div>
          <h1 className="page-title">Register New Person</h1>
          <p className="page-subtitle">Add a new contact to the management system</p>
        </div>
      </div>

      {/* Form card */}
      <div className="form-card">
        {alert && (
          <div className={`alert alert-${alert.type}`}>
            {alert.type === 'success'
              ? <CheckCircle2 size={16} strokeWidth={2.5} />
              : <AlertCircle  size={16} strokeWidth={2.5} />}
            {alert.message}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Full Name */}
          <div className="form-group">
            <label className="form-label" htmlFor="full_name">
              Full Name <span className="label-required">*</span>
            </label>
            <div className="input-wrapper">
              <User className="input-icon" size={15} strokeWidth={2.2} />
              <input
                id="full_name"
                name="full_name"
                type="text"
                className={`form-input${errors.full_name ? ' is-error' : ''}`}
                value={form.full_name}
                onChange={handleChange}
                placeholder="e.g. Jane Doe"
                autoComplete="name"
              />
            </div>
            {errors.full_name && (
              <p className="field-error">
                <AlertCircle size={12} strokeWidth={2.5} />
                {errors.full_name}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="form-group" style={{ marginBottom: '1.75rem' }}>
            <label className="form-label" htmlFor="email">
              Email Address <span className="label-required">*</span>
            </label>
            <div className="input-wrapper">
              <Mail className="input-icon" size={15} strokeWidth={2.2} />
              <input
                id="email"
                name="email"
                type="text"
                className={`form-input${errors.email ? ' is-error' : ''}`}
                value={form.email}
                onChange={handleChange}
                placeholder="e.g. jane@example.com"
                autoComplete="email"
              />
            </div>
            {errors.email && (
              <p className="field-error">
                <AlertCircle size={12} strokeWidth={2.5} />
                {errors.email}
              </p>
            )}
          </div>

          {/* Submit */}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading
              ? <><Loader2 size={16} className="spin" /> Registering…</>
              : <><UserPlus size={16} strokeWidth={2.2} /> Register Person</>}
          </button>
        </form>
      </div>
    </>
  );
}
