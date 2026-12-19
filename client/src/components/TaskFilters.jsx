import Icon from './Icon.jsx';

const STATUSES = [
  { value: '', label: 'All statuses' },
  { value: 'todo', label: 'To do' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
];

const PRIORITIES = [
  { value: '', label: 'All priorities' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const SORTS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'dueDate', label: 'Due date' },
];

function TaskFilters({ filters, onChange, onReset }) {
  const handle = (key) => (e) => onChange({ ...filters, [key]: e.target.value });

  return (
    <div className="filters">
      <div className="filter-group filter-search">
        <label className="label" htmlFor="search">Search</label>
        <div className="search-field">
          <span className="search-icon"><Icon name="search" size={16} /></span>
          <input
            id="search"
            className="input"
            type="search"
            placeholder="Search title, description, category..."
            value={filters.search}
            onChange={handle('search')}
          />
        </div>
      </div>

      <div className="filter-group">
        <label className="label" htmlFor="status">Status</label>
        <select id="status" className="input" value={filters.status} onChange={handle('status')}>
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label className="label" htmlFor="priority">Priority</label>
        <select id="priority" className="input" value={filters.priority} onChange={handle('priority')}>
          {PRIORITIES.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label className="label" htmlFor="sort">Sort by</label>
        <select id="sort" className="input" value={filters.sort} onChange={handle('sort')}>
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      <div className="filter-group filter-actions">
        <label className="label" aria-hidden="true">&nbsp;</label>
        <button type="button" className="btn btn-secondary" onClick={onReset}>
          <Icon name="refresh" size={15} />
          Clear
        </button>
      </div>
    </div>
  );
}

export default TaskFilters;
