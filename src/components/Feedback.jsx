import PropTypes from 'prop-types';

export function LoadingState({ label = 'Loading data...' }) {
  return (
    <div className="empty glass-card center-state">
      <span className="spinner" aria-hidden="true" />
      <h2>{label}</h2>
      <p className="muted">Please wait.</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="empty glass-card center-state error-box">
      <h2>Request failed</h2>
      <p className="muted">{message}</p>
      {onRetry && <button className="btn primary" type="button" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function EmptyState({ title = 'Nothing found', text = 'Try another search or filter.' }) {
  return (
    <div className="empty glass-card center-state">
      <h2>{title}</h2>
      <p className="muted">{text}</p>
    </div>
  );
}

LoadingState.propTypes = {
  label: PropTypes.string
};

ErrorState.propTypes = {
  message: PropTypes.string.isRequired,
  onRetry: PropTypes.func
};

EmptyState.propTypes = {
  title: PropTypes.string,
  text: PropTypes.string
};
