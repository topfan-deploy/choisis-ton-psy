import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

export default function Appointments() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/connexion');
      return;
    }
    loadAppointments();
  }, [user]);

  const loadAppointments = async () => {
    try {
      const res = await api.get('/appointments/my');
      setAppointments(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const cancelAppointment = async (id) => {
    if (!confirm('Annuler ce rendez-vous ?')) return;
    try {
      await api.patch(`/appointments/${id}/cancel`);
      loadAppointments();
    } catch (err) {
      alert(err.response?.data?.error || 'Erreur');
    }
  };

  const statusLabels = {
    pending: 'En attente de paiement',
    confirmed: 'Confirmé',
    cancelled: 'Annulé'
  };

  const statusClasses = {
    pending: 'status-pending',
    confirmed: 'status-confirmed',
    cancelled: 'status-cancelled'
  };

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className="appointments-page">
      <h1>Mes rendez-vous</h1>
      {appointments.length === 0 ? (
        <p className="empty-state">Aucun rendez-vous pour le moment.</p>
      ) : (
        <div className="appointments-list">
          {appointments.map(apt => (
            <div key={apt.id} className="appointment-card">
              <div className="appointment-info">
                <h3>{apt.psychologist_name}</h3>
                <p className="appointment-date">
                  {new Date(apt.date + 'T00:00:00').toLocaleDateString('fr-FR', {
                    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                  })}
                  {apt.time ? ` à ${apt.time}` : ''}
                </p>
                {apt.price && (
                  <p className="appointment-price">{apt.price?.toLocaleString('fr-FR')} FCFA</p>
                )}
                <span className={`status-badge ${statusClasses[apt.status]}`}>
                  {statusLabels[apt.status]}
                </span>
              </div>
              <div className="appointment-actions">
                {apt.status === 'pending' && apt.payment_status !== 'paid' && (
                  <Link to={`/paiement/${apt.id}`} className="btn btn-primary btn-sm">
                    Payer
                  </Link>
                )}
                {apt.status === 'pending' && (
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => cancelAppointment(apt.id)}
                  >
                    Annuler
                  </button>
                )}
                {apt.payment_status === 'paid' && (
                  <span className="paid-badge">Payé</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
