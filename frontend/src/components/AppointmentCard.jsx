// Presentational component: receives appointment data & onCancel callback via props, never calls API directly.
const STATUS_COLOR_MAP = {
  booked: {
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    borderColor: '#93c5fd',
  },
  'checked-in': {
    backgroundColor: '#ccfbf1',
    color: '#0f766e',
    borderColor: '#5eead4',
  },
  'in-consultation': {
    backgroundColor: '#ffedd5',
    color: '#c2410c',
    borderColor: '#fdba74',
  },
  completed: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
    borderColor: '#86efac',
  },
  cancelled: {
    backgroundColor: '#f1f5f9',
    color: '#475569',
    borderColor: '#cbd5e1',
  },
};

function formatDateDDMMYYYY(rawDate) {
  if (!rawDate) return '--/--/----';
  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) return String(rawDate);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = d.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <article className="appointment-card">
      <div className="card-header">
        <div>
          <span className="appt-no">{appointmentNo}</span>
          <h3 className="doctor-name">{doctorName}</h3>
        </div>

        <div className="badge-group">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span className="status-pill" style={badgeStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="card-details">
        <div className="detail-item">
          <span className="detail-label">Date</span>
          <span className="detail-value">{formatDateDDMMYYYY(date)}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Time Slot</span>
          <span className="detail-value">{timeSlot}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Visit Type</span>
          <span className="detail-value capitalize">{visitType}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Fee</span>
          <span className="detail-value fee-value">₹{fee}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="card-footer">
          <button
            type="button"
            className="btn-danger"
            onClick={() => onCancel && onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
