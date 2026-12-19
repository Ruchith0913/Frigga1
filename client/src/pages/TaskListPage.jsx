import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { deleteTask, getTaskStats, getTasks, patchTask } from '../api/tasks.js';
import Icon from '../components/Icon.jsx';
import StatsBar from '../components/StatsBar.jsx';
import TaskFilters from '../components/TaskFilters.jsx';
import TaskCard from '../components/TaskCard.jsx';
import KanbanBoard from '../components/KanbanBoard.jsx';
import InsightsPanel from '../components/InsightsPanel.jsx';

const DEFAULT_FILTERS = {
  search: '',
  status: '',
  priority: '',
  sort: 'newest',
};

const EMPTY_STATS = { total: 0, todo: 0, inProgress: 0, done: 0, overdue: 0, dueSoon: 0 };

function TaskListPage({ view = 'list' }) {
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
      const freshStats = await getTaskStats();
      setStats(freshStats);
      setNotice(`"${task.title}" moved to ${nextStatus.replace('_', ' ')}.`);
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

  const handleReset = () => setFilters(DEFAULT_FILTERS);
  const hasActiveFilters = filters.search || filters.status || filters.priority || filters.sort !== 'newest';
  const viewClass = (mode) => `view-btn${view === mode ? ' active' : ''}`;

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">Your command center</p>
          <h1>Plan it. Track it. Ship it.</h1>
          <p className="hero-subtitle">
            A clear view of everything in progress, what is due next, and what is already done.
          </p>
          <div className="hero-actions">
            <Link to="/tasks/new" className="btn btn-light">
              <Icon name="plus" size={16} />
              New task
            </Link>
            <NavLink to="/board" className="btn btn-ghost">
              <Icon name="board" size={16} />
              Open board
            </NavLink>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-mini-card">
            <span className="mini-dot" />
            <div>
              <small>Focus</small>
              <strong>{stats.inProgress || 0} active tasks</strong>
            </div>
          </div>
          <div className="hero-mini-card ghost">
            <span className="mini-dot" />
            <div>
              <small>Momentum</small>
              <strong>{stats.done || 0} completed</strong>
            </div>
          </div>
        </div>
      </section>

      <StatsBar stats={stats} />

      <div className="content-layout">
        <section className="panel tasks-panel">
          <div className="panel-header">
            <div className="panel-heading">
              <p className="eyebrow">Workspace</p>
              <h2 className="panel-title">{view === 'board' ? 'Task board' : 'All tasks'}</h2>
              <p className="panel-subtitle">
                {loading ? 'Loading tasks...' : `${tasks.length} task${tasks.length === 1 ? '' : 's'} shown`}
                {hasActiveFilters ? ' (filtered)' : ''}
              </p>
            </div>
            <div className="panel-tools">
              <div className="view-switch" aria-label="View mode">
                <NavLink to="/" end className={viewClass('list')}>
                  <Icon name="list" size={15} />
                  List
                </NavLink>
                <NavLink to="/board" className={viewClass('board')}>
                  <Icon name="board" size={15} />
                  Board
                </NavLink>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => load(filters)} disabled={loading}>
                <Icon name="refresh" size={15} />
                Refresh
              </button>
            </div>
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
              <p>Loading your workspace...</p>
            </div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon"><Icon name="spark" size={22} /></span>
              <h3>{hasActiveFilters ? 'No tasks match these filters' : 'Your workspace is clear'}</h3>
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
          ) : view === 'board' ? (
            <KanbanBoard tasks={tasks} onStatusChange={handleStatusChange} onDelete={handleDelete} />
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

        <InsightsPanel stats={stats} tasks={tasks} />
      </div>
    </div>
  );
}

export default TaskListPage;
