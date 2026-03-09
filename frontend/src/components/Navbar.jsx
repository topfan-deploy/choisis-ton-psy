import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">🧠</span>
          Choisis ton Psy
        </Link>
        <div className="navbar-links">
          <Link to="/psychologues">Trouver un psy</Link>
          <Link to="/guide">Comprendre</Link>
          {user ? (
            <>
              {(user.role === 'psychologist' || user.role === 'admin') && (
                <Link to="/tableau-de-bord">Tableau de bord</Link>
              )}
              <Link to="/rendez-vous">Mes RDV</Link>
              <Link to="/messages">Messages</Link>
              <span className="navbar-user">Bonjour, {user.name}</span>
              <button onClick={handleLogout} className="btn btn-outline btn-sm">Déconnexion</button>
            </>
          ) : (
            <>
              <Link to="/connexion">Connexion</Link>
              <Link to="/inscription" className="btn btn-primary btn-sm">S'inscrire</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
