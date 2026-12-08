// Presentational component: receives appointment data & onCancel callback via props, never calls API directly.
const STATUS_COLOR_MAP = {
  booked: {
    backgroundColor: '#e0f2fe',
    color: '#0369a1',
    borderColor: '#7dd3fc',
    accent: '#0284c7',
  },
  'checked-in': {
    backgroundColor: '#ccfbf1',
    color: '#0f766e',
    borderColor: '#5eead4',
    accent: '#0d9488',
  },
  'in-consultation': {
    backgroundColor: '#ffedd5',
    color: '#c2410c',
    borderColor: '#fdba74',
    accent: '#ea580c',
  },
  completed: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
    borderColor: '#86efac',
    accent: '#16a34a',
  },
  cancelled: {
    backgroundColor: '#f1f5f9',
    color: '#475569',
    borderColor: '#cbd5e1',
    accent: '#94a3b8',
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
  const palette = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;
  const badgeStyle = {
    backgroundColor: palette.backgroundColor,
    color: palette.color,
    borderColor: palette.borderColor,
  };

  return (
    <article
      className="appointment-card"
      style={{ borderTopColor: palette.accent }}
    >
      <div className="card-header">
        <div>
          <span className="appt-no">{appointmentNo}</span>
          <h3 className="doctor-name">{doctorName}</h3>
        </div>

        <div className="badge-group">
          {visitType === 'video' && (
            <span className="video-tag">VIDEO</span>
          )}
          <span className="status-pill" style={badgeStyle}>
            <span
              className="status-dot"
              style={{ backgroundColor: palette.accent }}
              aria-hidden="true"
            />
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
          <span className="detail-label">Payable Fee</span>
          <span className="detail-value fee-value">₹{fee}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="card-footer">
          <span className="cancel-hint">Free cancellation before check-in</span>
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
