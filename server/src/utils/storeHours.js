export function parseTimeToMinutes(hhmm) {
  const [h, m] = String(hhmm || '00:00').split(':').map(Number);
  return h * 60 + m;
}

export function formatMinutes12h(totalMins) {
  const norm = ((totalMins % 1440) + 1440) % 1440;
  const h24 = Math.floor(norm / 60);
  const m = norm % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export function getZonedClockParts(date = new Date(), timeZone = 'Asia/Kolkata') {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const map = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = part.value;
    }
  }

  let hour = Number(map.hour);
  if (hour === 24) hour = 0;
  const minute = Number(map.minute);
  const second = Number(map.second);

  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour,
    minute,
    second,
    totalMinutes: hour * 60 + minute,
    formatted12h: formatMinutes12h(hour * 60 + minute),
  };
}

export function evaluateStoreStatus(settings, now = new Date()) {
  const openTime = settings?.openTime || '22:00';
  const closeTime = settings?.closeTime || '03:00';
  const timezone = settings?.timezone || 'Asia/Kolkata';
  const manualOverride = settings?.manualOverride || 'AUTO';

  const openMinutes = parseTimeToMinutes(openTime);
  const closeMinutes = parseTimeToMinutes(closeTime);
  const clock = getZonedClockParts(now, timezone);
  const currentMinutes = clock.totalMinutes;

  const isOvernight = openMinutes > closeMinutes;
  const withinSchedule = isOvernight
    ? currentMinutes >= openMinutes || currentMinutes < closeMinutes
    : currentMinutes >= openMinutes && currentMinutes < closeMinutes;

  let isOpen = withinSchedule;
  let statusSource = 'SCHEDULE';

  if (manualOverride === 'FORCE_OPEN') {
    isOpen = true;
    statusSource = 'MANUAL_OPEN';
  } else if (manualOverride === 'FORCE_CLOSED') {
    isOpen = false;
    statusSource = 'MANUAL_CLOSED';
  }

  const openTimeFormatted = formatMinutes12h(openMinutes);
  const closeTimeFormatted = formatMinutes12h(closeMinutes);

  let nextOpeningLabel = `Opens at ${openTimeFormatted}`;
  if (manualOverride === 'FORCE_CLOSED') {
    nextOpeningLabel = 'Temporarily closed by store admin';
  } else if (!isOpen) {
    if (isOvernight) {
      nextOpeningLabel = `Opens tonight at ${openTimeFormatted}`;
    } else if (currentMinutes < openMinutes) {
      nextOpeningLabel = `Opens today at ${openTimeFormatted}`;
    } else {
      nextOpeningLabel = `Opens tomorrow at ${openTimeFormatted}`;
    }
  }

  return {
    isOpen,
    withinSchedule,
    statusSource,
    manualOverride,
    openTime,
    closeTime,
    openTimeFormatted,
    closeTimeFormatted,
    timezone,
    currentTimeFormatted: clock.formatted12h,
    nextOpeningLabel,
    closedMessage:
      settings?.closedMessage ||
      `NIGHTBITEZZ operates from ${openTimeFormatted} to ${closeTimeFormatted}.`,
  };
}
