import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';

// Show dates in UTC so they do not depend on the build machine's time zone.
dayjs.extend(utc);

/** Converts the given date string to ISO8610 format. */
export const toISOString = dateString => dayjs(dateString).toISOString();

/** Formats a date using dayjs's conventions: https://day.js.org/docs/en/display/format */
export const formatDate = (date, format) => dayjs.utc(date).format(format);
