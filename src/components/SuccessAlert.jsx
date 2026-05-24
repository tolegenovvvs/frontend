import PropTypes from 'prop-types';

export default function SuccessAlert({ message, onClose }) {
  if (!message) return null;

  return (
    <div className="success-alert" role="status">
      <span>{message}</span>
      <button type="button" onClick={onClose} aria-label="Close message">×</button>
    </div>
  );
}

SuccessAlert.propTypes = {
  message: PropTypes.string,
  onClose: PropTypes.func.isRequired
};
