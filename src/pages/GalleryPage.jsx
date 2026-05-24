import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

const galleryItems = ['🎤', '🎧', '🎭', '🏆', '📚', '✨'];

export default function GalleryPage() {
  useDocumentTitle('Gallery');

  return (
    <>
      <div className="page-title">
        <p className="eyebrow">Gallery</p>
        <h1>Moments</h1>
      </div>
      <div className="gallery-grid">
        {galleryItems.map((item) => <div key={item} className="gallery-card glass-card">{item}</div>)}
      </div>
    </>
  );
}
