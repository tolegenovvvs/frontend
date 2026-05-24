import { LoadingState } from '../components/Feedback.jsx';
import { useEvents } from '../context/EventContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function SchedulePage() {
  useDocumentTitle('Schedule');
  const { events, loading } = useEvents();

  if (loading) return <LoadingState label="Loading schedule..." />;

  return (
    <>
      <div className="page-title">
        <p className="eyebrow">Calendar</p>
        <h1>Schedule</h1>
      </div>
      <div className="timeline">
        {events.slice(0, 7).map((event) => (
          <div key={event.id} className="timeline-row glass-card">
            <b>{event.date}</b>
            <span>{event.time}</span>
            <h3>{event.title}</h3>
            <p>{event.place}</p>
          </div>
        ))}
      </div>
    </>
  );
}
