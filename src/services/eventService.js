import { initialEvents } from '../data/events.js';

const EVENTS_KEY = 'eventify-events';
const DELAY = 350;

function wait(signal) {
  return new Promise((resolve, reject) => {
    const timeoutId = window.setTimeout(resolve, DELAY);

    signal?.addEventListener('abort', () => {
      window.clearTimeout(timeoutId);
      reject(new DOMException('Request cancelled', 'AbortError'));
    }, { once: true });
  });
}

function readEvents() {
  const savedEvents = localStorage.getItem(EVENTS_KEY);

  if (!savedEvents) {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(initialEvents));
    return initialEvents;
  }

  return JSON.parse(savedEvents);
}

function writeEvents(events) {
  localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
}

export async function getEvents({ shouldFail = false, signal } = {}) {
  await wait(signal);

  if (shouldFail) {
    throw new Error('Events could not be loaded. Try again.');
  }

  return readEvents();
}

export async function getEventById(id, { signal } = {}) {
  await wait(signal);
  const event = readEvents().find((item) => String(item.id) === String(id));

  if (!event) {
    throw new Error('Event not found.');
  }

  return event;
}

export async function createEvent(payload) {
  await wait();
  const newEvent = {
    id: Date.now(),
    title: payload.title.trim(),
    category: payload.category.trim(),
    date: payload.date.trim(),
    time: payload.time.trim(),
    place: payload.place.trim(),
    price: Number(payload.price),
    seats: Number(payload.seats),
    icon: payload.icon || '🎟️',
    featured: false
  };

  const events = [newEvent, ...readEvents()];
  writeEvents(events);
  return newEvent;
}

export async function updateEvent(id, payload) {
  await wait();
  const events = readEvents().map((event) => (
    String(event.id) === String(id) ? { ...event, ...payload } : event
  ));
  writeEvents(events);
  return events.find((event) => String(event.id) === String(id));
}

export async function deleteEvent(id) {
  await wait();
  const events = readEvents().filter((event) => String(event.id) !== String(id));
  writeEvents(events);
  return id;
}
