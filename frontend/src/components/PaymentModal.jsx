import { useState } from 'react';
import { CreditCard, Smartphone, Building2, X, Lock } from 'lucide-react';

const METHODS = [
  { id: 'upi', label: 'UPI (Demo)', icon: Smartphone, hint: 'Instant demo UPI approval' },
  { id: 'demo_card', label: 'Credit / Debit Card (Demo)', icon: CreditCard, hint: '•••• 4242' },
  { id: 'netbanking', label: 'NetBanking (Demo)', icon: Building2, hint: 'Demo Bank' },
];

export default function PaymentModal({
  isOpen,
  event,
  tickets,
  currencySymbol,
  onClose,
  onConfirmPayment,
}) {
  const [method, setMethod] = useState('upi');
  const [processing, setProcessing] = useState(false);

  if (!isOpen || !event) return null;

  const total = Number(event.ticket_price) * tickets;

  const handlePay = async (e) => {
    e.preventDefault();
    setProcessing(true);
    try {
      await onConfirmPayment(event.id, tickets, method);
      onClose();
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Demo Payment Checkout</h2>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-4 rounded-xl bg-slate-50 p-4 text-sm">
          <p className="font-semibold text-slate-900">{event.name}</p>
          <p className="text-slate-500">
            {tickets} {tickets === 1 ? 'ticket' : 'tickets'} × {currencySymbol}
            {Number(event.ticket_price).toFixed(2)}
          </p>
          <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
            <span>Total Payable</span>
            <span>
              {currencySymbol}
              {total.toFixed(2)}
            </span>
          </div>
        </div>

        <form onSubmit={handlePay} className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Select Demo Payment Method
          </p>
          {METHODS.map((m) => {
            const Icon = m.icon;
            return (
              <label
                key={m.id}
                className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 transition ${
                  method === m.id
                    ? 'border-indigo-600 bg-indigo-50/50'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment_method"
                    value={m.id}
                    checked={method === m.id}
                    onChange={() => setMethod(m.id)}
                    className="text-indigo-600"
                  />
                  <Icon className="h-5 w-5 text-indigo-600" />
                  <div>
                    <p className="text-sm font-medium text-slate-900">{m.label}</p>
                    <p className="text-xs text-slate-500">{m.hint}</p>
                  </div>
                </div>
              </label>
            );
          })}

          <button
            type="submit"
            disabled={processing}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
          >
            <Lock className="h-4 w-4" />
            <span>
              {processing
                ? 'Processing Demo Payment...'
                : `Pay ${currencySymbol}${total.toFixed(2)} & Confirm`}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
