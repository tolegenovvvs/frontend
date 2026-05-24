import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingState } from '../components/Feedback.jsx';
import { useEvents } from '../context/EventContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getEventById } from '../services/eventService.js';

const emptyForm = {
  title: '',
  category: '',
  date: '',
  time: '',
  place: '',
  price: '',
  seats: '',
  icon: '🎟️'
};

export default function EditEventPage() {
  useDocumentTitle('Edit event');
  const { id } = useParams();
  const navigate = useNavigate();
  const { editEvent } = useEvents();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadEditableEvent() {
      setLoading(true);
      setError('');

      try {
        const event = await getEventById(id, { signal: controller.signal });
        setForm({
          title: event.title || '',
          category: event.category || '',
          date: event.date || '',
          time: event.time || '',
          place: event.place || '',
          price: String(event.price ?? ''),
          seats: String(event.seats ?? ''),
          icon: event.icon || '🎟️'
        });
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadEditableEvent();
    return () => controller.abort();
  }, [id]);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function validate() {
    const nextErrors = {};

    if (form.title.trim().length < 3) nextErrors.title = 'Enter at least 3 characters.';
    if (!form.category.trim()) nextErrors.category = 'Category is required.';
    if (!form.date.trim()) nextErrors.date = 'Date is required.';
    if (!form.time.trim()) nextErrors.time = 'Time is required.';
    if (!form.place.trim()) nextErrors.place = 'Place is required.';
    if (Number(form.price) <= 0) nextErrors.price = 'Price must be greater than 0.';
    if (Number(form.seats) < 1) nextErrors.seats = 'Seats must be at least 1.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;

    setSaving(true);
    await editEvent(id, {
      ...form,
      title: form.title.trim(),
      category: form.category.trim(),
      date: form.date.trim(),
      time: form.time.trim(),
      place: form.place.trim(),
      price: Number(form.price),
      seats: Number(form.seats)
    });
    setSaving(false);
    navigate('/events');
  }

  if (loading) return <LoadingState label="Loading editable event..." />;
  if (error) return <ErrorState message={error} />;
  if (!form.title) return <EmptyState title="Event not found" />;

  return (
    <>
      <div className="page-title">
        <p className="eyebrow">Organizer</p>
        <h1>Edit event</h1>
        <p className="muted">Update event data. Changes are persisted in localStorage.</p>
      </div>

      <form className="form-card glass-card" onSubmit={handleSubmit} noValidate>
        <div className="form-row">
          <Field name="title" value={form.title} onChange={updateField} placeholder="Event title" error={errors.title} />
          <Field name="category" value={form.category} onChange={updateField} placeholder="Category" error={errors.category} />
        </div>
        <div className="form-row">
          <Field name="date" value={form.date} onChange={updateField} placeholder="Date" error={errors.date} />
          <Field name="time" value={form.time} onChange={updateField} placeholder="Time" error={errors.time} />
        </div>
        <div className="form-row">
          <Field name="place" value={form.place} onChange={updateField} placeholder="Place" error={errors.place} />
          <Field name="price" type="number" value={form.price} onChange={updateField} placeholder="Price" error={errors.price} />
        </div>
        <div className="form-row">
          <Field name="seats" type="number" value={form.seats} onChange={updateField} placeholder="Seats" error={errors.seats} />
          <label>
            <select name="icon" value={form.icon} onChange={updateField}>
              <option>🎟️</option>
              <option>🎤</option>
              <option>🏆</option>
              <option>📚</option>
              <option>✨</option>
            </select>
          </label>
        </div>
        <div className="form-actions">
          <Link to="/events" className="btn">Cancel</Link>
          <button className="btn primary" type="submit" disabled={saving}>{saving ? 'Updating...' : 'Update event'}</button>
        </div>
      </form>
    </>
  );
}

function Field({ error, ...props }) {
  return (
    <label>
      <input {...props} />
      {error && <small className="field-error">{error}</small>}
    </label>
  );
}

Field.propTypes = {
  error: PropTypes.string
};
