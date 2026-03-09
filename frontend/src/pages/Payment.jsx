import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export default function Payment() {
  const { appointmentId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('mobile_money');
  const [provider, setProvider] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [success, setSuccess] = useState(false);
  const [transactionId, setTransactionId] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/connexion');
      return;
    }
    loadAppointment();
  }, [user, appointmentId]);

  const loadAppointment = async () => {
    try {
      const res = await api.get('/appointments/my');
      const apt = res.data.find(a => a.id === Number(appointmentId));
      if (!apt) {
        alert('Rendez-vous non trouvé');
        navigate('/rendez-vous');
        return;
      }
      setAppointment(apt);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const mobileProviders = [
    { id: 'orange_money', name: 'Orange Money', color: '#ff6600' },
    { id: 'wave', name: 'Wave', color: '#1dc4e9' },
    { id: 'mtn_momo', name: 'MTN Mobile Money', color: '#ffcc00' },
    { id: 'moov_money', name: 'Moov Money', color: '#0066cc' },
    { id: 'free_money', name: 'Free Money', color: '#cc0000' },
  ];

  const handlePayment = async (e) => {
    e.preventDefault();
    setProcessing(true);

    try {
      // Step 1: Initiate payment
      const payload = {
        appointment_id: Number(appointmentId),
        payment_method: paymentMethod,
      };

      if (paymentMethod === 'mobile_money') {
        payload.payment_provider = provider;
        payload.phone_number = phoneNumber;
      } else {
        payload.payment_provider = 'card';
      }

      const initRes = await api.post('/payments', payload);
      const txnId = initRes.data.transaction_id;

      // Step 2: Confirm payment (simulated - in production this would be a callback)
      await api.patch(`/payments/${txnId}/confirm`);

      setTransactionId(txnId);
      setSuccess(true);
    } catch (err) {
      alert(err.response?.data?.error || 'Erreur lors du paiement');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <div className="loading">Chargement...</div>;
  if (!appointment) return null;

  if (success) {
    return (
      <div className="payment-page">
        <div className="payment-success">
          <div className="success-icon">&#10003;</div>
          <h1>Paiement confirmé !</h1>
          <p>Votre rendez-vous avec <strong>{appointment.psychologist_name}</strong> est confirmé.</p>
          <div className="payment-receipt">
            <div className="receipt-row">
              <span>Transaction</span>
              <span>{transactionId}</span>
            </div>
            <div className="receipt-row">
              <span>Montant payé</span>
              <span><strong>{appointment.price?.toLocaleString('fr-FR')} FCFA</strong></span>
            </div>
            <div className="receipt-row">
              <span>Date du RDV</span>
              <span>{new Date(appointment.date + 'T00:00:00').toLocaleDateString('fr-FR', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
              })} à {appointment.time}</span>
            </div>
          </div>
          <div className="success-actions">
            <button className="btn btn-primary" onClick={() => navigate(`/messages?psy=${appointment.psychologist_id}`)}>
              Discuter avec {appointment.psychologist_name}
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/rendez-vous')}>
              Voir mes rendez-vous
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-page">
      <h1>Paiement</h1>

      <div className="payment-summary">
        <h3>Récapitulatif</h3>
        <div className="summary-details">
          <p><strong>Psychologue :</strong> {appointment.psychologist_name}</p>
          <p><strong>Date :</strong> {new Date(appointment.date + 'T00:00:00').toLocaleDateString('fr-FR', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
          })} à {appointment.time}</p>
          <p className="summary-total">
            <strong>Total :</strong> <span className="total-amount">{appointment.price?.toLocaleString('fr-FR')} FCFA</span>
          </p>
        </div>
      </div>

      <form onSubmit={handlePayment} className="payment-form">
        <h3>Mode de paiement</h3>

        <div className="payment-methods">
          <label className={`payment-method-option ${paymentMethod === 'mobile_money' ? 'selected' : ''}`}>
            <input
              type="radio"
              name="payment_method"
              value="mobile_money"
              checked={paymentMethod === 'mobile_money'}
              onChange={() => setPaymentMethod('mobile_money')}
            />
            <span className="method-icon">&#128241;</span>
            <span>Mobile Money</span>
          </label>
          <label className={`payment-method-option ${paymentMethod === 'card' ? 'selected' : ''}`}>
            <input
              type="radio"
              name="payment_method"
              value="card"
              checked={paymentMethod === 'card'}
              onChange={() => setPaymentMethod('card')}
            />
            <span className="method-icon">&#128179;</span>
            <span>Carte bancaire</span>
          </label>
        </div>

        {paymentMethod === 'mobile_money' && (
          <div className="mobile-money-form">
            <label>Opérateur</label>
            <div className="provider-grid">
              {mobileProviders.map(p => (
                <button
                  key={p.id}
                  type="button"
                  className={`provider-btn ${provider === p.id ? 'selected' : ''}`}
                  style={{ '--provider-color': p.color }}
                  onClick={() => setProvider(p.id)}
                >
                  {p.name}
                </button>
              ))}
            </div>
            <label>Numéro de téléphone</label>
            <input
              type="tel"
              placeholder="+221 77 123 45 67"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              required
              className="payment-input"
            />
            <p className="payment-hint">
              Vous recevrez une demande de confirmation sur votre téléphone.
            </p>
          </div>
        )}

        {paymentMethod === 'card' && (
          <div className="card-form">
            <label>Numéro de carte</label>
            <input
              type="text"
              placeholder="1234 5678 9012 3456"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              maxLength={19}
              required
              className="payment-input"
            />
            <div className="card-row">
              <div>
                <label>Expiration</label>
                <input
                  type="text"
                  placeholder="MM/AA"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  maxLength={5}
                  required
                  className="payment-input"
                />
              </div>
              <div>
                <label>CVC</label>
                <input
                  type="text"
                  placeholder="123"
                  value={cardCvc}
                  onChange={(e) => setCardCvc(e.target.value)}
                  maxLength={4}
                  required
                  className="payment-input"
                />
              </div>
            </div>
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary btn-lg pay-btn"
          disabled={processing || (paymentMethod === 'mobile_money' && !provider)}
        >
          {processing ? 'Traitement en cours...' : `Payer ${appointment.price?.toLocaleString('fr-FR')} FCFA`}
        </button>
      </form>
    </div>
  );
}
