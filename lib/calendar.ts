export type CalendarEventInput = {
  eventName: string;
  eventDate: string; // YYYYMMDD
  eventLocation: string;
  eventDetails: string;
};

/**
 * Returns the next calendar day in YYYYMMDD format for exclusive all-day end dates.
 * Falls back to the original string when the input is not a valid 8-digit date.
 */
export function getNextCalendarDay(yyyymmdd: string): string {
  if (!/^\d{8}$/.test(yyyymmdd)) {
    return yyyymmdd;
  }

  const year = Number(yyyymmdd.slice(0, 4));
  const month = Number(yyyymmdd.slice(4, 6));
  const day = Number(yyyymmdd.slice(6, 8));

  // Use UTC to avoid local timezone or DST offsets shifting the calendar day.
  const next = new Date(Date.UTC(year, month - 1, day + 1));
  const nextYear = next.getUTCFullYear();
  const nextMonth = String(next.getUTCMonth() + 1).padStart(2, "0");
  const nextDay = String(next.getUTCDate()).padStart(2, "0");

  return `${nextYear}${nextMonth}${nextDay}`;
}

/**
 * Escapes special characters in RFC 5545 iCalendar text properties.
 */
function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

/**
 * Builds an RFC 5545 compliant iCalendar (.ics) payload for an all-day event.
 */
export function buildIcsContent({
  eventName,
  eventDate,
  eventLocation,
  eventDetails,
}: CalendarEventInput): string {
  const endDate = getNextCalendarDay(eventDate);
  const uidSlug = eventName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "event";
  const dtstamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Jules & Jon//Save the Date//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uidSlug}-${eventDate}@julesnjon.com`,
    `DTSTAMP:${dtstamp}`,
    `SUMMARY:${escapeIcsText(eventName)}`,
    `DESCRIPTION:${escapeIcsText(eventDetails)}`,
    `LOCATION:${escapeIcsText(eventLocation)}`,
    `DTSTART;VALUE=DATE:${eventDate}`,
    `DTEND;VALUE=DATE:${endDate}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

/**
 * Builds Google Calendar and iCalendar (.ics) URLs for an all-day event.
 */
export function buildCalendarLinks({
  eventName,
  eventDate,
  eventLocation,
  eventDetails,
}: CalendarEventInput) {
  // Google Calendar and RFC 5545 DTEND both treat all-day end dates as exclusive.
  const endDate = getNextCalendarDay(eventDate);

  const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    eventName
  )}&dates=${eventDate}/${endDate}&details=${encodeURIComponent(
    eventDetails
  )}&location=${encodeURIComponent(eventLocation)}`;

  const params = new URLSearchParams({
    name: eventName,
    date: eventDate,
    location: eventLocation,
    details: eventDetails,
  });
  const icsDownloadUrl = `/api/calendar.ics?${params.toString()}`;

  return { googleCalendarUrl, icsDownloadUrl };
}
