import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState('mobile_money');
  const [withdrawProvider, setWithdrawProvider] = useState('');
  const [withdrawPhone, setWithdrawPhone] = useState('');
  const [processing, setProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [verified, setVerified] = useState(0);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingDiploma, setUploadingDiploma] = useState(false);
  const photoInputRef = useRef(null);
  const diplomaInputRef = useRef(null);

  useEffect(() => {
    if (!user) {
      navigate('/connexion');
      return;
    }
    loadDashboard();
    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    try {
      const res = await api.get('/profile/my');
      setProfilePhoto(res.data.photo_url || null);
      setVerified(res.data.verified || 0);
    } catch (err) {
      console.error('Failed to load profile:', err);
    }
  };

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const base64 = await fileToBase64(file);
      await api.post('/profile/photo', { photo: base64 });
      setProfilePhoto(base64);
    } catch (err) {
      alert(err.response?.data?.error || 'Erreur lors du téléchargement de la photo');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleDiplomaUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingDiploma(true);
    try {
      const base64 = await fileToBase64(file);
      await api.post('/profile/diploma', { diploma: base64 });
      setVerified(1);
    } catch (err) {
      alert(err.response?.data?.error || 'Erreur lors du téléchargement du diplôme');
    } finally {
      setUploadingDiploma(false);
      e.target.value = '';
    }
  };

  const loadDashboard = async () => {
    try {
      const [overviewRes, withdrawalsRes] = await Promise.all([
        api.get('/dashboard/overview'),
        api.get('/dashboard/withdrawals'),
      ]);
      setData(overviewRes.data);
      setWithdrawals(withdrawalsRes.data);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 403) {
        navigate('/');
        return;
      }
    } finally {
      setLoading(false);
    }
  };

  const mobileProviders = [
    { id: 'orange_money', name: 'Orange Money' },
    { id: 'wave', name: 'Wave' },
    { id: 'mtn_momo', name: 'MTN Mobile Money' },
    { id: 'moov_money', name: 'Moov Money' },
    { id: 'free_money', name: 'Free Money' },
  ];

  const handleWithdraw = async (e) => {
    e.preventDefault();
    setProcessing(true);
    try {
      await api.post('/dashboard/withdraw', {
        amount: Number(withdrawAmount),
        payment_method: withdrawMethod,
        payment_provider: withdrawProvider,
        phone_number: withdrawPhone,
      });
      setShowWithdraw(false);
      setWithdrawAmount('');
      setWithdrawProvider('');
      setWithdrawPhone('');
      loadDashboard();
    } catch (err) {
      alert(err.response?.data?.error || 'Erreur');
    } finally {
      setProcessing(false);
    }
  };

  const fmt = (n) => (n || 0).toLocaleString('fr-FR');

  const statusLabels = {
    pending: 'En cours',
    completed: 'Effectué',
    failed: 'Échoué',
  };
  const statusClasses = {
    pending: 'status-pending',
    completed: 'status-confirmed',
    failed: 'status-cancelled',
  };

  if (loading) return <div className="loading">Chargement...</div>;
  if (!data) return <div className="error">Impossible de charger le tableau de bord</div>;

  return (
    <div className="dashboard">
      <h1>Tableau de bord</h1>

      {/* Profile Section */}
      <div className="profile-section">
        <div className="profile-top">
          <div className="profile-avatar">
            {profilePhoto ? (
              <img src={profilePhoto} alt="Photo de profil" />
            ) : (
              user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2) || '?'
            )}
          </div>
          <div>
            <h3 style={{ margin: 0 }}>{user?.name}</h3>
            <input
              type="file"
              accept="image/*"
              ref={photoInputRef}
              onChange={handlePhotoUpload}
              style={{ display: 'none' }}
            />
            <button
              className="btn btn-secondary btn-sm"
              style={{ marginTop: '0.5rem' }}
              onClick={() => photoInputRef.current?.click()}
              disabled={uploadingPhoto}
            >
              {uploadingPhoto ? 'Envoi...' : 'Changer la photo'}
            </button>
          </div>
        </div>

        <div className="profile-verification">
          <h4>Documents de vérification</h4>
          <div className="profile-verification-row">
            <span className={`verification-badge ${verified === 0 ? 'unverified' : verified === 1 ? 'pending' : 'verified'}`}>
              {verified === 0 && 'Non vérifié'}
              {verified === 1 && 'En attente de vérification'}
              {verified === 2 && 'Vérifié'}
            </span>
            <input
              type="file"
              accept="image/*,.pdf"
              ref={diplomaInputRef}
              onChange={handleDiplomaUpload}
              style={{ display: 'none' }}
            />
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => diplomaInputRef.current?.click()}
              disabled={uploadingDiploma}
            >
              {uploadingDiploma ? 'Envoi...' : 'Télécharger mon diplôme'}
            </button>
          </div>
        </div>
      </div>

      {/* Wallet Section */}
      <div className="wallet-card">
        <div className="wallet-header">
          <div>
            <span className="wallet-label">Solde disponible</span>
            <h2 className="wallet-balance">{fmt(data.wallet.available_balance)} FCFA</h2>
          </div>
          <button
            className="btn btn-withdraw"
            onClick={() => setShowWithdraw(!showWithdraw)}
            disabled={data.wallet.available_balance < 1000}
          >
            Retirer
          </button>
        </div>
        <div className="wallet-stats">
          <div className="wallet-stat">
            <span className="wallet-stat-label">Total gagné</span>
            <span className="wallet-stat-value earnings">{fmt(data.wallet.total_earnings)} FCFA</span>
          </div>
          <div className="wallet-stat">
            <span className="wallet-stat-label">Total retiré</span>
            <span className="wallet-stat-value withdrawn">{fmt(data.wallet.total_withdrawn)} FCFA</span>
          </div>
          {data.wallet.pending_withdrawals > 0 && (
            <div className="wallet-stat">
              <span className="wallet-stat-label">Retraits en cours</span>
              <span className="wallet-stat-value pending">{fmt(data.wallet.pending_withdrawals)} FCFA</span>
            </div>
          )}
        </div>
      </div>

      {/* Withdraw Modal */}
      {showWithdraw && (
        <div className="withdraw-card">
          <h3>Demande de retrait</h3>
          <form onSubmit={handleWithdraw}>
            <div className="form-group">
              <label>Montant (FCFA)</label>
              <input
                type="number"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="Ex: 50000"
                min={1000}
                max={data.wallet.available_balance}
                required
              />
              <span className="input-hint">Min: 1 000 FCFA | Max: {fmt(data.wallet.available_balance)} FCFA</span>
            </div>

            <div className="form-group">
              <label>Méthode de retrait</label>
              <div className="withdraw-methods">
                <label className={`method-option ${withdrawMethod === 'mobile_money' ? 'selected' : ''}`}>
                  <input type="radio" value="mobile_money" checked={withdrawMethod === 'mobile_money'} onChange={() => setWithdrawMethod('mobile_money')} />
                  Mobile Money
                </label>
                <label className={`method-option ${withdrawMethod === 'bank' ? 'selected' : ''}`}>
                  <input type="radio" value="bank" checked={withdrawMethod === 'bank'} onChange={() => setWithdrawMethod('bank')} />
                  Virement bancaire
                </label>
              </div>
            </div>

            {withdrawMethod === 'mobile_money' && (
              <>
                <div className="form-group">
                  <label>Opérateur</label>
                  <select value={withdrawProvider} onChange={(e) => setWithdrawProvider(e.target.value)} required>
                    <option value="">Choisir...</option>
                    {mobileProviders.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Numéro de téléphone</label>
                  <input
                    type="tel"
                    value={withdrawPhone}
                    onChange={(e) => setWithdrawPhone(e.target.value)}
                    placeholder="+221 77 123 45 67"
                    required
                  />
                </div>
              </>
            )}

            <div className="withdraw-actions">
              <button type="submit" className="btn btn-primary" disabled={processing}>
                {processing ? 'Traitement...' : `Retirer ${withdrawAmount ? fmt(Number(withdrawAmount)) : '0'} FCFA`}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowWithdraw(false)}>
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card stat-today">
          <div className="stat-icon">&#128197;</div>
          <div className="stat-content">
            <span className="stat-label">Aujourd'hui</span>
            <span className="stat-number">{data.today.patients}</span>
            <span className="stat-desc">patient{data.today.patients > 1 ? 's' : ''} reçu{data.today.patients > 1 ? 's' : ''}</span>
          </div>
          <div className="stat-extra">{fmt(data.today.earnings)} FCFA</div>
        </div>
        <div className="stat-card stat-month">
          <div className="stat-icon">&#128200;</div>
          <div className="stat-content">
            <span className="stat-label">Ce mois</span>
            <span className="stat-number">{data.month.patients}</span>
            <span className="stat-desc">patient{data.month.patients > 1 ? 's' : ''}</span>
          </div>
          <div className="stat-extra">{fmt(data.month.earnings)} FCFA</div>
        </div>
        <div className="stat-card stat-total">
          <div className="stat-icon">&#127942;</div>
          <div className="stat-content">
            <span className="stat-label">Total</span>
            <span className="stat-number">{data.month.appointments}</span>
            <span className="stat-desc">consultation{data.month.appointments > 1 ? 's' : ''}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="dash-tabs">
        <button
          className={`dash-tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Prochains RDV
        </button>
        <button
          className={`dash-tab ${activeTab === 'payments' ? 'active' : ''}`}
          onClick={() => setActiveTab('payments')}
        >
          Paiements reçus
        </button>
        <button
          className={`dash-tab ${activeTab === 'withdrawals' ? 'active' : ''}`}
          onClick={() => setActiveTab('withdrawals')}
        >
          Historique retraits
        </button>
      </div>

      {/* Upcoming Appointments */}
      {activeTab === 'overview' && (
        <div className="dash-section">
          {data.upcoming_appointments.length === 0 ? (
            <p className="empty-state">Aucun rendez-vous à venir</p>
          ) : (
            <div className="dash-list">
              {data.upcoming_appointments.map(apt => (
                <div key={apt.id} className="dash-list-item">
                  <div className="dash-item-avatar">
                    {apt.patient_name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div className="dash-item-info">
                    <strong>{apt.patient_name}</strong>
                    <span className="dash-item-date">
                      {new Date(apt.date + 'T00:00:00').toLocaleDateString('fr-FR', {
                        weekday: 'short', day: 'numeric', month: 'short'
                      })} à {apt.time}
                    </span>
                  </div>
                  <span className={`status-badge ${apt.payment_status === 'paid' ? 'status-confirmed' : 'status-pending'}`}>
                    {apt.payment_status === 'paid' ? 'Payé' : 'Non payé'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Recent Payments */}
      {activeTab === 'payments' && (
        <div className="dash-section">
          {data.recent_payments.length === 0 ? (
            <p className="empty-state">Aucun paiement reçu</p>
          ) : (
            <div className="dash-list">
              {data.recent_payments.map(pay => (
                <div key={pay.id} className="dash-list-item">
                  <div className="dash-item-avatar pay">
                    {pay.patient_name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div className="dash-item-info">
                    <strong>{pay.patient_name}</strong>
                    <span className="dash-item-date">
                      {new Date(pay.date + 'T00:00:00').toLocaleDateString('fr-FR', {
                        day: 'numeric', month: 'short', year: 'numeric'
                      })}
                    </span>
                  </div>
                  <div className="dash-item-amount">
                    <span className="amount-earned">+{fmt(pay.doctor_share)} FCFA</span>
                    <span className="amount-total">(sur {fmt(pay.amount)})</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Withdrawal History */}
      {activeTab === 'withdrawals' && (
        <div className="dash-section">
          {withdrawals.length === 0 ? (
            <p className="empty-state">Aucun retrait effectué</p>
          ) : (
            <div className="dash-list">
              {withdrawals.map(w => (
                <div key={w.id} className="dash-list-item">
                  <div className="dash-item-avatar withdraw">
                    &#8595;
                  </div>
                  <div className="dash-item-info">
                    <strong>{fmt(w.amount)} FCFA</strong>
                    <span className="dash-item-date">
                      {w.payment_provider?.replace('_', ' ')} - {w.phone_number || 'Virement'}
                    </span>
                    <span className="dash-item-date">
                      {new Date(w.created_at).toLocaleDateString('fr-FR', {
                        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <span className={`status-badge ${statusClasses[w.status]}`}>
                    {statusLabels[w.status]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
