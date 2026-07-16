import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const AppLayout = ({ children }) => {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const onLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    navigate("/login");
  };

  const onMobileNavClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <div className="app-shell">
      <header className="app-header glass">
        <div className="brand" onClick={() => navigate(isAuthenticated ? "/chat" : "/login")}>
          <span className="brand-dot" />
          <span>AI HeartChat</span>
        </div>
        <button
          className="mobile-menu-toggle"
          aria-label="Open menu"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav className="app-nav">
          {isAuthenticated && <Link to="/characters" onClick={onMobileNavClick}>Characters</Link>}
          {isAuthenticated && <Link to="/chat" onClick={onMobileNavClick}>Chat</Link>}
          {isAuthenticated && <Link to="/dashboard" onClick={onMobileNavClick}>Dashboard</Link>}
          {isAuthenticated && user?.role === "ADMIN" && <Link to="/admin/users" onClick={onMobileNavClick}>Admin</Link>}
          {!isAuthenticated && <Link to="/login" onClick={onMobileNavClick}>Login</Link>}
          {!isAuthenticated && <Link to="/register" onClick={onMobileNavClick}>Register</Link>}
        </nav>
        <div className="header-profile">
          {isAuthenticated ? (
            <>
              <span className="profile-chip">{user?.name || "User"}</span>
              <button className="btn btn-outline" onClick={onLogout}>
                Logout
              </button>
            </>
          ) : (
            <span className="muted-text">{location.pathname.replace("/", "") || "home"}</span>
          )}
        </div>

        <div className={`mobile-menu-panel glass ${mobileMenuOpen ? "open" : ""}`}>
          <div className="mobile-menu-profile">
            {isAuthenticated ? (
              <>
                <span className="profile-chip">{user?.name || "User"}</span>
                <button className="btn btn-outline" onClick={onLogout}>
                  Logout
                </button>
              </>
            ) : (
              <span className="muted-text">{location.pathname.replace("/", "") || "home"}</span>
            )}
          </div>
          <nav className="mobile-menu-nav">
            {isAuthenticated && <Link to="/characters" onClick={onMobileNavClick}>Characters</Link>}
            {isAuthenticated && <Link to="/chat" onClick={onMobileNavClick}>Chat</Link>}
            {isAuthenticated && <Link to="/dashboard" onClick={onMobileNavClick}>Dashboard</Link>}
            {isAuthenticated && user?.role === "ADMIN" && <Link to="/admin/users" onClick={onMobileNavClick}>Admin</Link>}
            {!isAuthenticated && <Link to="/login" onClick={onMobileNavClick}>Login</Link>}
            {!isAuthenticated && <Link to="/register" onClick={onMobileNavClick}>Register</Link>}
          </nav>
        </div>
      </header>

      <main className="app-main">{children}</main>

      <footer className="app-footer glass">
        <p>Built with care for meaningful AI conversations.</p>
        <p>© {new Date().getFullYear()} AI HeartChat</p>
      </footer>
    </div>
  );
};

export default AppLayout;
