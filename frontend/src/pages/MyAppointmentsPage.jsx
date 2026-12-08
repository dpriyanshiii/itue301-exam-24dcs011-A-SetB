import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  API_BASE_URL,
  STATUS_OPTIONS,
  VISIT_TYPE_OPTIONS,
} from '../api/config';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

const STETHOSCOPE_BANNER_IMG =
  'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1200&q=80';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');
  const [actionMessage, setActionMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchMyAppointments() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          throw new Error('Failed to fetch appointments');
        }

        const json = await res.json();
        if (active) {
          setAppointments(json.data || []);
        }
      } catch {
        if (active) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchMyAppointments();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  // Wired to PATCH /api/v1/appointments/:id/cancel and updates state in-place (no full re-fetch)
  const handleCancel = async (appointmentNo) => {
    setActionMessage('');
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const res = await fetch(
        `${API_BASE_URL}/api/v1/appointments/${target._id}/cancel`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const json = await res.json();
      if (!res.ok) {
        setActionMessage(json.message || 'Could not cancel appointment.');
        return;
      }

      const updated = json.data;
      setAppointments((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      setActionMessage(`Appointment ${appointmentNo} has been cancelled.`);
    } catch {
      setActionMessage('Network error while cancelling appointment.');
    }
  };

  // Client-side combining filters (no new API request)
  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  // Derived summary counts (computed during render)
  const bookedCount = appointments.filter((a) => a.status === 'booked').length;
  const videoCount = appointments.filter((a) => a.visitType === 'video').length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;

  return (
    <section className="page-container">
      <div
        className="page-banner"
        style={{ backgroundImage: `url(${STETHOSCOPE_BANNER_IMG})` }}
      >
        <div className="page-banner-overlay">
          <div>
            <span className="banner-kicker">Patient Visit Tracker</span>
            <h1>My Appointments</h1>
            <p>
              View every scheduled visit, filter by status or consultation mode, and cancel upcoming slots effortlessly.
            </p>
          </div>

          <div className="stats-row">
            <div className="stat-chip">
              <strong>{appointments.length}</strong>
              <span>Total</span>
            </div>
            <div className="stat-chip">
              <strong>{bookedCount}</strong>
              <span>Booked</span>
            </div>
            <div className="stat-chip">
              <strong>{videoCount}</strong>
              <span>Video</span>
            </div>
            <div className="stat-chip">
              <strong>{completedCount}</strong>
              <span>Completed</span>
            </div>
          </div>
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-group">
          <label htmlFor="statusFilter">Filter by Status</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="visitTypeFilter">Filter by Visit Type</label>
          <select
            id="visitTypeFilter"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            {VISIT_TYPE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {(statusFilter !== 'All' || visitTypeFilter !== 'All') && (
          <button
            type="button"
            className="btn-outline"
            onClick={() => {
              setStatusFilter('All');
              setVisitTypeFilter('All');
            }}
          >
            Reset Filters
          </button>
        )}

        <div className="filter-summary">
          Showing <strong>{filteredAppointments.length}</strong> of{' '}
          <strong>{appointments.length}</strong> appointments
        </div>
      </div>

      {actionMessage && <div className="alert alert-info">{actionMessage}</div>}

      {loading && (
        <div className="loading-box" role="status">
          Loading your appointments…
        </div>
      )}

      {!loading && error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="empty-state">
          No appointments match the selected filters.
        </div>
      )}

      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="cards-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id}
              appointmentNo={appt.appointmentNo}
              doctorName={
                appt.doctorId?.name
                  ? `${appt.doctorId.name} (${appt.doctorId.specialization})`
                  : 'Assigned Doctor'
              }
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
