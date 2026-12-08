import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { API_BASE_URL } from '../api/config';
import { useAuth } from '../context/AuthContext';

const DOCTOR_HERO_IMG =
  'https://images.unsplash.com/photo-1640876777002-badf6aee5bcc?auto=format&fit=crop&w=1200&q=80';

const VISIT_STAGES = [
  {
    step: 1,
    key: 'booked',
    label: 'Booked',
    description: 'Patient has confirmed a clinic slot.',
  },
  {
    step: 2,
    key: 'checked-in',
    label: 'Checked-In',
    description: 'Patient has arrived at the MediSlot reception desk.',
  },
  {
    step: 3,
    key: 'in-consultation',
    label: 'In-Consultation',
    description: 'Doctor is actively consulting with the patient.',
  },
  {
    step: 4,
    key: 'completed',
    label: 'Completed',
    description: 'Consultation finished and summary recorded.',
  },
];

export default function DoctorPanel() {
  const { user, token, role } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [statusFeedback, setStatusFeedback] = useState('');

  useEffect(() => {
    if (role !== 'doctor') return;
    fetch(`${API_BASE_URL}/api/v1/doctors`)
      .then((res) => res.json())
      .then((json) => setDoctors(json.data || []))
      .catch(() => {});
  }, [role]);

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  const handleToggleAvailability = async (doctorId) => {
    setStatusFeedback('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/doctors/${doctorId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const json = await res.json();
      if (!res.ok) {
        setStatusFeedback(json.message || 'Unable to update availability');
        return;
      }
      setDoctors((prev) =>
        prev.map((doc) => (doc._id === doctorId ? json.data : doc))
      );
      setStatusFeedback(
        `${json.data.name} is now ${json.data.isAvailable ? 'Available' : 'Unavailable'} (doctor list cache invalidated).`
      );
    } catch {
      setStatusFeedback('Network error updating availability.');
    }
  };

  return (
    <section className="page-container">
      <div
        className="page-banner doctor-banner"
        style={{ backgroundImage: `url(${DOCTOR_HERO_IMG})` }}
      >
        <div className="page-banner-overlay">
          <div>
            <span className="banner-kicker">Clinician Workspace · Lazy-Loaded Module</span>
            <h1>Doctor Panel</h1>
            <p>
              Welcome, <strong>{user?.name || 'Doctor'}</strong>. Manage clinic availability and move patients forward through each visit stage.
            </p>
          </div>
        </div>
      </div>

      {statusFeedback && <div className="alert alert-info">{statusFeedback}</div>}

      <div className="doctor-grid">
        <div className="form-card">
          <h2>Patient Visit Status Updates</h2>
          <p className="muted">
            Appointments move strictly forward along the clinic workflow via{' '}
            <code>PATCH /api/v1/appointments/:id/status</code>. Backward or skipped transitions are rejected with HTTP 400.
          </p>

          <div className="workflow-steps">
            {VISIT_STAGES.map((stage) => (
              <div key={stage.key} className="workflow-card">
                <span className="workflow-step-badge">Stage {stage.step}</span>
                <strong>{stage.label}</strong>
                <p>{stage.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="form-card">
          <h2>Clinic Doctor Availability</h2>
          <p className="muted">
            Toggling availability calls <code>PATCH /api/v1/doctors/:id</code> and invalidates the backend <code>node-cache</code> entry immediately.
          </p>

          <ul className="doctor-list">
            {doctors.map((doc) => (
              <li key={doc._id} className="doctor-list-item">
                <div>
                  <strong>{doc.name}</strong>
                  <div className="muted">
                    {doc.specialization} · ₹{doc.consultationFee}
                  </div>
                </div>
                <button
                  type="button"
                  className={doc.isAvailable ? 'btn-success-sm' : 'btn-outline'}
                  onClick={() => handleToggleAvailability(doc._id)}
                >
                  {doc.isAvailable ? 'Available' : 'Unavailable'}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
