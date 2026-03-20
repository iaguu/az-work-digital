import { Link } from "react-router-dom";

function Header() {
  return (
    <header className="header">
      <div className="header-content">
        <Link to="/" className="logo">
          🚀 AZ Work Digital
        </Link>
        <nav>
          <ul className="nav-links">
            <li><Link to="/">📋 Vagas</Link></li>
            <li><Link to="/admin/login">🔐 Admin</Link></li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default Header;
