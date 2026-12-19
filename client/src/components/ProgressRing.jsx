function ProgressRing({ value, label = 'Complete' }) {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div className="progress-ring" style={{ '--value': safeValue }} role="img" aria-label={`${safeValue}% ${label}`}>
      <span>{safeValue}%</span>
    </div>
  );
}

export default ProgressRing;
