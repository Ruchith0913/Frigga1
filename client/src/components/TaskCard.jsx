import { Link } from 'react-router-dom';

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

function TaskCard({ task, onStatusChange, onDelete }) {
  const overdue = isOverdue(task);

  return (
    <article className={`task-card ${task.status === 'done' ? 'is-done' : ''}`}>
      <div className="task-card-top">
        <div className="task-badges">
          <span className={`badge badge-status status-${task.status}`}>
            {STATUS_LABELS[task.status] || task.status}
          </span>
          <span className={`badge badge-priority priority-${task.priority}`}>
            {PRIORITY_LABELS[task.priority] || task.priority} priority
          </span>
          {task.category ? <span className="badge badge-category">{task.category}</span> : null}
          {overdue ? <span className="badge badge-overdue">Overdue</span> : null}
        </div>
      </div>

      <h3 className="task-title">{task.title}</h3>
      <p className="task-desc">
        {task.description ? task.description : <span className="muted">No description provided.</span>}
      </p>

      <div className="task-meta">
        <span className={`task-due ${overdue ? 'overdue-text' : ''}`}>
          <span className="meta-label">Due:</span> {formatDate(task.dueDate)}
        </span>
        <span className="task-created muted">
          Created {formatDate(task.createdAt)}
        </span>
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
          <Link to={`/tasks/${task._id}/edit`} className="btn btn-secondary btn-sm">
            Edit
          </Link>
          <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(task)}>
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}

export default TaskCard;
