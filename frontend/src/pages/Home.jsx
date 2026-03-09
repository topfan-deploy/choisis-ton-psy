import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <h1>Trouvez le psychologue qui vous correspond</h1>
          <p>
            La 1ère plateforme de santé mentale en Afrique francophone.
            Parcourez les profils de psychologues qualifiés, lisez les avis
            et prenez rendez-vous en quelques clics.
          </p>
          <div className="hero-actions">
            <Link to="/psychologues" className="btn btn-primary btn-lg">
              Trouver un psychologue
            </Link>
            <Link to="/guide" className="btn btn-secondary btn-lg">
              Comprendre les spécialités
            </Link>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="feature">
          <div className="feature-icon">🔍</div>
          <h3>Recherchez</h3>
          <p>Filtrez par ville, spécialité, prix et approche thérapeutique</p>
        </div>
        <div className="feature">
          <div className="feature-icon">⭐</div>
          <h3>Comparez</h3>
          <p>Consultez les profils détaillés et les avis des patients</p>
        </div>
        <div className="feature">
          <div className="feature-icon">📅</div>
          <h3>Réservez</h3>
          <p>Prenez rendez-vous directement en ligne en quelques clics</p>
        </div>
      </section>

      <section className="cta">
        <h2>Prêt(e) à faire le premier pas ?</h2>
        <p>La santé mentale est importante, partout en Afrique. Trouvez l'accompagnement qui vous convient.</p>
        <Link to="/psychologues" className="btn btn-primary btn-lg">
          Commencer maintenant
        </Link>
      </section>
    </div>
  );
}
