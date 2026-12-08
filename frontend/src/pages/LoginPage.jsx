import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function LoginPage() {
  const { login, role, token } = useAuth();

  function enterDemo(demoRole) {
    login({
      user: { name: demoRole === 'doctor' ? 'Demo Doctor' : 'Demo Patient', role: demoRole },
      token: `demo-${demoRole}`,
    });
  }

  if (token) return <Navigate to={role === 'doctor' ? '/doctor' : '/book'} replace />;

  return (
    <main className="login-layout">
      <section className="surface login-card" aria-labelledby="login-title">
        <span className="brand-mark login-mark" aria-hidden="true">+</span>
        <h1 id="login-title">Sign in to MediSlot</h1>
        <p>Use a demo session to preview clinic booking and the doctor panel.</p>
        <div className="login-actions">
          <button className="button button-primary" type="button" onClick={() => enterDemo('patient')}>
            Continue as patient
          </button>
          <button className="button button-secondary" type="button" onClick={() => enterDemo('doctor')}>
            Continue as doctor
          </button>
        </div>
      </section>
    </main>
  );
}
