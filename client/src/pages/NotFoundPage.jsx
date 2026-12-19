import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="page">
      <div className="panel empty-state">
        <p className="eyebrow">404</p>
        <h1 className="page-title">Page not found</h1>
        <p className="page-subtitle">The page you’re looking for doesn’t exist.</p>
        <div className="empty-actions">
          <Link to="/" className="btn btn-primary">Go to tasks</Link>
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
