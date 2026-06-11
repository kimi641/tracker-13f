import { Link, useLocation } from 'react-router-dom';
import './Layout.css';

export default function Layout({ children }) {
  const location = useLocation();

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="logo">
            <span className="logo-icon">📊</span>
            <span className="logo-text">13F Tracker</span>
          </Link>
          <div className="nav-links">
            <Link to="/" className={`nav-link ${isActive('/') && !isActive('/institution') ? 'active' : ''}`}>
              Institutions
            </Link>
          </div>
        </div>
      </nav>
      <main className="main-content">
        <div className="container">
          {children}
        </div>
      </main>
    </div>
  );
}
