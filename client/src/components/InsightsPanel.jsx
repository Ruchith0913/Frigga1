import Icon from './Icon.jsx';
import ProgressRing from './ProgressRing.jsx';

const PRIORITIES = [
  { key: 'high', label: 'High', className: 'high' },
  { key: 'medium', label: 'Medium', className: 'medium' },
  { key: 'low', label: 'Low', className: 'low' },
];

function formatShortDate(value) {
  if (!value) return 'No date';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'No date';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function getDueTime(task) {
  if (!task.dueDate) return null;
  const time = new Date(task.dueDate).getTime();
  return Number.isNaN(time) ? null : time;
}

function InsightsPanel({ stats, tasks }) {
  const completion = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;
  const now = Date.now();
  const week = 7 * 24 * 60 * 60 * 1000;

  const priorityRows = PRIORITIES.map((priority) => {
    const count = tasks.filter((task) => task.priority === priority.key).length;
    const percent = tasks.length ? Math.round((count / tasks.length) * 100) : 0;
    return { ...priority, count, percent };
  });

  const upcoming = tasks
    .filter((task) => {
      const due = getDueTime(task);
      return task.status !== 'done' && due !== null && due >= now && due <= now + week;
    })
    .sort((a, b) => getDueTime(a) - getDueTime(b))
    .slice(0, 4);

  const recent = [...tasks]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 3);

  return (
    <aside className="insights" aria-label="Task insights">
      <section className="insight-card">
        <div className="insight-heading">
          <div>
            <p className="eyebrow">Progress</p>
            <h3>Completion rate</h3>
          </div>
          <span className="insight-icon accent"><Icon name="target" size={18} /></span>
        </div>
        <div className="progress-wrap">
          <ProgressRing value={completion} />
          <div className="progress-copy">
            <strong>{stats.done || 0} of {stats.total || 0}</strong>
            <p>tasks completed in the current view.</p>
          </div>
        </div>
      </section>

      <section className="insight-card">
        <div className="insight-heading">
          <div>
            <p className="eyebrow">Breakdown</p>
            <h3>Priority mix</h3>
          </div>
          <span className="insight-icon amber"><Icon name="flag" size={18} /></span>
        </div>
        <div className="priority-list">
          {priorityRows.map((row) => (
            <div key={row.key} className="priority-row">
              <div className="priority-row-head">
                <span>{row.label}</span>
                <strong>{row.count}</strong>
              </div>
              <div className="priority-bar">
                <span className={`priority-fill fill-${row.className}`} style={{ width: `${row.percent}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="insight-card">
        <div className="insight-heading">
          <div>
            <p className="eyebrow">Next up</p>
            <h3>Due this week</h3>
          </div>
          <span className="insight-icon blue"><Icon name="calendar" size={18} /></span>
        </div>
        {upcoming.length === 0 ? (
          <p className="insight-empty">No deadlines in the next 7 days.</p>
        ) : (
          <ul className="upcoming-list">
            {upcoming.map((task) => (
              <li key={task._id} className="upcoming-item">
                <span className="upcoming-date">{formatShortDate(task.dueDate)}</span>
                <span className="upcoming-title">{task.title}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="insight-card">
        <div className="insight-heading">
          <div>
            <p className="eyebrow">Latest</p>
            <h3>Recently added</h3>
          </div>
          <span className="insight-icon rose"><Icon name="spark" size={18} /></span>
        </div>
        {recent.length === 0 ? (
          <p className="insight-empty">Create a task to see activity here.</p>
        ) : (
          <ul className="activity-list">
            {recent.map((task) => (
              <li key={task._id} className="activity-item">
                <span className="activity-dot" />
                <div>
                  <strong>{task.title}</strong>
                  <small>Added {formatShortDate(task.createdAt)}</small>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  );
}

export default InsightsPanel;
