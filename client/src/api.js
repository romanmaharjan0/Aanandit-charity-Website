export class ApiError extends Error {
  constructor(status, data) {
    const errors = data?.errors || (data?.error ? [data.error] : ['Something went wrong. Please try again.']);
    super(errors.join(' '));
    this.status = status;
    this.errors = errors;
  }
}

// Every request carries the session cookie and the anti-CSRF header the server expects.
export async function api(path, { method = 'GET', body, form } = {}) {
  const headers = { 'X-Requested-With': 'fetch' };
  let payload;
  if (form) payload = form; // FormData (file upload): browser sets the content type
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const res = await fetch(path, { method, headers, body: payload, credentials: 'same-origin' });
  const data = res.headers.get('content-type')?.includes('application/json') ? await res.json() : null;
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}

const pad = (n) => String(n).padStart(2, '0');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Dates are stored as UTC midnight, so format with UTC parts to avoid shifting a day.
export function formatDate(value, long = false) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const month = MONTHS[d.getUTCMonth()];
  return `${pad(d.getUTCDate())} ${long ? month : month.slice(0, 3)} ${d.getUTCFullYear()}`;
}

export function formatDateTime(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return `${formatDate(d)} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

export const toDateInput = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');
