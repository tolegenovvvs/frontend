import PropTypes from 'prop-types';
import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { createEvent, deleteEvent, getEvents, updateEvent } from '../services/eventService.js';

const EventContext = createContext(null);

const initialState = {
  events: [],
  loading: true,
  error: '',
  success: ''
};

function eventReducer(state, action) {
  switch (action.type) {
    case 'LOAD_START':
      return { ...state, loading: true, error: '', success: '' };
    case 'LOAD_SUCCESS':
      return { ...state, loading: false, events: action.payload, error: '' };
    case 'LOAD_ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'ADD_SUCCESS':
      return { ...state, events: [action.payload, ...state.events], success: 'Event saved.' };
    case 'UPDATE_SUCCESS':
      return {
        ...state,
        events: state.events.map((event) => String(event.id) === String(action.payload.id) ? action.payload : event),
        success: 'Event updated.'
      };
    case 'DELETE_SUCCESS':
      return {
        ...state,
        events: state.events.filter((event) => String(event.id) !== String(action.payload)),
        success: 'Event deleted.'
      };
    case 'CLEAR_MESSAGE':
      return { ...state, error: '', success: '' };
    default:
      return state;
  }
}

export function EventProvider({ children }) {
  const [state, dispatch] = useReducer(eventReducer, initialState);

  async function loadEvents(options = {}) {
    dispatch({ type: 'LOAD_START' });

    try {
      const data = await getEvents(options);
      dispatch({ type: 'LOAD_SUCCESS', payload: data });
    } catch (error) {
      if (error.name !== 'AbortError') {
        dispatch({ type: 'LOAD_ERROR', payload: error.message });
      }
    }
  }

  async function addEvent(payload) {
    const event = await createEvent(payload);
    dispatch({ type: 'ADD_SUCCESS', payload: event });
    return event;
  }

  async function editEvent(id, payload) {
    const event = await updateEvent(id, payload);
    dispatch({ type: 'UPDATE_SUCCESS', payload: event });
    return event;
  }

  async function removeEvent(id) {
    await deleteEvent(id);
    dispatch({ type: 'DELETE_SUCCESS', payload: id });
  }

  useEffect(() => {
    const controller = new AbortController();
    loadEvents({ signal: controller.signal });
    return () => controller.abort();
  }, []);

  const value = useMemo(() => ({
    ...state,
    loadEvents,
    addEvent,
    editEvent,
    removeEvent,
    clearMessage: () => dispatch({ type: 'CLEAR_MESSAGE' })
  }), [state]);

  return <EventContext.Provider value={value}>{children}</EventContext.Provider>;
}

EventProvider.propTypes = {
  children: PropTypes.node.isRequired
};

export function useEvents() {
  const context = useContext(EventContext);

  if (!context) {
    throw new Error('useEvents must be used inside EventProvider');
  }

  return context;
}
