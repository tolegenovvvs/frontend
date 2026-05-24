import PropTypes from 'prop-types';

function hashText(text) {
  return [...text].reduce((hash, char) => ((hash << 5) - hash + char.charCodeAt(0)) | 0, 0);
}

export default function TicketQRCode({ value }) {
  const seed = Math.abs(hashText(value));
  const cells = Array.from({ length: 121 }, (_, index) => {
    const row = Math.floor(index / 11);
    const col = index % 11;
    const finder = (row < 3 && col < 3) || (row < 3 && col > 7) || (row > 7 && col < 3);
    return finder || ((seed + row * 13 + col * 17 + row * col) % 5 < 2);
  });

  return (
    <div className="qr" aria-label={`QR ticket ${value}`}>
      {cells.map((active, index) => <span key={index} className={active ? 'active' : ''} />)}
    </div>
  );
}

TicketQRCode.propTypes = {
  value: PropTypes.string.isRequired
};
