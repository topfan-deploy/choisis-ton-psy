import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-icon">🧠</span>
          Choisis ton Psy
        </Link>
        <button
          className={`hamburger ${menuOpen ? 'active' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/psychologues" onClick={closeMenu}>Trouver un psy</Link>
          <Link to="/guide" onClick={closeMenu}>S'informer</Link>
          {user ? (
            <>
              {(user.role === 'psychologist' || user.role === 'admin') && (
                <Link to="/tableau-de-bord" onClick={closeMenu}>Tableau de bord</Link>
              )}
              <Link to="/rendez-vous" onClick={closeMenu}>Mes RDV</Link>
              <Link to="/messages" onClick={closeMenu}>Messages</Link>
              <span className="navbar-user">Bonjour, {user.name}</span>
              <button onClick={handleLogout} className="btn btn-outline btn-sm">Déconnexion</button>
            </>
          ) : (
            <>
              <Link to="/connexion" onClick={closeMenu}>Connexion</Link>
              <Link to="/inscription" onClick={closeMenu} className="btn btn-primary btn-sm">S'inscrire</Link>
            </>
          )}
        </div>
      </div>
      {menuOpen && <div className="menu-overlay" onClick={closeMenu}></div>}
    </nav>
  );
}
