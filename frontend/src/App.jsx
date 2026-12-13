import { useEffect, useState } from 'react';
import { api } from './api/client';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import EventFilters from './components/EventFilters';
import EventCard from './components/EventCard';
import MyBookings from './components/MyBookings';
import AdminConsole from './components/AdminConsole';
import PaymentModal from './components/PaymentModal';
import ReceiptModal from './components/ReceiptModal';

const INITIAL_FILTERS = {
  name: '',
  venue: '',
  category: '',
  min_price: '',
  max_price: '',
  start_date: '',
  end_date: '',
};

export default function App() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('events');
  const [authOpen, setAuthOpen] = useState(false);
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [toast, setToast] = useState(null);
  const [currency, setCurrency] = useState('INR');
  const [checkout, setCheckout] = useState(null);
  const [receiptBooking, setReceiptBooking] = useState(null);

  const currencySymbol = currency === 'INR' ? '₹' : '$';

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchEvents = async () => {
    setLoadingEvents(true);
    try {
      const data = await api.listEvents();
      setEvents(data);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoadingEvents(false);
    }
  };

  const handleSearch = async () => {
    setLoadingEvents(true);
    try {
      const data = await api.searchEvents(filters);
      setEvents(data);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoadingEvents(false);
    }
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    fetchEvents();
  };

  const fetchBookings = async () => {
    if (!user) return;
    setLoadingBookings(true);
    try {
      const data = await api.getMyBookings();
      setBookings(data);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (activeTab === 'bookings' && user) {
      fetchBookings();
    }
  }, [activeTab, user]);

  const handleBook = async (eventId, tickets) => {
    const ev = events.find((e) => e.id === eventId);
    if (ev) {
      setCheckout({ event: ev, tickets });
    }
  };

  const handleConfirmPayment = async (eventId, tickets, paymentMethod) => {
    try {
      const booking = await api.bookTickets(eventId, tickets, paymentMethod);
      notify(`Payment successful! Booked ${tickets} ticket(s).`);
      setReceiptBooking(booking);
      await fetchEvents();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleCancelBooking = async (bookingId) => {
    try {
      await api.cancelBooking(bookingId);
      notify('Booking cancelled and seats restored.');
      await fetchBookings();
      await fetchEvents();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setAuthOpen(true)}
        currency={currency}
        setCurrency={setCurrency}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50">
          <div
            className={`rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${
              toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {activeTab === 'events' && (
          <div className="space-y-6">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 p-6 text-white shadow-lg sm:p-8">
              <div className="relative z-10 max-w-2xl">
                <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
                  Live Experiences
                </span>
                <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Discover & Book Unforgettable Events
                </h1>
                <p className="mt-2 text-sm text-indigo-100 sm:text-base">
                  Instant seat reservation, demo UPI/card checkout, and downloadable receipts.
                </p>
              </div>
            </div>

            <EventFilters
              filters={filters}
              setFilters={setFilters}
              onSearch={handleSearch}
              onReset={handleReset}
            />

            <div className="flex flex-wrap gap-2">
              {[
                { label: '✨ All Vibes', value: '' },
                { label: '🎵 Concerts', value: 'concert' },
                { label: '🎤 Conferences', value: 'conference' },
                { label: '🏆 Sports', value: 'sports' },
                { label: '🎭 Theatre', value: 'theatre' },
              ].map((pill) => (
                <button
                  key={pill.value || 'all'}
                  type="button"
                  onClick={async () => {
                    const next = { ...filters, category: pill.value };
                    setFilters(next);
                    setLoadingEvents(true);
                    try {
                      const data = pill.value ? await api.searchEvents(next) : await api.listEvents();
                      setEvents(data);
                    } finally {
                      setLoadingEvents(false);
                    }
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    filters.category === pill.value
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            {loadingEvents ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                  >
                    <div className="mb-4 h-5 w-24 rounded-full bg-slate-200" />
                    <div className="mb-3 h-6 w-3/4 rounded bg-slate-200" />
                    <div className="space-y-2">
                      <div className="h-4 w-1/2 rounded bg-slate-100" />
                      <div className="h-4 w-2/3 rounded bg-slate-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : events.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <p className="font-medium text-slate-700">No events found</p>
                <p className="text-sm text-slate-500">
                  Try adjusting your search filters or check back later.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {events.map((ev) => (
                  <EventCard
                    key={ev.id}
                    event={ev}
                    user={user}
                    currencySymbol={currencySymbol}
                    onBook={handleBook}
                    onRequireAuth={() => setAuthOpen(true)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Bookings</h1>
              <p className="text-sm text-slate-500">
                View your confirmed and cancelled ticket reservations.
              </p>
            </div>
            <MyBookings
              bookings={bookings}
              currencySymbol={currencySymbol}
              onCancel={handleCancelBooking}
              onViewReceipt={(b) => setReceiptBooking(b)}
              loading={loadingBookings}
            />
          </div>
        )}

        {activeTab === 'admin' && user?.role === 'admin' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">Admin Console</h1>
              <p className="text-sm text-slate-500">
                Create, update, delete events, and manage seat inventory.
              </p>
            </div>
            <AdminConsole events={events} onRefresh={fetchEvents} notify={notify} />
          </div>
        )}
      </main>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
      <PaymentModal
        isOpen={Boolean(checkout)}
        event={checkout?.event}
        tickets={checkout?.tickets || 1}
        currencySymbol={currencySymbol}
        onClose={() => setCheckout(null)}
        onConfirmPayment={handleConfirmPayment}
      />
      <ReceiptModal
        booking={receiptBooking}
        currencySymbol={currencySymbol}
        onClose={() => setReceiptBooking(null)}
      />
    </div>
  );
}
