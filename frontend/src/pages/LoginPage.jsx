import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';

export default function LoginPage() {
  const { login, role, token } = useAuth();
  const [email, setEmail] = useState('');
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
    <main className="login-layout">
      <section className="surface login-card" aria-labelledby="login-title">
        <span className="brand-mark login-mark" aria-hidden="true">+</span>
        <h1 id="login-title">Sign in to MediSlot</h1>
        <form className="login-actions" onSubmit={handleSubmit}>
          <label className="field">
            Email
            <input required type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label className="field">
            Password
            <input required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          {error && <p className="feedback feedback-error" role="alert">{error}</p>}
          <button className="button button-primary" type="submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  );
}
