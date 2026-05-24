import { useMemo, useState } from 'react';
import EventCard from '../components/EventCard.jsx';
import { EmptyState } from '../components/Feedback.jsx';
import { useEvents } from '../context/EventContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

const MOODS = [
  { label: 'I want music', category: 'Music', emoji: '🎧' },
  { label: 'I want business', category: 'Business', emoji: '💼' },
  { label: 'I want sport', category: 'Sport', emoji: '🏆' },
  { label: 'I want art', category: 'Art', emoji: '🎨' },
  { label: 'Free events', category: 'Free', emoji: '✨' }
];

export default function EventAssistantPage() {
  useDocumentTitle('Eventify Assistant');
  const { events } = useEvents();
  const [selectedMood, setSelectedMood] = useState(MOODS[0]);
  const [budget, setBudget] = useState('any');

  const recommendations = useMemo(() => {
    return events
      .filter((event) => {
        const categoryMatch = selectedMood.category === 'Free' || event.category === selectedMood.category;
        const priceMatch = selectedMood.category === 'Free'
          ? event.price === 0
          : budget === 'any' || (budget === 'budget' && event.price <= 15) || (budget === 'premium' && event.price > 15);
        return categoryMatch && priceMatch;
      })
      .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || a.price - b.price)
      .slice(0, 6);
  }, [budget, events, selectedMood]);

  return (
    <>
      <div className="assistant-hero glass-card">
        <div>
          <p className="eyebrow">Unusual feature</p>
          <h1>Eventify Assistant</h1>
          <p className="muted">A simple recommendation assistant that uses useMemo to match events by interest and budget.</p>
        </div>
        <div className="assistant-bubble">
          <span>{selectedMood.emoji}</span>
          <p>Based on your choice, I found {recommendations.length} event(s).</p>
        </div>
      </div>

      <section className="glass-card assistant-panel">
        <h2>What are you interested in?</h2>
        <div className="mood-grid">
          {MOODS.map((mood) => (
            <button
              key={mood.label}
              type="button"
              className={`mood-card ${selectedMood.label === mood.label ? 'active' : ''}`}
              onClick={() => setSelectedMood(mood)}
            >
              <span>{mood.emoji}</span>
              {mood.label}
            </button>
          ))}
        </div>
        <div className="assistant-filter">
          <label htmlFor="assistant-budget">Budget</label>
          <select id="assistant-budget" value={budget} onChange={(event) => setBudget(event.target.value)}>
            <option value="any">Any price</option>
            <option value="budget">Budget ≤ $15</option>
            <option value="premium">Premium &gt; $15</option>
          </select>
        </div>
      </section>

      <section className="section-title">
        <h2>Assistant recommendations</h2>
        <span className="muted">Generated from current event data.</span>
      </section>

      {recommendations.length ? (
        <div className="cards-grid">
          {recommendations.map((event) => <EventCard key={event.id} event={event} />)}
        </div>
      ) : (
        <EmptyState title="No assistant matches" text="Try another interest or budget option." />
      )}
    </>
  );
}
