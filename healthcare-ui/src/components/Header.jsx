import { Menu } from "lucide-react";

function Header({ title, user, onToggleMenu }) {
  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleMenu}
          aria-label="Toggle Menu"
        >
          <Menu size={20} />
        </button>
        <h1 className="page-title">{title}</h1>
      </div>

      <div className="header-user">
        <span className="user-role-badge">{user.role}</span>
        <span className="user-name">{user.fullName}</span>
      </div>
    </header>
  );
}

export default Header;
