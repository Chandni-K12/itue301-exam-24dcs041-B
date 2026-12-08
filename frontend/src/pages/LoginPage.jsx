import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import PasswordField from '../components/PasswordField.jsx';

export default function LoginPage() {
  const { login, role, token } = useAuth();
  const { state } = useLocation();
  const [email, setEmail] = useState(state?.registeredEmail ?? '');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const session = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      login(session);
    } catch (error) {
      setError(error.status === 401 || error.status === 400
        ? error.message
        : 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (token) return <Navigate to={role === 'doctor' ? '/doctor' : '/book'} replace />;

  return (
    <AuthLayout
      title="Sign in to MediSlot"
      description="Manage your appointments and check the status of your visits."
      alternate={<>New to MediSlot? <Link to="/signup">Create an account</Link></>}
    >
      {state?.registeredEmail && (
        <p className="feedback feedback-success" role="status">Account created. Sign in to book an appointment.</p>
      )}
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="field">
          Email
          <input required type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <PasswordField value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
        {error && <p className="feedback feedback-error" role="alert">{error}</p>}
        <button className="button button-primary auth-submit" type="submit" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthLayout>
  );
}
