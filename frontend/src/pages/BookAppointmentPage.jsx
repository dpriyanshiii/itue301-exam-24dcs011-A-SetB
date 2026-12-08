import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ALLOWED_TIME_SLOTS, API_BASE_URL } from '../api/config';
import { useAuth } from '../context/AuthContext';

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [timeSlot, setTimeSlot] = useState(ALLOWED_TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedInfo, setBookedInfo] = useState(null);

  useEffect(() => {
    let active = true;
    async function fetchDoctors() {
      setLoadingDoctors(true);
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/doctors`);
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.message || 'Could not load doctors');
        }
        if (active) {
          const list = json.data || [];
          setDoctors(list);
          const firstAvailable = list.find((doc) => doc.isAvailable) || list[0];
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          }
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load doctor list');
        }
      } finally {
        if (active) setLoadingDoctors(false);
      }
    }
    fetchDoctors();
    return () => {
      active = false;
    };
  }, []);

  // Derive payable fee during render (NOT stored in state)
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedInfo(null);
    setSubmitting(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot,
          visitType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'Unable to book appointment');
      }

      setBookedInfo(json.data);
    } catch (err) {
      setError(err.message || 'Failed to book appointment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Book an Appointment</h1>
        <p>Select a specialist, date, time slot, and visit mode. Video visits get a 20% discount.</p>
      </div>

      <div className="form-card">
        {loadingDoctors ? (
          <div className="loading-box">Loading available doctors…</div>
        ) : (
          <form onSubmit={handleSubmit} className="form-stack">
            {error && <div className="alert alert-error">{error}</div>}
            {bookedInfo && (
              <div className="alert alert-success">
                <strong>Appointment Confirmed!</strong> Reference No:{' '}
                <code>{bookedInfo.appointmentNo}</code> (Payable fee: ₹{bookedInfo.fee})
              </div>
            )}

            <div className="form-group">
              <label htmlFor="doctor">Doctor</label>
              <select
                id="doctor"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
              >
                <option value="">-- Select a doctor --</option>
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                    {!doc.isAvailable ? ' [Unavailable]' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="date">Date</label>
                <input
                  id="date"
                  type="date"
                  min={getTodayDateString()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="timeSlot">Time Slot</label>
                <select
                  id="timeSlot"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  required
                >
                  {ALLOWED_TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="visitType">Visit Type</label>
              <select
                id="visitType"
                value={visitType}
                onChange={(e) => setVisitType(e.target.value)}
              >
                <option value="in-person">In-Person Consultation (100% fee)</option>
                <option value="video">Video Consultation (20% off)</option>
              </select>
            </div>

            <div className="fee-banner">
              <span>
                Payable fee:{' '}
                <strong>{payableFee !== null ? `₹${payableFee}` : '₹—'}</strong>
              </span>
              {visitType === 'video' && selectedDoctor && (
                <span className="fee-note">
                  20% video discount applied (Standard ₹{selectedDoctor.consultationFee})
                </span>
              )}
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={submitting || !doctorId}
            >
              {submitting ? 'Booking appointment…' : 'Confirm Booking'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
