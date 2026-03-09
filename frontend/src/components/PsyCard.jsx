import { Link } from 'react-router-dom';

export default function PsyCard({ psy }) {
  return (
    <div className="psy-card">
      <div className="psy-card-header">
        <div className="psy-avatar">
          {psy.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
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
