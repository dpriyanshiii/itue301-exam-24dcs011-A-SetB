import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../api/config';
import { useAuth } from '../context/AuthContext';

const HERO_WAITING_IMG =
  'https://images.unsplash.com/photo-1781989302296-805b5a8a2f2e?auto=format&fit=crop&w=1200&q=80';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fillDemo = (demoEmail, demoPass) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (mode === 'register') {
        const res = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, phone, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Registration failed');
        }
        setSuccessMsg('Registration successful! Please sign in with your credentials.');
        setMode('login');
        setPassword('');
      } else {
        const res = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Invalid email or password');
        }
        login(data.user, data.token);
        if (data.user.role === 'doctor') {
          navigate('/doctor');
        } else {
          navigate('/my-appointments');
        }
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-split">
      <div
        className="auth-hero"
        style={{ backgroundImage: `url(${HERO_WAITING_IMG})` }}
      >
        <div className="auth-hero-overlay">
          <span className="hero-kicker">MediSlot Multi-Speciality Clinic</span>
          <h1 className="hero-title">
            Calm, conflict-free clinic scheduling.
          </h1>
          <p className="hero-desc">
            Book specialists online without phone queues, choose in-person or
            20%-off video visits, and track every visit stage in real time.
          </p>

          <div className="hero-highlights">
            <div className="hero-pill">
              <strong>Zero Clashes</strong>
              <span>Instant slot locking</span>
            </div>
            <div className="hero-pill">
              <strong>20% Off Video</strong>
              <span>Remote consultations</span>
            </div>
            <div className="hero-pill">
              <strong>Live Status</strong>
              <span>Booked to completed</span>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-card">
        <div className="auth-header">
          <h2>{mode === 'login' ? 'Welcome back' : 'Create patient account'}</h2>
          <p>
            {mode === 'login'
              ? 'Sign in to manage or book your clinic appointments.'
              : 'Register in seconds to start booking appointments.'}
          </p>
        </div>

        <div className="tab-switch">
          <button
            type="button"
            className={mode === 'login' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={mode === 'register' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => {
              setMode('register');
              setError('');
              setSuccessMsg('');
            }}
          >
            Register Patient
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {successMsg && <div className="alert alert-success">{successMsg}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          {mode === 'register' && (
            <>
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Priyanshi Dalwadi"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone (10 digits)</label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876501234"
                  pattern="\d{10}"
                  title="Enter a valid 10-digit phone number"
                  required
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="priyanshi@medislot.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading
              ? 'Please wait…'
              : mode === 'login'
              ? 'Sign In to MediSlot'
              : 'Create Patient Account'}
          </button>
        </form>

        <div className="demo-hints">
          <span className="demo-label">Quick demo login:</span>
          <div className="demo-actions">
            <button
              type="button"
              className="demo-chip"
              onClick={() => fillDemo('priyanshi@medislot.com', 'Patient@123')}
            >
              Patient Demo
            </button>
            <button
              type="button"
              className="demo-chip"
              onClick={() => fillDemo('doctor@medislot.com', 'Doctor@123')}
            >
              Doctor Demo
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
