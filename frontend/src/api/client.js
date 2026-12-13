const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data.detail === 'string'
        ? data.detail
        : Array.isArray(data.detail)
          ? data.detail.map((d) => d.msg).join(', ')
          : 'Request failed';
    throw new Error(message);
  }
  return data;
}

export const api = {
  register: (payload) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),

  listEvents: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/events${qs ? `?${qs}` : ''}`);
  },
  searchEvents: (filters = {}) => {
    const cleaned = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );
    const qs = new URLSearchParams(cleaned).toString();
    return request(`/api/events/search${qs ? `?${qs}` : ''}`);
  },
  createEvent: (payload) =>
    request('/api/events', { method: 'POST', body: JSON.stringify(payload) }),
  updateEvent: (id, payload) =>
    request(`/api/events/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteEvent: (id) => request(`/api/events/${id}`, { method: 'DELETE' }),
  addSeats: (id, seats) =>
    request(`/api/events/${id}/add-seats`, { method: 'POST', body: JSON.stringify({ seats }) }),
  bookTickets: (id, tickets, payment_method = 'demo_card') =>
    request(`/api/events/${id}/book`, {
      method: 'POST',
      body: JSON.stringify({ tickets, payment_method }),
    }),

  getMyBookings: () => request('/api/bookings/me'),
  cancelBooking: (id) => request(`/api/bookings/${id}/cancel`, { method: 'POST' }),
};
