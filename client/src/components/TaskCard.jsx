import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

const STATUS_LABELS = {
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Done',
};

const PRIORITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

function formatDate(value) {
  if (!value) return 'No due date';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'No due date';
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function isOverdue(task) {
  if (!task.dueDate || task.status === 'done') return false;
  const due = new Date(task.dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return due < today;
}

function TaskCard({ task, onStatusChange, onDelete, compact = false }) {
  const overdue = isOverdue(task);

  return (
    <article className={`task-card priority-${task.priority} ${task.status === 'done' ? 'is-done' : ''} ${compact ? 'compact' : ''}`}>
      <div className="task-card-top">
        <div className="task-badges">
          <span className={`badge badge-status status-${task.status}`}>
            {STATUS_LABELS[task.status] || task.status}
          </span>
          <span className={`badge badge-priority priority-${task.priority}`}>
            {PRIORITY_LABELS[task.priority] || task.priority}
          </span>
          {task.category ? <span className="badge badge-category">{task.category}</span> : null}
          {overdue ? <span className="badge badge-overdue"><Icon name="alert" size={12} /> Overdue</span> : null}
        </div>
      </div>

      <h3 className="task-title">{task.title}</h3>
      {!compact ? (
        <p className="task-desc">
          {task.description ? task.description : <span className="muted">No description provided.</span>}
        </p>
      ) : null}

      <div className="task-meta">
        <span className={`task-due ${overdue ? 'overdue-text' : ''}`}>
          <Icon name="calendar" size={14} />
          <span className="meta-label">Due</span> {formatDate(task.dueDate)}
        </span>
        {!compact ? (
          <span className="task-created muted">
            <Icon name="clock" size={14} />
            Created {formatDate(task.createdAt)}
          </span>
        ) : null}
      </div>

      <div className="task-actions">
        <label className="status-inline">
          <span className="meta-label">Status</span>
          <select
            className="input input-sm"
            value={task.status}
            onChange={(e) => onStatusChange(task, e.target.value)}
            aria-label={`Update status for ${task.title}`}
          >
            <option value="todo">To do</option>
            <option value="in_progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </label>

        <div className="task-actions-right">
          <Link
            to={`/tasks/${task._id}/edit`}
            className="icon-btn"
            title="Edit task"
            aria-label={`Edit ${task.title}`}
          >
            <Icon name="edit" size={16} />
          </Link>
          <button
            type="button"
            className="icon-btn danger"
            onClick={() => onDelete(task)}
            title="Delete task"
            aria-label={`Delete ${task.title}`}
          >
            <Icon name="trash" size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}

export default TaskCard;
