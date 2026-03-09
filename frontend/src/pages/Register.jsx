import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [role, setRole] = useState('patient');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const specialties = [
    'Psychologie clinique',
    'Psychologie de l\'enfant',
    'Thérapie de couple et familiale',
    'Psychotraumatisme',
    'Psychologie interculturelle',
    'Addictologie',
    'Neuropsychologie',
    'Psychologie du travail',
    'Psychologie de la femme',
    'Psychanalyse',
  ];

  const cities = [
    'Dakar', 'Abidjan', 'Douala', 'Yaoundé', 'Conakry',
    'Kinshasa', 'Ouagadougou', 'Lomé', 'Niamey', 'Bamako',
    'Cotonou', 'Libreville', 'Brazzaville', 'Bangui', 'N\'Djamena',
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const api = (await import('../api')).default;
      const payload = { name, email, password, role };
      if (role === 'psychologist') {
        payload.phone = phone;
        payload.city = city;
        payload.specialty = specialty;
        payload.price = Number(price) || 15000;
        payload.description = description;
      }
      await api.post('/auth/register', payload);
      await login(email, password);
      navigate(role === 'psychologist' ? '/rendez-vous' : '/psychologues');
    } catch (err) {
      setError(err.response?.data?.error || "Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Inscription</h1>

        <div className="role-tabs">
          <button
            className={`role-tab ${role === 'patient' ? 'active' : ''}`}
            onClick={() => setRole('patient')}
            type="button"
          >
            <span className="role-icon">&#128100;</span>
            Patient
          </button>
          <button
            className={`role-tab ${role === 'psychologist' ? 'active' : ''}`}
            onClick={() => setRole('psychologist')}
            type="button"
          >
            <span className="role-icon">&#129657;</span>
            Psychologue
          </button>
        </div>

        <p className="role-desc">
          {role === 'patient'
            ? 'Trouvez un psychologue et prenez rendez-vous en ligne.'
            : 'Créez votre profil professionnel et recevez des patients.'}
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>{role === 'psychologist' ? 'Nom complet (Dr.)' : 'Nom complet'}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={role === 'psychologist' ? 'Dr. Aminata Diallo' : 'Aminata Diallo'}
              required
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre@email.com"
              required
            />
          </div>
          <div className="form-group">
            <label>Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          {role === 'psychologist' && (
            <>
              <div className="form-group">
                <label>Téléphone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+221 77 123 45 67"
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Ville</label>
                  <select value={city} onChange={(e) => setCity(e.target.value)} required>
                    <option value="">Choisir...</option>
                    {cities.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Spécialité</label>
                  <select value={specialty} onChange={(e) => setSpecialty(e.target.value)} required>
                    <option value="">Choisir...</option>
                    {specialties.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Tarif par séance (FCFA)</label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="15000"
                  min={1000}
                />
              </div>
              <div className="form-group">
                <label>Présentation</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Décrivez votre parcours, vos spécialités et votre approche thérapeutique..."
                  rows={3}
                />
              </div>
            </>
          )}

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Inscription...' : "S'inscrire"}
          </button>
        </form>
        <p className="auth-link">
          Déjà un compte ? <Link to="/connexion">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}
