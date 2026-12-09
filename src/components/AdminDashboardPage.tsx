import { useMemo, useState } from 'react';
import {
  BadgeCheck,
  BarChart3,
  BusFront,
  Plus,
  Route,
} from 'lucide-react';
import {
  formatDisplayDate,
  formatINR,
  INDIA_STATES_AND_CITIES,
  TransitState,
} from '../store/transitStore';
import { Bus, CoachType, RouteStop } from '../types';

interface AdminDashboardPageProps {
  state: TransitState;
  onAddBus: (bus: Bus) => void;
  onDeleteBus: (busId: string) => void;
  onToggleBusStatus: (busId: string) => void;
  onAddRoute: (route: RouteStop) => void;
  onToggleDriverShift: (driverId: string) => void;
  onViewPassengerSite: () => void;
  onSignOut: () => void;
}

type AdminTab = 'fleet' | 'routes' | 'drivers' | 'reports';

export function AdminDashboardPage({
  state,
  onAddBus,
  onDeleteBus,
  onToggleBusStatus,
  onAddRoute,
  onToggleDriverShift,
  onViewPassengerSite,
  onSignOut,
}: AdminDashboardPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('fleet');
  const [showAddBus, setShowAddBus] = useState(false);
  const [showAddRoute, setShowAddRoute] = useState(false);

  // Add bus form state
  const [busCode, setBusCode] = useState('');
  const [busModel, setBusModel] = useState('');
  const [busType, setBusType] = useState<CoachType>('AC Sleeper');
  const [busSeats, setBusSeats] = useState(40);
  const [busRouteId, setBusRouteId] = useState(state.routes[0]?.id ?? 'RT-101');
  const [busDeparture, setBusDeparture] = useState('09:30 AM');
  const [busError, setBusError] = useState<string | null>(null);

  // Add route form state
  const [routeId, setRouteId] = useState('');
  const [routeSource, setRouteSource] = useState('Kochi, Kerala');
  const [routeDest, setRouteDest] = useState('Coimbatore, Tamil Nadu');
  const [routeStops, setRouteStops] = useState('');
  const [routeDistance, setRouteDistance] = useState(190);
  const [routeFare, setRouteFare] = useState(550);

  const metrics = useMemo(() => {
    const confirmedBookings = state.bookings.filter((b) => b.status === 'CONFIRMED');
    const cancelledBookings = state.bookings.filter((b) => b.status === 'CANCELLED');
    const liveRevenue = confirmedBookings.reduce((sum, b) => sum + b.total, 0);
    const activeBusCount = state.buses.filter((b) => b.status === 'ACTIVE').length;
    const totalStopsCount = state.routes.reduce(
      (sum, r) => sum + r.stops.split(',').filter((s) => s.trim()).length + 2,
      0
    );
    const cancelRate =
      state.bookings.length > 0
        ? ((cancelledBookings.length / state.bookings.length) * 100).toFixed(1)
        : '0.0';

    return {
      totalBookings: 1283 + confirmedBookings.length,
      availableBuses: activeBusCount,
      totalFleet: state.buses.length,
      activeRoutes: state.routes.length,
      totalStops: totalStopsCount,
      ticketRevenue: 148300 + liveRevenue,
      liveConfirmedCount: confirmedBookings.length,
      cancelRate,
    };
  }, [state.bookings, state.buses, state.routes]);

  const handleAddBusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = busCode.trim().toUpperCase();
    if (!cleanCode || !busModel.trim()) return;
    if (state.buses.some((b) => b.id.toUpperCase() === cleanCode)) {
      setBusError(`Bus code ${cleanCode} already exists in the fleet.`);
      return;
    }

    const matchedRoute = state.routes.find((r) => r.id === busRouteId) ?? state.routes[0];
    const sourceCity = matchedRoute?.source ?? 'Bengaluru, Karnataka';
    const destCity = matchedRoute?.dest ?? 'Chennai, Tamil Nadu';
    const fare = matchedRoute?.baseFare ?? 850.0;

    onAddBus({
      id: cleanCode,
      name: busModel.trim(),
      type: busType,
      source: sourceCity,
      dest: destCity,
      dep: busDeparture.trim() || '09:30 AM',
      arr: '03:45 PM',
      duration: '6h 15m',
      gate: `BAY 0${(state.buses.length % 8) + 1}`,
      price: fare,
      totalSeats: Number(busSeats) || 40,
      amenities:
        busType === 'AC Sleeper'
          ? 'Lie-Flat · Wi-Fi · Power'
          : busType === 'Luxury Coach'
            ? 'Extra Legroom · Wi-Fi'
            : 'Wi-Fi · AC · USB-C',
      status: 'ACTIVE',
    });

    setBusCode('');
    setBusModel('');
    setBusSeats(40);
    setBusError(null);
    setShowAddBus(false);
    setActiveTab('fleet');
  };

  const handleAddRouteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = routeId.trim().toUpperCase();
    if (!cleanId || !routeSource.trim() || !routeDest.trim()) return;
    onAddRoute({
      id: cleanId,
      corridor: `${routeSource.trim()} → ${routeDest.trim()}`,
      source: routeSource.trim(),
      dest: routeDest.trim(),
      stops: routeStops.trim() || 'Direct Express',
      distanceKm: Number(routeDistance) || 300,
      baseFare: Number(routeFare) || 550,
    });
    setRouteId('');
    setRouteStops('');
    setShowAddRoute(false);
  };

  const navItems: { id: AdminTab; label: string; icon: typeof BusFront }[] = [
    { id: 'fleet', label: 'Fleet & Buses', icon: BusFront },
    { id: 'routes', label: 'Routes & Stops', icon: Route },
    { id: 'drivers', label: 'Drivers & Schedules', icon: BadgeCheck },
    { id: 'reports', label: 'Booking Reports', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F8FAF9]">
      {/* Admin Sidebar */}
      <aside className="lg:w-64 bg-[#FFFFFF] border-b lg:border-b-0 lg:border-r border-[#BFC8C8] p-6 flex flex-col justify-between gap-6 shrink-0">
        <div className="flex flex-col gap-6">
          <button
            type="button"
            onClick={onViewPassengerSite}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <span className="w-9 h-9 rounded bg-[#004343] text-[#FFFFFF] flex items-center justify-center shrink-0">
              <BusFront className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-headline text-[20px] leading-none text-[#191C1C]">Wayline</p>
              <p className="text-[12px] leading-[16px] font-semibold text-[#004343] mt-0.5">
                Admin Ops · India
              </p>
            </div>
          </button>

          <nav aria-label="Admin sections" className="flex flex-row lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded text-[14px] leading-[20px] font-semibold text-left whitespace-nowrap shrink-0 transition-colors duration-100 cursor-pointer ${
                    isActive
                      ? 'bg-[#CBE5E4] text-[#4F6767]'
                      : 'text-[#3F4948] hover:bg-[#ECEEED] hover:text-[#191C1C]'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-1.5 pt-4 border-t border-[#BFC8C8]">
          <button
            type="button"
            onClick={onViewPassengerSite}
            className="text-left text-[12px] font-semibold text-[#004343] hover:underline cursor-pointer"
          >
            View Passenger Site →
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="text-left text-[12px] text-[#3F4948] hover:text-[#191C1C] cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Dashboard Content */}
      <main className="flex-1 p-6 md:p-8 flex flex-col gap-8">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-[32px] leading-[38px] tracking-[-0.25px] text-[#191C1C]">
              Transportation Operations
            </h1>
            <p className="text-[14px] leading-[20px] text-[#3F4948]">
              Real-time India fleet availability, interstate route assignments, and ticket revenue.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onViewPassengerSite}
              className="lg:hidden px-3 py-2 rounded border border-[#BFC8C8] bg-[#FFFFFF] text-[13px] font-semibold text-[#191C1C] whitespace-nowrap cursor-pointer"
            >
              Passenger Site
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAddBus((prev) => !prev);
                setBusError(null);
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-[#004343] text-[#FFFFFF] hover:bg-[#0F5C5C] transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
              <span className="text-[14px] leading-[20px] font-semibold">Add Bus</span>
            </button>
          </div>
        </header>

        {/* KPI Metric Row */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <article className="rounded-md bg-[#FFFFFF] border border-[#BFC8C8] p-6 flex flex-col gap-1">
            <span className="text-[12px] leading-[16px] font-semibold text-[#3F4948]">
              Total Bookings
            </span>
            <span className="font-headline text-[32px] leading-[38px] text-[#004343] tabular-nums">
              {metrics.totalBookings.toLocaleString('en-IN')}
            </span>
            <span className="text-[12px] leading-[16px] text-[#15803D]">
              +14% vs last week
            </span>
          </article>

          <article className="rounded-md bg-[#FFFFFF] border border-[#BFC8C8] p-6 flex flex-col gap-1">
            <span className="text-[12px] leading-[16px] font-semibold text-[#3F4948]">
              Available Buses
            </span>
            <span className="font-headline text-[32px] leading-[38px] text-[#191C1C] tabular-nums">
              {metrics.availableBuses}
            </span>
            <span className="text-[12px] leading-[16px] text-[#3F4948] tabular-nums">
              Out of {metrics.totalFleet} total fleet
            </span>
          </article>

          <article className="rounded-md bg-[#FFFFFF] border border-[#BFC8C8] p-6 flex flex-col gap-1">
            <span className="text-[12px] leading-[16px] font-semibold text-[#3F4948]">
              Active Routes
            </span>
            <span className="font-headline text-[32px] leading-[38px] text-[#191C1C] tabular-nums">
              {metrics.activeRoutes}
            </span>
            <span className="text-[12px] leading-[16px] text-[#3F4948] tabular-nums">
              {metrics.totalStops} scheduled stops
            </span>
          </article>

          <article className="rounded-md bg-[#FFFFFF] border border-[#BFC8C8] p-6 flex flex-col gap-1">
            <span className="text-[12px] leading-[16px] font-semibold text-[#3F4948]">
              Ticket Revenue
            </span>
            <span className="font-headline text-[32px] leading-[38px] text-[#004343] tabular-nums">
              {formatINR(metrics.ticketRevenue, false)}
            </span>
            <span className="text-[12px] leading-[16px] text-[#15803D]">
              96.4% on-time rate
            </span>
          </article>
        </section>

        {/* Add Bus Form Drawer */}
        {showAddBus && (
          <form
            onSubmit={handleAddBusSubmit}
            className="rounded-md bg-[#FFFFFF] border border-[#004343] p-6 flex flex-col gap-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-[#191C1C]">Bus Code</span>
                <input
                  type="text"
                  required
                  value={busCode}
                  onChange={(e) => setBusCode(e.target.value)}
                  placeholder="WL-805"
                  className="rounded border border-[#BFC8C8] px-3 py-2 text-[14px] text-[#191C1C] focus:outline-none focus:border-[#004343]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-[#191C1C]">Model / Name</span>
                <input
                  type="text"
                  required
                  value={busModel}
                  onChange={(e) => setBusModel(e.target.value)}
                  placeholder="Volvo 9600"
                  className="rounded border border-[#BFC8C8] px-3 py-2 text-[14px] text-[#191C1C] focus:outline-none focus:border-[#004343]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-[#191C1C]">Coach Type</span>
                <select
                  value={busType}
                  onChange={(e) => setBusType(e.target.value as CoachType)}
                  className="rounded border border-[#BFC8C8] px-3 py-2 text-[14px] text-[#191C1C] focus:outline-none focus:border-[#004343]"
                >
                  <option value="AC Sleeper">AC Sleeper</option>
                  <option value="Express Seater">Express Seater</option>
                  <option value="Luxury Coach">Luxury Coach</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-[#191C1C]">Assigned Route</span>
                <select
                  value={busRouteId}
                  onChange={(e) => setBusRouteId(e.target.value)}
                  className="rounded border border-[#BFC8C8] px-3 py-2 text-[14px] text-[#191C1C] focus:outline-none focus:border-[#004343]"
                >
                  {state.routes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.corridor}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-[#191C1C]">Seats</span>
                  <input
                    type="number"
                    min={16}
                    max={60}
                    required
                    value={busSeats}
                    onChange={(e) => setBusSeats(Number(e.target.value))}
                    className="rounded border border-[#BFC8C8] px-3 py-2 text-[14px] text-[#191C1C] focus:outline-none focus:border-[#004343]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-[#191C1C]">Departure</span>
                  <input
                    type="text"
                    required
                    value={busDeparture}
                    onChange={(e) => setBusDeparture(e.target.value)}
                    placeholder="09:30 AM"
                    className="rounded border border-[#BFC8C8] px-3 py-2 text-[14px] text-[#191C1C] focus:outline-none focus:border-[#004343]"
                  />
                </label>
              </div>

              <button
                type="submit"
                className="py-2.5 px-4 rounded bg-[#004343] text-[#FFFFFF] hover:bg-[#0F5C5C] text-[14px] font-semibold cursor-pointer"
              >
                Save Bus
              </button>
            </div>
            {busError && (
              <p className="text-[12px] text-[#93000A] bg-[#FFDAD6] px-3 py-2 rounded">
                {busError}
              </p>
            )}
          </form>
        )}

        {/* Tab Panel: Fleet & Buses */}
        {activeTab === 'fleet' && (
          <section className="flex flex-col gap-4">
            <h2 className="font-headline text-[20px] leading-[26px] text-[#191C1C]">
              Fleet Management
            </h2>
            <div className="w-full overflow-x-auto rounded-md border border-[#BFC8C8] bg-[#FFFFFF]">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#F2F4F3] border-b border-[#BFC8C8]">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Bus Code
                    </th>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Model
                    </th>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Type
                    </th>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Capacity
                    </th>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Assigned Route
                    </th>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Status
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-right text-[12px] font-semibold text-[#3F4948]"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#BFC8C8]">
                  {state.buses.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-[14px] text-[#3F4948]">
                        No buses in fleet. Click Add Bus above to register a coach.
                      </td>
                    </tr>
                  ) : (
                    state.buses.map((bus) => {
                      const isActive = bus.status === 'ACTIVE';
                      return (
                        <tr key={bus.id} className="hover:bg-[#F8FAF9]">
                          <td className="px-4 py-3.5 font-mono text-[14px] font-medium text-[#004343]">
                            {bus.id}
                          </td>
                          <td className="px-4 py-3.5 text-[14px] text-[#191C1C]">{bus.name}</td>
                          <td className="px-4 py-3.5 text-[14px] text-[#3F4948]">{bus.type}</td>
                          <td className="px-4 py-3.5 font-mono text-[14px] font-medium tabular-nums">
                            {bus.totalSeats} seats
                          </td>
                          <td className="px-4 py-3.5 text-[14px] text-[#191C1C]">
                            {bus.source} → {bus.dest}
                          </td>
                          <td className="px-4 py-3.5">
                            <button
                              type="button"
                              onClick={() => onToggleBusStatus(bus.id)}
                              title="Click to toggle bus status"
                              className={`px-2.5 py-0.5 rounded text-[12px] font-semibold cursor-pointer ${
                                isActive
                                  ? 'bg-[#CBE5E4] text-[#4F6767]'
                                  : 'bg-[#B45309] text-[#FFFFFF]'
                              }`}
                            >
                              {isActive ? 'Active' : 'Maintenance'}
                            </button>
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => onDeleteBus(bus.id)}
                              className="px-3 py-1 rounded bg-[#FFDAD6] text-[#93000A] text-[12px] font-semibold hover:opacity-90 cursor-pointer"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Tab Panel: Routes & Stops */}
        {activeTab === 'routes' && (
          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-headline text-[20px] leading-[26px] text-[#191C1C]">
                India Interstate Routes &amp; Stops
              </h2>
              <button
                type="button"
                onClick={() => setShowAddRoute((prev) => !prev)}
                className="px-3 py-1.5 rounded border border-[#BFC8C8] bg-[#FFFFFF] hover:bg-[#ECEEED] text-[12px] font-semibold text-[#191C1C] cursor-pointer"
              >
                {showAddRoute ? 'Close Form' : '+ New Route'}
              </button>
            </div>

            {showAddRoute && (
              <form
                onSubmit={handleAddRouteSubmit}
                className="rounded-md bg-[#FFFFFF] border border-[#004343] p-4 grid grid-cols-1 md:grid-cols-6 gap-3 items-end"
              >
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-[#191C1C]">Route ID</span>
                  <input
                    type="text"
                    required
                    value={routeId}
                    onChange={(e) => setRouteId(e.target.value)}
                    placeholder="RT-710"
                    className="rounded border border-[#BFC8C8] px-3 py-2 text-[14px]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-[#191C1C]">Origin (City, State)</span>
                  <select
                    value={routeSource}
                    onChange={(e) => setRouteSource(e.target.value)}
                    className="rounded border border-[#BFC8C8] bg-[#FFFFFF] px-3 py-2 text-[14px]"
                  >
                    {INDIA_STATES_AND_CITIES.map((group) => (
                      <optgroup key={group.state} label={group.state}>
                        {group.cities.map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-[#191C1C]">Destination (City, State)</span>
                  <select
                    value={routeDest}
                    onChange={(e) => setRouteDest(e.target.value)}
                    className="rounded border border-[#BFC8C8] bg-[#FFFFFF] px-3 py-2 text-[14px]"
                  >
                    {INDIA_STATES_AND_CITIES.map((group) => (
                      <optgroup key={group.state} label={group.state}>
                        {group.cities.map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-[#191C1C]">Intermediate Stops</span>
                  <input
                    type="text"
                    value={routeStops}
                    onChange={(e) => setRouteStops(e.target.value)}
                    placeholder="Thrissur, Palakkad"
                    className="rounded border border-[#BFC8C8] px-3 py-2 text-[14px]"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold text-[#191C1C]">km</span>
                    <input
                      type="number"
                      min={20}
                      value={routeDistance}
                      onChange={(e) => setRouteDistance(Number(e.target.value))}
                      className="rounded border border-[#BFC8C8] px-2.5 py-2 text-[14px]"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold text-[#191C1C]">Fare (₹)</span>
                    <input
                      type="number"
                      min={100}
                      value={routeFare}
                      onChange={(e) => setRouteFare(Number(e.target.value))}
                      className="rounded border border-[#BFC8C8] px-2.5 py-2 text-[14px]"
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="py-2 px-4 rounded bg-[#004343] text-[#FFFFFF] text-[13px] font-semibold cursor-pointer"
                >
                  Save Route
                </button>
              </form>
            )}

            <div className="w-full overflow-x-auto rounded-md border border-[#BFC8C8] bg-[#FFFFFF]">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#F2F4F3] border-b border-[#BFC8C8]">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Route ID
                    </th>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Corridor
                    </th>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Intermediate Stops
                    </th>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Distance
                    </th>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Base Fare
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#BFC8C8]">
                  {state.routes.map((route) => (
                    <tr key={route.id} className="hover:bg-[#F8FAF9]">
                      <td className="px-4 py-3.5 font-mono text-[14px] font-medium text-[#004343]">
                        {route.id}
                      </td>
                      <td className="px-4 py-3.5 text-[14px] text-[#191C1C]">{route.corridor}</td>
                      <td className="px-4 py-3.5 text-[12px] text-[#3F4948]">{route.stops}</td>
                      <td className="px-4 py-3.5 font-mono text-[14px] font-medium tabular-nums">
                        {route.distanceKm} km
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[14px] font-medium tabular-nums">
                        {formatINR(route.baseFare)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Tab Panel: Drivers & Schedules */}
        {activeTab === 'drivers' && (
          <section className="flex flex-col gap-4">
            <h2 className="font-headline text-[20px] leading-[26px] text-[#191C1C]">
              Driver Assignments &amp; Schedules
            </h2>
            <div className="w-full overflow-x-auto rounded-md border border-[#BFC8C8] bg-[#FFFFFF]">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#F2F4F3] border-b border-[#BFC8C8]">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Driver
                    </th>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      License ID
                    </th>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Assigned Coach
                    </th>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Departure
                    </th>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Shift Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#BFC8C8]">
                  {state.drivers.map((driver) => (
                    <tr key={driver.id} className="hover:bg-[#F8FAF9]">
                      <td className="px-4 py-3.5 text-[14px] text-[#191C1C]">{driver.name}</td>
                      <td className="px-4 py-3.5 font-mono text-[14px] text-[#3F4948]">
                        {driver.licenseId}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[14px] font-medium text-[#004343]">
                        {driver.assignedCoach}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[14px] tabular-nums">
                        {driver.departure}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => onToggleDriverShift(driver.id)}
                          title="Click to cycle shift status"
                          className={`px-2.5 py-0.5 rounded text-[12px] font-semibold cursor-pointer ${
                            driver.shiftStatus === 'Off Duty'
                              ? 'bg-[#ECEEED] text-[#3F4948]'
                              : 'bg-[#CBE5E4] text-[#4F6767]'
                          }`}
                        >
                          {driver.shiftStatus}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Tab Panel: Booking Reports */}
        {activeTab === 'reports' && (
          <section className="flex flex-col gap-6">
            <h2 className="font-headline text-[20px] leading-[26px] text-[#191C1C]">
              Transportation Statistics &amp; Booking Reports
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-md bg-[#FFFFFF] border border-[#BFC8C8] p-6">
                <p className="text-[12px] font-semibold text-[#3F4948]">
                  Bengaluru → Chennai Occupancy
                </p>
                <p className="font-headline text-[24px] leading-[30px] text-[#004343] tabular-nums mt-1">
                  88.5%
                </p>
                <p className="text-[12px] text-[#3F4948] mt-1">
                  642 seats booked this week
                </p>
              </div>
              <div className="rounded-md bg-[#FFFFFF] border border-[#BFC8C8] p-6">
                <p className="text-[12px] font-semibold text-[#3F4948]">
                  Live Session Cancellation Rate
                </p>
                <p className="font-headline text-[24px] leading-[30px] text-[#191C1C] tabular-nums mt-1">
                  {metrics.cancelRate}%
                </p>
                <p className="text-[12px] text-[#3F4948] mt-1">
                  Within 24h automated refund SLA
                </p>
              </div>
              <div className="rounded-md bg-[#FFFFFF] border border-[#BFC8C8] p-6">
                <p className="text-[12px] font-semibold text-[#3F4948]">
                  Peak Departure Window
                </p>
                <p className="font-headline text-[24px] leading-[30px] text-[#191C1C] tabular-nums mt-1">
                  08:00 – 11:00 AM
                </p>
                <p className="text-[12px] text-[#3F4948] mt-1">
                  44% of daily passenger volume
                </p>
              </div>
            </div>

            <div className="w-full overflow-x-auto rounded-md border border-[#BFC8C8] bg-[#FFFFFF]">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#F2F4F3] border-b border-[#BFC8C8]">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Ticket ID
                    </th>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Passenger
                    </th>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Coach &amp; Route
                    </th>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Travel Date
                    </th>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Fare
                    </th>
                    <th scope="col" className="px-4 py-3 text-[12px] font-semibold text-[#3F4948]">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#BFC8C8]">
                  {state.bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-[#F8FAF9]">
                      <td className="px-4 py-3 font-mono text-[14px] text-[#004343] tabular-nums">
                        #{b.id}
                      </td>
                      <td className="px-4 py-3 text-[14px] text-[#191C1C]">{b.passenger}</td>
                      <td className="px-4 py-3 text-[14px] text-[#3F4948]">{b.routeLabel}</td>
                      <td className="px-4 py-3 text-[12px] text-[#3F4948]">
                        {formatDisplayDate(b.date)}
                      </td>
                      <td className="px-4 py-3 font-mono text-[14px] tabular-nums">
                        {formatINR(b.total)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded text-[12px] font-semibold ${
                            b.status === 'CONFIRMED'
                              ? 'bg-[#CBE5E4] text-[#4F6767]'
                              : 'bg-[#FFDAD6] text-[#93000A]'
                          }`}
                        >
                          {b.status === 'CONFIRMED' ? 'Confirmed' : 'Cancelled'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
