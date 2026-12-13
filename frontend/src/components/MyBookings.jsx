import { Calendar, MapPin, Ticket, XCircle, FileText } from 'lucide-react';
import { formatPrice } from '../utils/currency';

export default function MyBookings({ bookings, currency, onCancel, onViewReceipt, loading }) {
  if (loading) {
    return <p className="py-10 text-center text-sm text-slate-500">Loading your bookings...</p>;
  }

  if (!bookings.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <Ticket className="mx-auto mb-2 h-8 w-8 text-slate-400" />
        <p className="font-medium text-slate-700">No bookings yet</p>
        <p className="text-sm text-slate-500">Browse upcoming events and book your first ticket.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {bookings.map((b) => {
        const eventDate = new Date(b.event.date_and_time);
        const canCancel = b.status === 'confirmed' && eventDate > new Date();

        return (
          <div
            key={b.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                    b.status === 'confirmed'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {b.status}
                </span>
                <span className="font-mono text-xs text-slate-400">#{b.id}</span>
                <span className="font-mono text-xs text-slate-400">{b.event.event_code}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{b.event.name}</h3>
              <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  {b.event.venue}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  {eventDate.toLocaleString()}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Booked at {new Date(b.booked_at).toLocaleString()}
              </p>
            </div>

            <div className="flex items-center justify-between gap-6 sm:justify-end">
              <div className="text-right">
                <p className="text-sm text-slate-600">
                  {b.tickets_count} {b.tickets_count === 1 ? 'ticket' : 'tickets'}
                </p>
                <p className="text-lg font-bold text-slate-900">
                  {formatPrice(b.total_price, currency)}
                </p>
              </div>

              <button
                onClick={() => onViewReceipt(b)}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <FileText className="h-4 w-4" />
                <span>Receipt</span>
              </button>

              {canCancel && (
                <button
                  onClick={() => onCancel(b.id)}
                  className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                >
                  <XCircle className="h-4 w-4" />
                  <span>Cancel</span>
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
