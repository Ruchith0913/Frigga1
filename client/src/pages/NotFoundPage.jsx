import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="not-found">
      <p className="eyebrow">Error 404</p>
      <h1>Page not found</h1>
      <p>The page you’re looking for doesn’t exist or has moved.</p>
      <Link to="/" className="btn btn-primary">Go to dashboard</Link>
    </div>
  );
}

export default NotFoundPage;
