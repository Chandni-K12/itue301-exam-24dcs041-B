import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const homePath = role === 'doctor' ? '/doctor' : '/my-appointments';

  function handleLogout() {
    logout();
    navigate('/', { replace: true });
  }

  return (
    <header className="site-header">
      <nav className="nav-shell" aria-label="Main navigation">
        <Link className="brand" to={token ? homePath : '/'}>
          <span className="brand-mark" aria-hidden="true">+</span>
          MediSlot
        </Link>
        {token && (
          <div className="nav-actions">
            {role === 'patient' && (
              <>
                <Link to="/book" aria-current={pathname === '/book' ? 'page' : undefined}>
                  Book Appointment
                </Link>
                <Link
                  to="/my-appointments"
                  aria-current={pathname === '/my-appointments' ? 'page' : undefined}
                >
                  My Appointments
                </Link>
              </>
            )}
            {role === 'doctor' && (
              <Link to="/doctor" aria-current={pathname === '/doctor' ? 'page' : undefined}>
                Doctor Panel
              </Link>
            )}
            <div className="nav-account">
              <span className="account-initial" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
              <span className="account-name">{user.name}</span>
              <button className="button button-secondary" type="button" onClick={handleLogout}>
                Sign out
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
