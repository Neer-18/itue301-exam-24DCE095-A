import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AgentPanel() {
  const { role } = useAuth();

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Agent Panel — Parcel Status Updates</h2>
        <p>
          Manage regional dispatch workflows here. Agents can advance booked parcels through
          <strong> booked → in-transit → out-for-delivery → delivered</strong> and toggle hub
          operational availability.
        </p>
        <div className="estimate-box">
          Status Update Queue Placeholder: Select a parcel ID to dispatch or mark delivered via{' '}
          <code>PATCH /api/v1/parcels/:id/status</code>.
        </div>
      </div>
    </div>
  );
}
