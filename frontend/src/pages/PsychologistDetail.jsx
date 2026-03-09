import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export default function PsychologistDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [psy, setPsy] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [appointmentDate, setAppointmentDate] = useState('');
  const [hasChatAccess, setHasChatAccess] = useState(false);
  const [bookingDone, setBookingDone] = useState(false);
  const [lastAppointmentId, setLastAppointmentId] = useState(null);

  useEffect(() => {
    loadData();
  }, [id]);

  useEffect(() => {
    if (user) {
      checkChatAccess();
    }
  }, [user, id]);

  const loadData = async () => {
    try {
      const psyRes = await api.get(`/psychologists/${id}`);
      setPsy(psyRes.data);
      setReviews(psyRes.data.reviews || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const checkChatAccess = async () => {
    try {
      const res = await api.get(`/messages/check-access/${id}`);
      setHasChatAccess(res.data.has_access);
    } catch {
      setHasChatAccess(false);
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`/reviews/${id}`, { rating, comment });
      setComment('');
      setRating(5);
      loadData();
    } catch (err) {
      alert(err.response?.data?.error || 'Erreur');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAppointment = async (e) => {
    e.preventDefault();
    try {
      const [date, time] = appointmentDate.split('T');
      const res = await api.post('/appointments', {
        psychologist_id: id,
        date,
        time
      });

      if (res.data.appointment_id) {
        setLastAppointmentId(res.data.appointment_id);
      }

      setBookingDone(true);
      setAppointmentDate('');
    } catch (err) {
      alert(err.response?.data?.error || 'Erreur');
    }
  };

  if (loading) return <div className="loading">Chargement...</div>;
  if (!psy) return <div className="error">Psy non trouvé</div>;

  return (
    <div className="psy-detail">
      <div className="psy-detail-header">
        <div className="psy-avatar large" style={{ position: 'relative', overflow: 'visible' }}>
          {psy.photo_url ? (
            <img src={psy.photo_url} alt={psy.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
          ) : (
            psy.name.split(' ').map(n => n[0]).join('').slice(0, 2)
          )}
          {psy.verified === 2 && (
            <span
              style={{
                position: 'absolute', bottom: 2, right: 2,
                background: '#2e7d32', color: '#fff', borderRadius: '50%',
                width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.9rem', border: '2px solid #fff', lineHeight: 1,
              }}
              title="Vérifié"
            >&#10003;</span>
          )}
        </div>
        <div>
          <h1>{psy.name}</h1>
          <p className="psy-specialty">{psy.specialty}</p>
          <p className="psy-location">{psy.city}</p>
          <p className="psy-price">{psy.price?.toLocaleString('fr-FR')} FCFA / séance</p>
          {psy.avg_rating && (
            <p className="psy-rating">
              {'★'.repeat(Math.round(psy.avg_rating))}{'☆'.repeat(5 - Math.round(psy.avg_rating))}
              {' '}({psy.review_count} avis)
            </p>
          )}
        </div>
      </div>

      <div className="psy-detail-body">
        <section className="psy-section">
          <h2>Présentation</h2>
          <p>{psy.description}</p>
        </section>

        <section className="psy-section">
          <h2>Informations</h2>
          <ul className="info-list">
            <li><strong>Adresse :</strong> {psy.address}</li>
            <li><strong>Téléphone :</strong> {psy.phone}</li>
            <li><strong>Email :</strong> {psy.email}</li>
            {psy.languages && <li><strong>Langues :</strong> {psy.languages}</li>}
            {psy.approach && <li><strong>Approche :</strong> {psy.approach}</li>}
          </ul>
        </section>

        {user && (
          <section className="psy-section">
            <h2>Consulter ce psy</h2>

            {/* Step indicator */}
            <div className="booking-steps">
              <div className={`booking-step ${!bookingDone && !hasChatAccess ? 'active' : 'done'}`}>
                <span className="step-num">{bookingDone || hasChatAccess ? '\u2713' : '1'}</span>
                <span>Choisir une date</span>
              </div>
              <div className="step-line"></div>
              <div className={`booking-step ${bookingDone && !hasChatAccess ? 'active' : hasChatAccess ? 'done' : ''}`}>
                <span className="step-num">{hasChatAccess ? '\u2713' : '2'}</span>
                <span>Payer la séance</span>
              </div>
              <div className="step-line"></div>
              <div className={`booking-step ${hasChatAccess ? 'active done' : ''}`}>
                <span className="step-num">{hasChatAccess ? '\u2713' : '3'}</span>
                <span>Discuter</span>
              </div>
            </div>

            {/* Step 1: Book appointment */}
            {!bookingDone && !hasChatAccess && (
              <div className="booking-step-content">
                <p className="step-desc">Choisissez une date et une heure pour votre consultation :</p>
                <form onSubmit={handleAppointment} className="appointment-form">
                  <input
                    type="datetime-local"
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    required
                  />
                  <button type="submit" className="btn btn-primary">
                    Réserver ({psy.price?.toLocaleString('fr-FR')} FCFA)
                  </button>
                </form>
              </div>
            )}

            {/* Step 2: Pay */}
            {bookingDone && !hasChatAccess && (
              <div className="booking-step-content">
                <div className="payment-prompt">
                  <div className="payment-prompt-icon">&#128176;</div>
                  <h3>Rendez-vous réservé !</h3>
                  <p>
                    Pour confirmer votre rendez-vous et accéder à la messagerie avec{' '}
                    <strong>{psy.name}</strong>, veuillez procéder au paiement.
                  </p>
                  <p className="payment-prompt-price">
                    Montant : <strong>{psy.price?.toLocaleString('fr-FR')} FCFA</strong>
                  </p>
                  {lastAppointmentId ? (
                    <Link to={`/paiement/${lastAppointmentId}`} className="btn btn-primary btn-lg">
                      Payer maintenant
                    </Link>
                  ) : (
                    <Link to="/rendez-vous" className="btn btn-primary btn-lg">
                      Voir mes rendez-vous pour payer
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Step 3: Chat unlocked */}
            {hasChatAccess && (
              <div className="booking-step-content">
                <div className="chat-unlocked">
                  <div className="chat-unlocked-icon">&#9989;</div>
                  <h3>Consultation payée</h3>
                  <p>Vous pouvez maintenant discuter directement avec <strong>{psy.name}</strong>.</p>
                  <div className="chat-unlocked-actions">
                    <Link to={`/messages?psy=${id}`} className="btn btn-primary">
                      Ouvrir la conversation
                    </Link>
                    <button
                      className="btn btn-secondary"
                      onClick={() => { setBookingDone(false); }}
                    >
                      Réserver un autre RDV
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {!user && (
          <section className="psy-section">
            <div className="login-prompt">
              <p>Connectez-vous pour prendre rendez-vous et discuter avec ce psy.</p>
              <Link to="/connexion" className="btn btn-primary">Se connecter</Link>
              <Link to="/inscription" className="btn btn-secondary" style={{ marginLeft: '0.5rem' }}>S'inscrire</Link>
            </div>
          </section>
        )}

        <section className="psy-section">
          <h2>Avis ({reviews.length})</h2>
          {user && (
            <form onSubmit={handleReview} className="review-form">
              <div className="rating-input">
                {[1, 2, 3, 4, 5].map(n => (
                  <span
                    key={n}
                    className={`star ${n <= rating ? 'active' : ''}`}
                    onClick={() => setRating(n)}
                  >★</span>
                ))}
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Votre avis..."
                rows={3}
              />
              <button type="submit" className="btn btn-secondary" disabled={submitting}>
                {submitting ? 'Envoi...' : 'Publier un avis'}
              </button>
            </form>
          )}
          <div className="reviews-list">
            {reviews.length === 0 && <p>Aucun avis pour le moment.</p>}
            {reviews.map(review => (
              <div key={review.id} className="review-card">
                <div className="review-header">
                  <strong>{review.user_name}</strong>
                  <span className="review-rating">{'★'.repeat(review.rating)}</span>
                  <span className="review-date">
                    {new Date(review.created_at).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                <p>{review.comment}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
