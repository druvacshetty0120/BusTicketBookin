import { useEffect, useMemo, useState } from 'react';
import { Armchair, ArrowLeft, Check, Copy } from 'lucide-react';
import {
  formatDisplayDate,
  formatINR,
  getOccupiedSeats,
  paymentMethodLabel,
  TransitState,
} from '../store/transitStore';
import { Booking, PaymentMethod } from '../types';

interface SeatBookingPageProps {
  state: TransitState;
  selectedBusId: string;
  selectedDate: string;
  onSelectBusChange: (busId: string) => void;
  onDateChange: (date: string) => void;
  onConfirmBooking: (params: {
    busId: string;
    date: string;
    seats: string[];
    passengerName: string;
    paymentMethod: PaymentMethod;
  }) => Booking;
  onCancelBooking: (bookingId: string) => void;
  onBackToSearch: () => void;
}

type HistoryFilter = 'ALL' | 'CONFIRMED' | 'CANCELLED';

export function SeatBookingPage({
  state,
  selectedBusId,
  selectedDate,
  onSelectBusChange,
  onDateChange,
  onConfirmBooking,
  onCancelBooking,
  onBackToSearch,
}: SeatBookingPageProps) {
  const activeBuses = useMemo(
    () => state.buses.filter((b) => b.status === 'ACTIVE'),
    [state.buses]
  );

  const bus = useMemo(() => {
    return (
      activeBuses.find((b) => b.id === selectedBusId) ??
      state.buses.find((b) => b.id === selectedBusId) ??
      activeBuses[0] ??
      state.buses[0]
    );
  }, [activeBuses, state.buses, selectedBusId]);

  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [passengerName, setPassengerName] = useState<string>(
    state.session?.name ?? ''
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [seatAlert, setSeatAlert] = useState<string | null>(null);
  const [confirmedTicket, setConfirmedTicket] = useState<Booking | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('ALL');

  useEffect(() => {
    setSelectedSeats([]);
    setSeatAlert(null);
  }, [bus?.id, selectedDate]);

  useEffect(() => {
    if (state.session?.name && !passengerName) {
      setPassengerName(state.session.name);
    }
  }, [state.session?.name, passengerName]);

  if (!bus) {
    return (
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        <div className="rounded-md border border-[#BFC8C8] bg-[#FFFFFF] p-8 text-center">
          <p className="text-[16px] font-semibold text-[#191C1C]">No coaches available.</p>
          <button
            type="button"
            onClick={onBackToSearch}
            className="mt-4 px-4 py-2 rounded bg-[#004343] text-[#FFFFFF] text-[14px] font-semibold cursor-pointer"
          >
            Return to Search
          </button>
        </div>
      </main>
    );
  }

  const occupiedList = getOccupiedSeats(state, bus.id, selectedDate);
  const occupiedSet = new Set(occupiedList);
  const selectedSet = new Set(selectedSeats);
  const totalRows = Math.max(6, Math.ceil(bus.totalSeats / 4));
  const sortedSelected = [...selectedSeats].sort();
  const totalAmount = sortedSelected.length * bus.price;

  const handleSeatClick = (seatId: string) => {
    if (occupiedSet.has(seatId)) {
      setSeatAlert(`Seat ${seatId} is already occupied and cannot be booked.`);
      return;
    }
    setSeatAlert(null);
    setSelectedSeats((prev) =>
      prev.includes(seatId) ? prev.filter((s) => s !== seatId) : [...prev, seatId]
    );
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (sortedSelected.length === 0) return;
    const cleanName = passengerName.trim() || 'Passenger';
    const created = onConfirmBooking({
      busId: bus.id,
      date: selectedDate,
      seats: sortedSelected,
      passengerName: cleanName,
      paymentMethod,
    });
    setConfirmedTicket(created);
    setSelectedSeats([]);
    setSeatAlert(null);
  };

  const handleCopyTicket = (id: string) => {
    navigator.clipboard?.writeText(id).catch(() => undefined);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const filteredBookings = state.bookings.filter((b) => {
    if (historyFilter === 'ALL') return true;
    return b.status === historyFilter;
  });

  const cols = ['A', 'B', '', 'C', 'D'];

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
      {/* Trip Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#BFC8C8] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <button
              type="button"
              onClick={onBackToSearch}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#004343] hover:underline mr-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              All Coaches
            </button>
            <span className="font-mono text-[12px] leading-[16px] font-medium px-2 py-0.5 rounded bg-[#CBE5E4] text-[#4F6767]">
              {bus.id}
            </span>
            <span className="text-[12px] leading-[16px] text-[#3F4948]">
              {bus.name} · {formatDisplayDate(selectedDate)}
            </span>
          </div>
          <h1 className="font-headline text-[32px] leading-[38px] tracking-[-0.25px] text-[#191C1C]">
            Select Your Seats
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <label className="flex flex-col gap-0.5">
            <span className="text-[11px] font-semibold text-[#3F4948]">Coach</span>
            <select
              value={bus.id}
              onChange={(e) => onSelectBusChange(e.target.value)}
              className="rounded border border-[#BFC8C8] bg-[#FFFFFF] px-2.5 py-1.5 text-[13px] font-medium text-[#191C1C] focus:outline-none focus:border-[#004343]"
            >
              {activeBuses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id} · {b.source} → {b.dest}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-0.5">
            <span className="text-[11px] font-semibold text-[#3F4948]">Journey Date</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="rounded border border-[#BFC8C8] bg-[#FFFFFF] px-2.5 py-1.5 text-[13px] font-medium text-[#191C1C] focus:outline-none focus:border-[#004343]"
            />
          </label>
          <div>
            <p className="text-[12px] leading-[16px] font-semibold text-[#3F4948]">Route</p>
            <p className="text-[16px] leading-[22px] font-semibold text-[#191C1C]">
              {bus.source} → {bus.dest}
            </p>
          </div>
          <div>
            <p className="text-[12px] leading-[16px] font-semibold text-[#3F4948]">Departure</p>
            <p className="font-mono text-[18px] leading-[24px] font-semibold text-[#004343] tabular-nums">
              {bus.dep}
            </p>
          </div>
        </div>
      </div>

      {/* Seat Map & Checkout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Seat Deck */}
        <section className="lg:col-span-7 rounded-md bg-[#FFFFFF] border border-[#BFC8C8] p-6 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[18px] leading-[24px] font-semibold text-[#191C1C]">
              Coach Deck Layout (2+2)
            </h2>
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] font-semibold text-[#3F4948]">
                <span className="w-4 h-4 rounded-sm border border-[#BFC8C8] bg-[#FFFFFF] inline-block" />
                Available
              </span>
              <span className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] font-semibold text-[#3F4948]">
                <span className="w-4 h-4 rounded-sm bg-[#004343] inline-block" />
                Selected
              </span>
              <span className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] font-semibold text-[#3F4948]">
                <span className="w-4 h-4 rounded-sm bg-[#E1E3E2] inline-block" />
                Occupied
              </span>
            </div>
          </div>

          <div className="rounded bg-[#F2F4F3] border border-[#BFC8C8] p-6">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#BFC8C8]">
              <span className="text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-[#3F4948]">
                FRONT DOOR
              </span>
              <span className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-[#3F4948]">
                <Armchair className="w-[18px] h-[18px]" aria-hidden="true" />
                DRIVER
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2 max-w-md mx-auto">
              {Array.from({ length: totalRows }, (_, rowIdx) => {
                const row = rowIdx + 1;
                return cols.map((col, colIdx) => {
                  if (col === '') {
                    return (
                      <div
                        key={`aisle-${row}-${colIdx}`}
                        className="flex items-center justify-center font-mono text-[12px] text-[#3F4948] tabular-nums"
                      >
                        {row}
                      </div>
                    );
                  }
                  const seatId = `${row}${col}`;
                  const isOccupied = occupiedSet.has(seatId);
                  const isSelected = selectedSet.has(seatId);

                  return (
                    <button
                      key={seatId}
                      type="button"
                      onClick={() => handleSeatClick(seatId)}
                      aria-label={`Seat ${seatId} ${
                        isOccupied ? 'occupied' : isSelected ? 'selected' : 'available'
                      }`}
                      className={`py-2.5 rounded-sm font-mono text-[12px] leading-[16px] transition-colors duration-100 cursor-pointer ${
                        isOccupied
                          ? 'bg-[#E1E3E2] text-[#3F4948] cursor-not-allowed line-through'
                          : isSelected
                            ? 'bg-[#004343] text-[#FFFFFF] font-semibold'
                            : 'border border-[#BFC8C8] bg-[#FFFFFF] text-[#191C1C] hover:border-[#004343]'
                      }`}
                    >
                      {seatId}
                    </button>
                  );
                });
              })}
            </div>
          </div>

          {seatAlert && (
            <div
              role="alert"
              className="rounded bg-[#FFDAD6] text-[#93000A] px-4 py-2.5 text-[14px] leading-[20px]"
            >
              {seatAlert}
            </div>
          )}
        </section>

        {/* Booking Summary & Payment */}
        <aside className="lg:col-span-5 rounded-md bg-[#FFFFFF] border border-[#BFC8C8] p-6 flex flex-col gap-4">
          <h2 className="text-[18px] leading-[24px] font-semibold text-[#191C1C]">
            Booking Summary
          </h2>

          <div className="rounded bg-[#F2F4F3] p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[14px] leading-[20px] text-[#3F4948]">Selected Seats</span>
              <span className="font-mono text-[14px] leading-[20px] font-medium text-[#191C1C]">
                {sortedSelected.length > 0 ? sortedSelected.join(', ') : 'None'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[14px] leading-[20px] text-[#3F4948]">Fare per Seat</span>
              <span className="font-mono text-[14px] leading-[20px] font-medium text-[#191C1C] tabular-nums">
                {formatINR(bus.price)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#BFC8C8]">
              <span className="text-[16px] leading-[22px] font-semibold text-[#191C1C]">
                Total Amount
              </span>
              <span className="font-mono text-[18px] leading-[24px] font-semibold text-[#004343] tabular-nums">
                {formatINR(totalAmount)}
              </span>
            </div>
          </div>

          <form onSubmit={handleBookingSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] leading-[16px] font-semibold text-[#191C1C]">
                Passenger Name
              </span>
              <input
                type="text"
                required
                value={passengerName}
                onChange={(e) => setPassengerName(e.target.value)}
                placeholder="Ananya Sharma"
                className="w-full rounded border border-[#BFC8C8] bg-[#FFFFFF] px-3 py-2 text-[14px] leading-[20px] text-[#191C1C] focus:outline-none focus:border-[#004343] focus:ring-1 focus:ring-[#004343]"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] leading-[16px] font-semibold text-[#191C1C]">
                Payment Method
              </span>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full rounded border border-[#BFC8C8] bg-[#FFFFFF] px-3 py-2 text-[14px] leading-[20px] text-[#191C1C] focus:outline-none focus:border-[#004343] focus:ring-1 focus:ring-[#004343]"
              >
                <option value="UPI">UPI (PhonePe / GPay / BHIM)</option>
                <option value="CARD">Credit / Debit Card (Instant)</option>
                <option value="NET_BANKING">Net Banking</option>
              </select>
            </label>

            <button
              type="submit"
              disabled={sortedSelected.length === 0}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-[#004343] text-[#FFFFFF] hover:bg-[#0F5C5C] transition-colors duration-100 disabled:bg-[#E1E3E2] disabled:text-[#3F4948] disabled:cursor-not-allowed cursor-pointer"
            >
              <span className="text-[14px] leading-[20px] font-semibold">Confirm Booking</span>
            </button>
          </form>

          {confirmedTicket && (
            <div className="rounded-md border border-[#004343] bg-[#CBE5E4] p-4 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14px] leading-[20px] font-semibold text-[#191C1C]">
                  Ticket Confirmed
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyTicket(confirmedTicket.id)}
                  className="inline-flex items-center gap-1 font-mono text-[14px] font-semibold text-[#004343] tabular-nums hover:underline cursor-pointer"
                >
                  <span>#{confirmedTicket.id}</span>
                  {copiedId === confirmedTicket.id ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
              <p className="text-[12px] leading-[16px] text-[#191C1C]">
                {confirmedTicket.passenger} · Seats: {confirmedTicket.seats.join(', ')} · Paid{' '}
                {formatINR(confirmedTicket.total)} (
                {paymentMethodLabel(confirmedTicket.paymentMethod)})
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* Booking History & Cancellation Table */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-[24px] leading-[30px] text-[#191C1C]">
              Booking History
            </h2>
            <span className="text-[12px] leading-[16px] text-[#3F4948]">
              Cancel confirmed tickets anytime before departure
            </span>
          </div>

          <div
            role="group"
            aria-label="Filter booking history"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#ECEEED] border border-[#BFC8C8] self-start"
          >
            {(['ALL', 'CONFIRMED', 'CANCELLED'] as HistoryFilter[]).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setHistoryFilter(status)}
                className={`px-3 py-1 rounded-md text-[12px] font-semibold transition-colors duration-100 whitespace-nowrap cursor-pointer ${
                  historyFilter === status
                    ? 'bg-[#FFFFFF] text-[#191C1C] shadow-xs'
                    : 'text-[#3F4948] hover:text-[#191C1C]'
                }`}
              >
                {status === 'ALL' ? 'All' : status === 'CONFIRMED' ? 'Confirmed' : 'Cancelled'}
              </button>
            ))}
          </div>
        </div>

        <div className="w-full overflow-x-auto rounded-md border border-[#BFC8C8] bg-[#FFFFFF]">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#F2F4F3] border-b border-[#BFC8C8]">
              <tr>
                <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                  Booking ID
                </th>
                <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                  Passenger
                </th>
                <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                  Route &amp; Coach
                </th>
                <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                  Seats
                </th>
                <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                  Total
                </th>
                <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                  Status
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right text-[12px] font-semibold text-[#3F4948]"
                >
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#BFC8C8]">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[14px] text-[#3F4948]">
                    No bookings in this view yet. Select seats above to confirm your first ticket.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((item) => {
                  const isConfirmed = item.status === 'CONFIRMED';
                  return (
                    <tr key={item.id} className="hover:bg-[#F8FAF9]">
                      <td className="px-4 py-3.5 font-mono text-[14px] font-medium text-[#004343] tabular-nums whitespace-nowrap">
                        #{item.id}
                      </td>
                      <td className="px-4 py-3.5 text-[14px] text-[#191C1C]">
                        {item.passenger}
                      </td>
                      <td className="px-4 py-3.5 text-[14px] text-[#3F4948]">
                        <span>{item.routeLabel}</span>
                        <span className="ml-2 text-[12px] text-[#6F7978]">
                          · {formatDisplayDate(item.date)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[14px] font-medium text-[#191C1C]">
                        {item.seats.join(', ')}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[14px] font-medium text-[#191C1C] tabular-nums">
                        {formatINR(item.total)}
                      </td>
                      <td className="px-4 py-3.5">
                        {isConfirmed ? (
                          <span className="inline-flex px-2.5 py-0.5 rounded bg-[#CBE5E4] text-[#4F6767] text-[12px] font-semibold">
                            Confirmed
                          </span>
                        ) : (
                          <span className="inline-flex px-2.5 py-0.5 rounded bg-[#FFDAD6] text-[#93000A] text-[12px] font-semibold">
                            Cancelled
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        {isConfirmed ? (
                          <button
                            type="button"
                            onClick={() => onCancelBooking(item.id)}
                            className="px-3 py-1 rounded bg-[#BA1A1A] text-[#FFFFFF] text-[12px] font-semibold hover:opacity-90 transition-opacity duration-100 cursor-pointer"
                          >
                            Cancel Ticket
                          </button>
                        ) : (
                          <span className="text-[12px] text-[#3F4948]">Refunded</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
