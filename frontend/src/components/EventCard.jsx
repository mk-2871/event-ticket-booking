import { useState } from 'react';
import { Calendar, MapPin, Users, Tag } from 'lucide-react';
import { formatPrice } from '../utils/currency';

export default function EventCard({ event, user, currency, onBook, onRequireAuth }) {
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(false);

  const eventDate = new Date(event.date_and_time);
  const isPast = eventDate <= new Date();
  const isSoldOut = event.seats_available <= 0;
  const disabled = isPast || isSoldOut || loading;

  const handleBook = async () => {
    if (!user) {
      onRequireAuth();
      return;
    }
    setLoading(true);
    try {
      await onBook(event.id, tickets);
      setTickets(1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-indigo-700">
            <Tag className="h-3 w-3" />
            {event.category}
          </span>
          {!isPast && !isSoldOut && event.seats_available <= 10 && (
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
              🔥 Filling Fast
            </span>
          )}
          <span className="font-mono text-xs text-slate-400">{event.event_code}</span>
        </div>

        <h3 className="mb-2 text-lg font-bold text-slate-900">{event.name}</h3>

        <div className="space-y-1.5 text-sm text-slate-600">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{eventDate.toLocaleString()}</span>
          </p>
          <p className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-slate-400" />
            <span>
              {isSoldOut ? (
                <span className="font-semibold text-red-600">Sold Out</span>
              ) : (
                <span>{event.seats_available} seats available</span>
              )}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="mb-3 flex items-baseline justify-between">
          <span className="text-xs font-medium uppercase text-slate-400">Ticket Price</span>
          <span className="text-xl font-bold text-slate-900">
            {formatPrice(event.ticket_price, currency)}
          </span>
        </div>

        {isPast ? (
          <div className="rounded-lg bg-slate-100 py-2 text-center text-sm font-medium text-slate-500">
            Event Started / Past
          </div>
        ) : isSoldOut ? (
          <div className="rounded-lg bg-red-50 py-2 text-center text-sm font-semibold text-red-600">
            Sold Out
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={event.seats_available}
              value={tickets}
              onChange={(e) =>
                setTickets(Math.max(1, Math.min(event.seats_available, Number(e.target.value) || 1)))
              }
              className="w-20 rounded-lg border border-slate-300 px-2.5 py-2 text-center text-sm font-medium focus:border-indigo-500 focus:outline-none"
            />
            <button
              onClick={handleBook}
              disabled={disabled}
              className="flex-1 rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? 'Booking...' : 'Book'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
