import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createTask, getTask, updateTask } from '../api/tasks.js';

const EMPTY_FORM = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  category: 'General',
  dueDate: '',
};

function toDateInputValue(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  // Format as YYYY-MM-DD for <input type="date">
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function validate(values) {
  const errors = {};
  const title = values.title.trim();
  if (!title) errors.title = 'Title is required.';
  else if (title.length < 3) errors.title = 'Title must be at least 3 characters.';
  else if (title.length > 100) errors.title = 'Title must be 100 characters or less.';

  if (values.description.trim().length > 1000) {
    errors.description = 'Description must be 1000 characters or less.';
  }

  if (values.category.trim().length > 50) {
    errors.category = 'Category must be 50 characters or less.';
  }

  if (!['todo', 'in_progress', 'done'].includes(values.status)) {
    errors.status = 'Select a valid status.';
  }

  if (!['low', 'medium', 'high'].includes(values.priority)) {
    errors.priority = 'Select a valid priority.';
  }

  if (values.dueDate) {
    const d = new Date(values.dueDate);
    if (Number.isNaN(d.getTime())) errors.dueDate = 'Enter a valid due date.';
  }

  return errors;
}

function TaskFormPage({ mode }) {
  const isEdit = mode === 'edit';
  const { id } = useParams();
  const navigate = useNavigate();

  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (!isEdit) return;

    let mounted = true;
    setLoading(true);
    setServerError('');

    getTask(id)
      .then((task) => {
        if (!mounted) return;
        setValues({
          title: task.title || '',
          description: task.description || '',
          status: task.status || 'todo',
          priority: task.priority || 'medium',
          category: task.category || 'General',
          dueDate: toDateInputValue(task.dueDate),
        });
      })
      .catch((err) => {
        if (!mounted) return;
        setServerError(err.message || 'Failed to load task.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      title: values.title.trim(),
      description: values.description.trim(),
      status: values.status,
      priority: values.priority,
      category: values.category.trim() || 'General',
      dueDate: values.dueDate ? values.dueDate : null,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await updateTask(id, payload);
      } else {
        await createTask(payload);
      }
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(err.message || 'Failed to save task.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">{isEdit ? 'Update task' : 'Create a new task'}</p>
          <h1 className="page-title">{isEdit ? 'Edit task' : 'New task'}</h1>
          <p className="page-subtitle">
            {isEdit ? 'Change the details below and save your updates.' : 'Add the details for something you need to track.'}
          </p>
        </div>
        <Link to="/" className="btn btn-secondary">
          Back to tasks
        </Link>
      </div>

      <section className="panel form-panel">
        {loading ? (
          <div className="loading-state">
            <div className="spinner" aria-hidden="true" />
            <p>Loading task...</p>
          </div>
        ) : (
          <form className="form" onSubmit={handleSubmit} noValidate>
            {serverError ? (
              <div className="alert alert-error" role="alert">
                {serverError}
              </div>
            ) : null}

            <div className="field">
              <label className="label" htmlFor="title">
                Title <span className="required">*</span>
              </label>
              <input
                id="title"
                name="title"
                className={`input ${errors.title ? 'input-error' : ''}`}
                type="text"
                value={values.title}
                onChange={handleChange}
                placeholder="e.g. Prepare sprint demo"
                maxLength={100}
                required
              />
              <div className="field-meta">
                {errors.title ? <span className="error-text">{errors.title}</span> : <span className="muted">A short, clear name for the task.</span>}
                <span className="muted">{values.title.length}/100</span>
              </div>
            </div>

            <div className="field">
              <label className="label" htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                className={`input input-textarea ${errors.description ? 'input-error' : ''}`}
                value={values.description}
                onChange={handleChange}
                placeholder="Add context, steps, or notes (optional)"
                rows={5}
                maxLength={1000}
              />
              <div className="field-meta">
                {errors.description ? <span className="error-text">{errors.description}</span> : <span className="muted">Optional details.</span>}
                <span className="muted">{values.description.length}/1000</span>
              </div>
            </div>

            <div className="form-grid">
              <div className="field">
                <label className="label" htmlFor="status">Status</label>
                <select id="status" name="status" className={`input ${errors.status ? 'input-error' : ''}`} value={values.status} onChange={handleChange}>
                  <option value="todo">To do</option>
                  <option value="in_progress">In progress</option>
                  <option value="done">Done</option>
                </select>
                {errors.status ? <div className="error-text">{errors.status}</div> : null}
              </div>

              <div className="field">
                <label className="label" htmlFor="priority">Priority</label>
                <select id="priority" name="priority" className={`input ${errors.priority ? 'input-error' : ''}`} value={values.priority} onChange={handleChange}>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                {errors.priority ? <div className="error-text">{errors.priority}</div> : null}
              </div>

              <div className="field">
                <label className="label" htmlFor="category">Category</label>
                <input
                  id="category"
                  name="category"
                  className={`input ${errors.category ? 'input-error' : ''}`}
                  type="text"
                  value={values.category}
                  onChange={handleChange}
                  placeholder="e.g. Work, Personal, Study"
                  maxLength={50}
                />
                {errors.category ? <div className="error-text">{errors.category}</div> : <div className="muted field-hint">Used for grouping.</div>}
              </div>

              <div className="field">
                <label className="label" htmlFor="dueDate">Due date</label>
                <input
                  id="dueDate"
                  name="dueDate"
                  className={`input ${errors.dueDate ? 'input-error' : ''}`}
                  type="date"
                  value={values.dueDate}
                  onChange={handleChange}
                />
                {errors.dueDate ? <div className="error-text">{errors.dueDate}</div> : <div className="muted field-hint">Optional.</div>}
              </div>
            </div>

            <div className="form-actions">
              <Link to="/" className="btn btn-secondary">Cancel</Link>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create task'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

export default TaskFormPage;
