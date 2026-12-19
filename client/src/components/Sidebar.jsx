import { NavLink } from 'react-router-dom';
import Icon from './Icon.jsx';

function Sidebar({ theme, onToggleTheme }) {
  const linkClass = ({ isActive }) => `side-link${isActive ? ' active' : ''}`;

  return (
    <aside className="sidebar">
      <NavLink to="/" className="brand" end>
        <span className="brand-mark"><Icon name="layers" size={20} /></span>
        <span className="brand-copy">
          <strong>TaskPilot</strong>
          <small>Workspace</small>
        </span>
      </NavLink>

      <nav className="side-nav" aria-label="Main navigation">
        <p className="side-label">Workspace</p>
        <NavLink to="/" end className={linkClass}>
          <Icon name="grid" />
          <span>Overview</span>
        </NavLink>
        <NavLink to="/board" className={linkClass}>
          <Icon name="board" />
          <span>Board</span>
        </NavLink>
        <NavLink to="/tasks/new" className={linkClass}>
          <Icon name="plus" />
          <span>New task</span>
        </NavLink>
      </nav>

      <div className="sidebar-foot">
        <div className="sidebar-tip">
          <span className="tip-icon"><Icon name="spark" size={16} /></span>
          <div>
            <strong>Stay on track</strong>
            <p>Use the board to move tasks through your workflow.</p>
          </div>
        </div>
        <button type="button" className="theme-toggle" onClick={onToggleTheme}>
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
