import Icon from './Icon.jsx';

const ITEMS = [
  { key: 'total', label: 'Total tasks', note: 'All tracked', icon: 'layers', tone: 'neutral' },
  { key: 'todo', label: 'To do', note: 'Not started', icon: 'list', tone: 'todo' },
  { key: 'inProgress', label: 'In progress', note: 'Active work', icon: 'clock', tone: 'progress' },
  { key: 'done', label: 'Done', note: 'Completed', icon: 'check', tone: 'done' },
  { key: 'overdue', label: 'Overdue', note: 'Needs attention', icon: 'alert', tone: 'danger' },
  { key: 'dueSoon', label: 'Due soon', note: 'Next 7 days', icon: 'fire', tone: 'warn' },
];

function StatsBar({ stats }) {
  return (
    <div className="stats-bar" aria-label="Task summary">
      {ITEMS.map((item) => (
        <div key={item.key} className={`stat-card tone-${item.tone}`}>
          <div className="stat-top">
            <span className="stat-icon"><Icon name={item.icon} size={18} /></span>
            <strong className="stat-value">{stats[item.key] ?? 0}</strong>
          </div>
          <span className="stat-label">{item.label}</span>
          <span className="stat-note">{item.note}</span>
        </div>
      ))}
    </div>
  );
}

export default StatsBar;
