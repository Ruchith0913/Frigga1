import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteTask, getTaskStats, getTasks, patchTask } from '../api/tasks.js';
import StatsBar from '../components/StatsBar.jsx';
import TaskFilters from '../components/TaskFilters.jsx';
import TaskCard from '../components/TaskCard.jsx';

const DEFAULT_FILTERS = {
  search: '',
  status: '',
  priority: '',
  sort: 'newest',
};

const EMPTY_STATS = { total: 0, todo: 0, inProgress: 0, done: 0, overdue: 0, dueSoon: 0 };

function TaskListPage() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const [taskData, statsData] = await Promise.all([getTasks(activeFilters), getTaskStats()]);
      setTasks(taskData);
      setStats(statsData);
    } catch (err) {
      setError(err.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(filters);
  }, [filters, load]);

  const handleStatusChange = async (task, nextStatus) => {
    if (nextStatus === task.status) return;
    setNotice('');
    setError('');
    try {
      const updated = await patchTask(task._id, { status: nextStatus });
      setTasks((prev) => prev.map((t) => (t._id === task._id ? updated : t)));
      // Refresh stats so counts stay accurate (especially overdue/done transitions).
      const freshStats = await getTaskStats();
      setStats(freshStats);
      setNotice(`"${task.title}" marked as ${nextStatus.replace('_', ' ')}.`);
    } catch (err) {
      setError(err.message || 'Failed to update task status.');
    }
  };

  const handleDelete = async (task) => {
    const ok = window.confirm(`Delete "${task.title}"? This cannot be undone.`);
    if (!ok) return;

    setNotice('');
    setError('');
    try {
      await deleteTask(task._id);
      setTasks((prev) => prev.filter((t) => t._id !== task._id));
      const freshStats = await getTaskStats();
      setStats(freshStats);
      setNotice(`"${task.title}" was deleted.`);
    } catch (err) {
      setError(err.message || 'Failed to delete task.');
    }
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const hasActiveFilters = filters.search || filters.status || filters.priority || filters.sort !== 'newest';

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Your workspace</p>
          <h1 className="page-title">Tasks</h1>
          <p className="page-subtitle">Track what needs to be done, what’s in progress, and what’s finished.</p>
        </div>
        <Link to="/tasks/new" className="btn btn-primary">
          + New task
        </Link>
      </div>

      <StatsBar stats={stats} />

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Task list</h2>
            <p className="panel-subtitle">
              {loading ? 'Loading tasks...' : `${tasks.length} task${tasks.length === 1 ? '' : 's'} shown`}
              {hasActiveFilters ? ' (filtered)' : ''}
            </p>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => load(filters)} disabled={loading}>
            Refresh
          </button>
        </div>

        <TaskFilters filters={filters} onChange={setFilters} onReset={handleReset} />

        {notice ? <div className="alert alert-success" role="status">{notice}</div> : null}
        {error ? (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => load(filters)}>
              Retry
            </button>
          </div>
        ) : null}

        {loading ? (
          <div className="loading-state">
            <div className="spinner" aria-hidden="true" />
            <p>Loading your tasks...</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <h3>{hasActiveFilters ? 'No tasks match these filters' : 'No tasks yet'}</h3>
            <p>
              {hasActiveFilters
                ? 'Try clearing filters or searching for something else.'
                : 'Create your first task to start tracking your work.'}
            </p>
            <div className="empty-actions">
              {hasActiveFilters ? (
                <button type="button" className="btn btn-secondary" onClick={handleReset}>
                  Clear filters
                </button>
              ) : null}
              <Link to="/tasks/new" className="btn btn-primary">
                Create a task
              </Link>
            </div>
          </div>
        ) : (
          <div className="task-grid">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default TaskListPage;
