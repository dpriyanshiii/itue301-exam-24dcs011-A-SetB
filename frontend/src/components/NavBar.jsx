import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) =>
    location.pathname === path ? 'nav-link active' : 'nav-link';

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'MS';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'}
          className="brand"
        >
          <span className="brand-mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 4v16M4 12h16"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="brand-text">MediSlot</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {!token && (
            <Link to="/" className={isActive('/')}>
              Sign In
            </Link>
          )}
          {token && (
            <>
              <Link to="/book" className={isActive('/book')}>
                Book Appointment
              </Link>
              <Link to="/my-appointments" className={isActive('/my-appointments')}>
                My Appointments
              </Link>
              <Link to="/doctor" className={isActive('/doctor')}>
                Doctor Panel
              </Link>
            </>
          )}
        </nav>

        <div className="nav-user">
          {token && user ? (
            <>
              <div className="user-chip">
                <span className="user-avatar" aria-hidden="true">
                  {initials}
                </span>
                <div className="user-meta">
                  <span className="user-name">{user.name}</span>
                  <span className="role-tag">{role}</span>
                </div>
              </div>
              <button type="button" className="btn-outline" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <span className="nav-subtitle">Multi-Speciality Clinic</span>
          )}
        </div>
      </div>
    </header>
  );
}
