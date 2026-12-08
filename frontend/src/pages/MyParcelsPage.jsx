import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMyParcels = async () => {
      setLoading(true);
      setError('');

      try {
        const res = await fetch(`${API_URL}/parcels/my`, {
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
          throw new Error('Request failed');
        }

        const data = await res.json();
        setParcels(data.parcels || []);
      } catch {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchMyParcels();
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/parcels/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Unable to cancel parcel');
      }

      setParcels((prev) =>
        prev.map((p) => (p._id === data.parcel._id ? data.parcel : p))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // Client-side filtering derived at render time without a new API request
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <div className="container">
      <div className="toolbar">
        <h2>My Parcels</h2>
        <div>
          <label htmlFor="statusFilter" style={{ marginRight: '0.5rem', fontWeight: 600 }}>
            Filter by Status:
          </label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <p>Loading your parcels...</p>}
      {error && <div className="alert-error">{error}</div>}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="card">No parcels found for the selected filter.</div>
      )}

      {!loading && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
