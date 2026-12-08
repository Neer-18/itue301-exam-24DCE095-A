const STATUS_COLOR_MAP = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#9333ea',
  delivered: '#16a34a',
  cancelled: '#6b7280',
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeColor = STATUS_COLOR_MAP[status] || '#6b7280';

  return (
    <div className="parcel-card">
      <div className="parcel-header">
        <span className="tracking-id">{trackingId}</span>
        <span className="pill-badge" style={{ backgroundColor: badgeColor }}>
          {status}
        </span>
      </div>

      {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}

      <div>
        <strong>Destination:</strong> {destinationCity}
      </div>
      <div>
        <strong>Weight:</strong> {weightKg} kg
      </div>
      <div>
        <strong>Service:</strong> {serviceType}
      </div>
      <div>
        <strong>Charge:</strong> ₹{charge}
      </div>

      {status === 'booked' && (
        <div style={{ marginTop: '0.5rem' }}>
          <button
            type="button"
            className="btn-cancel"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
