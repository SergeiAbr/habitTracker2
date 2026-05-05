import { NavLink } from 'react-router-dom'

function Header({ theme, onToggleTheme }) {
  return (
    <header className="site-header">
      <div className="brand-mark">ПП</div>
      <div className="header-copy">
        <p className="site-kicker">React-приложение</p>
        <p className="site-title">Трекер привычек по дням</p>
      </div>
      <nav className="site-nav">
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          Привычки
        </NavLink>
        <NavLink
          to="/inspiration"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          API
        </NavLink>
      </nav>
      <button type="button" className="secondary-button theme-button" onClick={onToggleTheme}>
        {theme === 'dark' ? 'Светлая тема' : 'Темная тема'}
      </button>
    </header>
  )
}

export default Header
