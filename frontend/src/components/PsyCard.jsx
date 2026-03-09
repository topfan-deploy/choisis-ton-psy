import { Link } from 'react-router-dom';

export default function PsyCard({ psy }) {
  return (
    <div className="psy-card">
      <div className="psy-card-header">
        <div className="psy-avatar" style={{ position: 'relative', overflow: 'visible' }}>
          {psy.photo_url ? (
            <img src={psy.photo_url} alt={psy.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
          ) : (
            psy.name.split(' ').map(n => n[0]).join('').slice(0, 2)
          )}
          {psy.verified === 2 && (
            <span
              style={{
                position: 'absolute', bottom: 0, right: 0,
                background: '#2e7d32', color: '#fff', borderRadius: '50%',
                width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.7rem', border: '2px solid #fff', lineHeight: 1,
              }}
              title="Vérifié"
            >&#10003;</span>
          )}
        </div>
        <div className="psy-card-info">
          <h3>{psy.name}</h3>
          <span className="psy-specialty">{psy.specialty}</span>
        </div>
      </div>
      <div className="psy-card-body">
        <p className="psy-description">{psy.description?.slice(0, 120)}...</p>
        <div className="psy-card-details">
          <span className="psy-location">📍 {psy.city}</span>
          <span className="psy-price">{psy.price?.toLocaleString('fr-FR')} FCFA / séance</span>
        </div>
        <div className="psy-card-meta">
          <span className="psy-rating">⭐ {psy.rating} ({psy.review_count} avis)</span>
          <span className="psy-languages">{psy.languages}</span>
        </div>
      </div>
      <Link to={`/psychologue/${psy.id}`} className="btn btn-primary psy-card-btn">
        Voir le profil
      </Link>
    </div>
  );
}
