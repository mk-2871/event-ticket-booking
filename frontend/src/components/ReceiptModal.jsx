import { Download, Printer, X, CheckCircle2 } from 'lucide-react';

export default function ReceiptModal({ booking, currencySymbol, onClose }) {
  if (!booking) return null;

  const downloadReceipt = () => {
    const lines = [
      '========================================',
      '         EVENTHUB PAYMENT RECEIPT       ',
      '========================================',
      `Booking ID       : #${booking.id}`,
      `Payment Ref      : ${booking.payment_reference || 'DEMO-PAY'}`,
      `Payment Method   : ${booking.payment_method || 'demo_card'}`,
      `Payment Status   : ${booking.payment_status || 'paid'}`,
      `Booking Status   : ${booking.status}`,
      '----------------------------------------',
      `Event            : ${booking.event.name} (${booking.event.event_code})`,
      `Venue            : ${booking.event.venue}`,
      `Event Date       : ${new Date(booking.event.date_and_time).toLocaleString()}`,
      `Tickets          : ${booking.tickets_count}`,
      `Total Paid       : ${currencySymbol}${Number(booking.total_price).toFixed(2)}`,
      `Booked At        : ${new Date(booking.booked_at).toLocaleString()}`,
      '========================================',
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-booking-${booking.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-emerald-700">
            <CheckCircle2 className="h-5 w-5" />
            <h2 className="text-lg font-bold text-slate-900">You&apos;re Going! 🎉</h2>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Booking ID</span>
            <span className="font-mono font-semibold">#{booking.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Payment Ref</span>
            <span className="font-mono font-semibold">{booking.payment_reference || 'DEMO-PAY'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Method / Status</span>
            <span className="font-medium uppercase">
              {booking.payment_method} • {booking.payment_status}
            </span>
          </div>
          <hr className="border-slate-200" />
          <div className="flex justify-between">
            <span className="text-slate-500">Event</span>
            <span className="font-semibold text-slate-900">{booking.event.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Venue</span>
            <span>{booking.event.venue}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Tickets</span>
            <span>{booking.tickets_count}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
            <span>Total Paid</span>
            <span>
              {currencySymbol}
              {Number(booking.total_price).toFixed(2)}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Digital Entry Pass
            </p>
            <p className="font-mono text-xs font-bold text-slate-800">
              {booking.event.event_code} • #{booking.id}
            </p>
          </div>
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            className="rounded bg-white p-1 text-slate-900 shadow-sm"
          >
            <rect x="2" y="2" width="7" height="7" stroke="currentColor" strokeWidth="2" />
            <rect x="15" y="2" width="7" height="7" stroke="currentColor" strokeWidth="2" />
            <rect x="2" y="15" width="7" height="7" stroke="currentColor" strokeWidth="2" />
            <rect x="12" y="12" width="3" height="3" fill="currentColor" />
            <rect x="17" y="17" width="5" height="5" fill="currentColor" />
            <rect x="12" y="17" width="3" height="5" fill="currentColor" />
            <rect x="17" y="12" width="5" height="3" fill="currentColor" />
          </svg>
        </div>

        <div className="mt-4 flex gap-3">
          <button
            onClick={downloadReceipt}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Download className="h-4 w-4" />
            <span>Download</span>
          </button>
          <button
            onClick={() => window.print()}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            <span>Print</span>
          </button>
        </div>
      </div>
    </div>
  );
}
