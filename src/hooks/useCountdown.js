import { useEffect, useMemo, useState } from 'react';

const MONTHS = {
  january: 0,
  february: 1,
  march: 2,
  april: 3,
  may: 4,
  june: 5,
  july: 6,
  august: 7,
  september: 8,
  october: 9,
  november: 10,
  december: 11
};

function parseEventDate(date, time) {
  const [monthName, day] = date.toLowerCase().split(' ');
  const [hours = '0', minutes = '0'] = time.split(':');
  return new Date(2026, MONTHS[monthName] ?? 0, Number(day), Number(hours), Number(minutes));
}

function getParts(targetDate) {
  const distance = Math.max(targetDate.getTime() - Date.now(), 0);
  const days = Math.floor(distance / 86400000);
  const hours = Math.floor((distance / 3600000) % 24);
  const minutes = Math.floor((distance / 60000) % 60);
  const seconds = Math.floor((distance / 1000) % 60);

  return { days, hours, minutes, seconds, isFinished: distance === 0 };
}

export function useCountdown(date, time) {
  const targetDate = useMemo(() => parseEventDate(date, time), [date, time]);
  const [parts, setParts] = useState(() => getParts(targetDate));

  useEffect(() => {
    setParts(getParts(targetDate));
    const intervalId = window.setInterval(() => {
      setParts(getParts(targetDate));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [targetDate]);

  return parts;
}
