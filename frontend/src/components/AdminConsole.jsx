import { useState } from 'react';
import { Plus, Trash2, Edit3, PlusCircle } from 'lucide-react';
import { api } from '../api/client';
import { formatPrice } from '../utils/currency';

const INITIAL_FORM = {
  event_code: '',
  name: '',
  venue: '',
  category: 'concert',
  date_and_time: '',
  ticket_price: '',
  seats_available: '',
};

export default function AdminConsole({ events, currency, onRefresh, notify }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [seatInputs, setSeatInputs] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        ticket_price: Number(form.ticket_price),
        seats_available: Number(form.seats_available),
        date_and_time: new Date(form.date_and_time).toISOString(),
      };
      if (editingId) {
        await api.updateEvent(editingId, payload);
        notify('Event updated successfully');
      } else {
        await api.createEvent(payload);
        notify('Event created successfully');
      }
      setForm(INITIAL_FORM);
      setEditingId(null);
      await onRefresh();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (ev) => {
    setEditingId(ev.id);
    const localDt = new Date(ev.date_and_time).toISOString().slice(0, 16);
    setForm({
      event_code: ev.event_code,
      name: ev.name,
      venue: ev.venue,
      category: ev.category,
      date_and_time: localDt,
      ticket_price: String(ev.ticket_price),
      seats_available: String(ev.seats_available),
    });
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteEvent(id);
      notify('Event deleted');
      await onRefresh();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleAddSeats = async (id) => {
    const seats = Number(seatInputs[id] || 0);
    if (seats < 1) {
      notify('Enter at least 1 seat to add', 'error');
      return;
    }
    try {
      await api.addSeats(id, seats);
      setSeatInputs((prev) => ({ ...prev, [id]: '' }));
      notify(`Added ${seats} seats`);
      await onRefresh();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Events
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{events.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Available Seats
          </p>
          <p className="mt-1 text-2xl font-bold text-indigo-600">
            {events.reduce((sum, ev) => sum + Number(ev.seats_available || 0), 0)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Avg Ticket Price
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">
            {formatPrice(
              events.length
                ? events.reduce((sum, ev) => sum + Number(ev.ticket_price || 0), 0) / events.length
                : 0,
              currency
            )}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {editingId ? 'Edit Event' : 'Create New Event'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(INITIAL_FORM);
              }}
              className="text-sm font-medium text-slate-500 hover:text-slate-800"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <input
            required
            placeholder="Event Code (e.g. EVT-101)"
            value={form.event_code}
            onChange={(e) => setForm({ ...form, event_code: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="Event Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="Venue"
            value={form.venue}
            onChange={(e) => setForm({ ...form, venue: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>
          <input
            required
            type="datetime-local"
            value={form.date_and_time}
            onChange={(e) => setForm({ ...form, date_and_time: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            type="number"
            min="0"
            step="0.01"
            placeholder="Ticket Price ($)"
            value={form.ticket_price}
            onChange={(e) => setForm({ ...form, ticket_price: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            type="number"
            min="0"
            placeholder="Initial Seats"
            value={form.seats_available}
            onChange={(e) => setForm({ ...form, seats_available: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            <span>{editingId ? 'Save Changes' : 'Create Event'}</span>
          </button>
        </div>
      </form>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Seats</th>
                <th className="px-4 py-3">Add Seats</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((ev) => (
                <tr key={ev.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{ev.event_code}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{ev.name}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {new Date(ev.date_and_time).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 font-medium">{formatPrice(ev.ticket_price, currency)}</td>
                  <td className="px-4 py-3">{ev.seats_available}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="1"
                        placeholder="+seats"
                        value={seatInputs[ev.id] || ''}
                        onChange={(e) =>
                          setSeatInputs((prev) => ({ ...prev, [ev.id]: e.target.value }))
                        }
                        className="w-20 rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddSeats(ev.id)}
                        className="rounded bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                        title="Add seats"
                      >
                        <PlusCircle className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(ev)}
                        className="rounded p-1.5 text-slate-600 hover:bg-slate-100"
                        title="Edit"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(ev.id)}
                        className="rounded p-1.5 text-red-600 hover:bg-red-50"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
