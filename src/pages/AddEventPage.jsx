import PropTypes from 'prop-types';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEvents } from '../context/EventContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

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

export default function AddEventPage() {
  useDocumentTitle('Add event');
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const { addEvent } = useEvents();
  const navigate = useNavigate();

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
    await addEvent(form);
    setSaving(false);
    navigate('/events');
  }

  return (
    <>
      <div className="page-title">
        <p className="eyebrow">Organizer</p>
        <h1>Add event</h1>
        <p className="muted">Create a new event and save it to localStorage.</p>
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
        <button className="btn primary full" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save event'}</button>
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
