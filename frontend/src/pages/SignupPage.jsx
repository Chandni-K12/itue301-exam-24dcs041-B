import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import PasswordField from '../components/PasswordField.jsx';

export default function SignupPage() {
  const { token, role } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function register(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const user = await apiRequest('/auth/register', {
        method: 'POST',
        body: { name, email, phone: phone || undefined, password },
      });
      navigate('/', { replace: true, state: { registeredEmail: user.email } });
    } catch (error) {
      setError(error.status === 400 || error.status === 409
        ? error.message
        : 'Unable to create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (token) return <Navigate to={role === 'doctor' ? '/doctor' : '/book'} replace />;

  return (
    <AuthLayout
      title="Create a patient account"
      description="Book clinic appointments and keep track of your visits."
      alternate={<>Already registered? <Link to="/">Sign in</Link></>}
    >
      <form className="auth-form" onSubmit={register}>
        <label className="field">
          Full name
          <input required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="field">
          Email
          <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label className="field">
          <span>Phone <span className="optional">Optional, 10 digits</span></span>
          <input
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            pattern="[0-9]{10}"
            maxLength={10}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </label>
        <PasswordField value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" />
        {error && <p className="feedback feedback-error" role="alert">{error}</p>}
        <button className="button button-primary auth-submit" type="submit" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  );
}
