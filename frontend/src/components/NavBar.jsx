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

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'} className="brand">
          <span className="brand-dot" />
          MediSlot
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {!token && (
            <Link to="/" className={isActive('/')}>
              Login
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
              <span className="user-pill">
                {user.name} <span className="role-tag">{role}</span>
              </span>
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
