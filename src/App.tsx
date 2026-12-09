import { useEffect, useState } from 'react';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { BusSearchPage } from './components/BusSearchPage';
import { LoginRegisterPage } from './components/LoginRegisterPage';
import { Navbar } from './components/Navbar';
import { SeatBookingPage } from './components/SeatBookingPage';
import {
  createBookingId,
  cycleBusStatus,
  cycleShiftStatus,
  DEFAULT_DATE,
  getOccupiedSeats,
  loadTransitState,
  saveTransitState,
  seatMapKey,
  TransitState,
} from './store/transitStore';
import { AppView, AuthSession, Booking, Bus, PaymentMethod, RouteStop, UserAccount } from './types';

export default function App() {
  const [state, setState] = useState<TransitState>(() => loadTransitState());
  const [currentView, setCurrentView] = useState<AppView>('search');
  const [selectedBusId, setSelectedBusId] = useState<string>('WL-402');
  const [selectedDate, setSelectedDate] = useState<string>(DEFAULT_DATE);

  useEffect(() => {
    saveTransitState(state);
  }, [state]);

  const handleSelectBus = (busId: string, date: string) => {
    setSelectedBusId(busId);
    setSelectedDate(date);
    setCurrentView('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmBooking = ({
    busId,
    date,
    seats,
    passengerName,
    paymentMethod,
  }: {
    busId: string;
    date: string;
    seats: string[];
    passengerName: string;
    paymentMethod: PaymentMethod;
  }): Booking => {
    const bus = state.buses.find((b) => b.id === busId) ?? state.buses[0];
    const newId = createBookingId(state.bookings);
    const total = seats.length * (bus?.price ?? 38);

    const newBooking: Booking = {
      id: newId,
      passenger: passengerName,
      passengerEmail: state.session?.email,
      busId,
      routeLabel: `${bus.source} → ${bus.dest} (${bus.id})`,
      date,
      seats,
      total,
      paymentMethod,
      status: 'CONFIRMED',
      createdAt: new Date().toISOString(),
    };

    const key = seatMapKey(busId, date);
    const existingOccupied = getOccupiedSeats(state, busId, date);
    const mergedOccupied = Array.from(new Set([...existingOccupied, ...seats]));

    setState((prev) => ({
      ...prev,
      bookings: [newBooking, ...prev.bookings],
      occupiedSeatsByBusDate: {
        ...prev.occupiedSeatsByBusDate,
        [key]: mergedOccupied,
      },
    }));

    return newBooking;
  };

  const handleCancelBooking = (bookingId: string) => {
    setState((prev) => {
      const target = prev.bookings.find((b) => b.id === bookingId);
      if (!target || target.status === 'CANCELLED') return prev;

      const key = seatMapKey(target.busId, target.date);
      const currentOccupied = getOccupiedSeats(prev, target.busId, target.date);
      const releasedSet = new Set(target.seats);
      const updatedOccupied = currentOccupied.filter((seat) => !releasedSet.has(seat));

      return {
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId ? { ...b, status: 'CANCELLED' } : b
        ),
        occupiedSeatsByBusDate: {
          ...prev.occupiedSeatsByBusDate,
          [key]: updatedOccupied,
        },
      };
    });
  };

  const handleSignInSuccess = (session: AuthSession, redirectToAdmin: boolean) => {
    setState((prev) => ({ ...prev, session }));
    setCurrentView(redirectToAdmin ? 'admin' : 'search');
  };

  const handleRegisterUser = (account: Omit<UserAccount, 'id' | 'role'>): UserAccount => {
    const created: UserAccount = {
      ...account,
      id: `usr-${Date.now()}`,
      role: 'passenger',
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, created],
    }));
    return created;
  };

  const handleSignOut = () => {
    setState((prev) => ({ ...prev, session: null }));
    if (currentView === 'admin') {
      setCurrentView('auth');
    }
  };

  const handleAddBus = (bus: Bus) => {
    setState((prev) => ({
      ...prev,
      buses: [bus, ...prev.buses],
    }));
  };

  const handleDeleteBus = (busId: string) => {
    setState((prev) => ({
      ...prev,
      buses: prev.buses.filter((b) => b.id !== busId),
    }));
  };

  const handleToggleBusStatus = (busId: string) => {
    setState((prev) => ({
      ...prev,
      buses: prev.buses.map((b) =>
        b.id === busId ? { ...b, status: cycleBusStatus(b.status) } : b
      ),
    }));
  };

  const handleAddRoute = (route: RouteStop) => {
    setState((prev) => ({
      ...prev,
      routes: [route, ...prev.routes],
    }));
  };

  const handleToggleDriverShift = (driverId: string) => {
    setState((prev) => ({
      ...prev,
      drivers: prev.drivers.map((d) =>
        d.id === driverId ? { ...d, shiftStatus: cycleShiftStatus(d.shiftStatus) } : d
      ),
    }));
  };

  if (currentView === 'auth') {
    return (
      <LoginRegisterPage
        users={state.users}
        onSignInSuccess={handleSignInSuccess}
        onRegisterUser={handleRegisterUser}
        onBackToSearch={() => setCurrentView('search')}
      />
    );
  }

  if (currentView === 'admin') {
    return (
      <AdminDashboardPage
        state={state}
        onAddBus={handleAddBus}
        onDeleteBus={handleDeleteBus}
        onToggleBusStatus={handleToggleBusStatus}
        onAddRoute={handleAddRoute}
        onToggleDriverShift={handleToggleDriverShift}
        onViewPassengerSite={() => setCurrentView('search')}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF9] text-[#191C1C]">
      <Navbar
        currentView={currentView}
        onNavigate={(view) => {
          setCurrentView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        session={state.session}
        onSignOut={handleSignOut}
      />

      {currentView === 'search' ? (
        <BusSearchPage
          state={state}
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          onSelectBus={handleSelectBus}
        />
      ) : (
        <SeatBookingPage
          state={state}
          selectedBusId={selectedBusId}
          selectedDate={selectedDate}
          onSelectBusChange={setSelectedBusId}
          onDateChange={setSelectedDate}
          onConfirmBooking={handleConfirmBooking}
          onCancelBooking={handleCancelBooking}
          onBackToSearch={() => setCurrentView('search')}
        />
      )}

      <footer className="bg-[#F2F4F3] border-t border-[#BFC8C8] py-6">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-[12px] leading-[16px] text-[#3F4948]">
            Wayline Transit Operations · Smart Bus Ticket Booking &amp; Fleet Management
          </p>
          <div className="flex items-center gap-4 text-[12px] text-[#3F4948]">
            <button
              type="button"
              onClick={() => setCurrentView('search')}
              className="hover:text-[#191C1C] cursor-pointer"
            >
              Schedules
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('booking')}
              className="hover:text-[#191C1C] cursor-pointer"
            >
              My Bookings
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('admin')}
              className="hover:text-[#191C1C] cursor-pointer"
            >
              Operations
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
