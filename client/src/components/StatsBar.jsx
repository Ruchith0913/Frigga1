function StatsBar({ stats }) {
  const items = [
    { label: 'Total', value: stats.total, tone: 'neutral' },
    { label: 'To do', value: stats.todo, tone: 'todo' },
    { label: 'In progress', value: stats.inProgress, tone: 'progress' },
    { label: 'Done', value: stats.done, tone: 'done' },
    { label: 'Overdue', value: stats.overdue, tone: 'danger' },
    { label: 'Due soon', value: stats.dueSoon, tone: 'warn' },
  ];

  return (
    <div className="stats-bar" aria-label="Task summary">
      {items.map((item) => (
        <div key={item.label} className={`stat-card tone-${item.tone}`}>
          <div className="stat-value">{item.value ?? 0}</div>
          <div className="stat-label">{item.label}</div>
        </div>
      ))}
    </div>
  );
}

export default StatsBar;
