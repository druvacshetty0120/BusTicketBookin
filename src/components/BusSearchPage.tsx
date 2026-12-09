import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  BusFront,
  Compass,
  MapPin,
  Search,
} from 'lucide-react';
import {
  formatDisplayDate,
  formatINR,
  getSeatsLeft,
  INDIA_STATES_AND_CITIES,
  TransitState,
} from '../store/transitStore';
import { Bus, CoachType } from '../types';

interface BusSearchPageProps {
  state: TransitState;
  selectedDate: string;
  onDateChange: (date: string) => void;
  onSelectBus: (busId: string, date: string) => void;
}

type TypeFilter = 'All' | CoachType;

const FILTER_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: 'All', label: 'All Coaches' },
  { value: 'AC Sleeper', label: 'AC Sleeper' },
  { value: 'Express Seater', label: 'Express Seater' },
  { value: 'Luxury Coach', label: 'Luxury Coach' },
];

export function BusSearchPage({
  state,
  selectedDate,
  onDateChange,
  onSelectBus,
}: BusSearchPageProps) {
  const [source, setSource] = useState<string>('Bengaluru, Karnataka');
  const [dest, setDest] = useState<string>('Chennai, Tamil Nadu');
  const [activeTypeFilter, setActiveTypeFilter] = useState<TypeFilter>('All');

  const activeBuses = useMemo(
    () => state.buses.filter((b) => b.status === 'ACTIVE'),
    [state.buses]
  );

  const customCities = useMemo(() => {
    const known = new Set(INDIA_STATES_AND_CITIES.flatMap((g) => g.cities));
    const extra = new Set<string>();
    activeBuses.forEach((b) => {
      if (b.source && b.source !== 'Unassigned' && !known.has(b.source)) extra.add(b.source);
      if (b.dest && b.dest !== 'Unassigned' && !known.has(b.dest)) extra.add(b.dest);
    });
    return Array.from(extra).sort();
  }, [activeBuses]);

  const filteredBuses = useMemo(() => {
    return activeBuses.filter((b) => {
      const matchSrc = source === 'All' || b.source === source;
      const matchDst = dest === 'All' || b.dest === dest;
      const matchType = activeTypeFilter === 'All' || b.type === activeTypeFilter;
      return matchSrc && matchDst && matchType;
    });
  }, [activeBuses, source, dest, activeTypeFilter]);

  const handleSwap = () => {
    const prevSource = source;
    const prevDest = dest;
    setSource(prevDest);
    setDest(prevSource);
  };

  const handleQuickRoute = (srcCity: string, dstCity: string) => {
    setSource(srcCity);
    setDest(dstCity);
    setActiveTypeFilter('All');
    const resultsEl = document.getElementById('available-buses-section');
    resultsEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resultsEl = document.getElementById('available-buses-section');
    resultsEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const formattedDate = formatDisplayDate(selectedDate);

  const corridorStats = useMemo(() => {
    const corridors = [
      {
        src: 'Bengaluru, Karnataka',
        dst: 'Chennai, Tamil Nadu',
        label: 'Bengaluru → Chennai',
        meta: '6h 15m avg · 18 daily departures',
        fallbackPrice: 790.0,
      },
      {
        src: 'Mumbai, Maharashtra',
        dst: 'Pune, Maharashtra',
        label: 'Mumbai → Pune',
        meta: '3h 30m avg · 24 daily departures',
        fallbackPrice: 480.0,
      },
      {
        src: 'New Delhi, Delhi',
        dst: 'Jaipur, Rajasthan',
        label: 'New Delhi → Jaipur',
        meta: '5h 15m avg · 14 daily departures',
        fallbackPrice: 720.0,
      },
    ];
    return corridors.map((c) => {
      const matches = activeBuses.filter((b) => b.source === c.src && b.dest === c.dst);
      const minPrice =
        matches.length > 0 ? Math.min(...matches.map((m) => m.price)) : c.fallbackPrice;
      return { ...c, minPrice };
    });
  }, [activeBuses]);

  return (
    <main className="flex-1">
      {/* Hero & Route Search Bar */}
      <section className="bg-[#004343] text-[#FFFFFF] py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-6">
          <div className="max-w-2xl flex flex-col gap-2">
            <h1 className="font-headline text-[30px] leading-[36px] md:text-[44px] md:leading-[50px] tracking-[-0.5px] text-balance">
              Intercity bus booking across India, built like a departure board.
            </h1>
            <p className="font-body text-[16px] leading-[24px] text-[#90D2D1] text-pretty">
              Search live schedules across Indian states and cities, pick your exact seat on the
              coach layout, and receive an instant verified ticket ID.
            </p>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="bg-[#FFFFFF] text-[#191C1C] rounded-md border border-[#BFC8C8] p-4 md:p-6 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
          >
            <label className="md:col-span-3 flex flex-col gap-1.5">
              <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-[#191C1C]">
                From (City, State)
              </span>
              <div className="relative flex items-center">
                <Compass
                  className="w-[18px] h-[18px] text-[#3F4948] absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="w-full rounded border border-[#BFC8C8] bg-[#FFFFFF] pl-10 pr-3 py-2.5 text-[14px] leading-[20px] text-[#191C1C] focus:outline-none focus:border-[#004343] focus:ring-1 focus:ring-[#004343]"
                >
                  <option value="All">All Indian Departure Cities</option>
                  {INDIA_STATES_AND_CITIES.map((group) => (
                    <optgroup key={group.state} label={group.state}>
                      {group.cities.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                  {customCities.length > 0 && (
                    <optgroup label="Other Routes">
                      {customCities.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </div>
            </label>

            <div className="md:col-span-1 flex items-center justify-center pb-0.5">
              <button
                type="button"
                onClick={handleSwap}
                aria-label="Swap source and destination"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#BFC8C8] bg-[#F2F4F3] text-[#191C1C] hover:bg-[#ECEEED] transition-colors duration-100 cursor-pointer"
              >
                <ArrowLeftRight className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>

            <label className="md:col-span-3 flex flex-col gap-1.5">
              <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-[#191C1C]">
                To (City, State)
              </span>
              <div className="relative flex items-center">
                <MapPin
                  className="w-[18px] h-[18px] text-[#3F4948] absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  value={dest}
                  onChange={(e) => setDest(e.target.value)}
                  className="w-full rounded border border-[#BFC8C8] bg-[#FFFFFF] pl-10 pr-3 py-2.5 text-[14px] leading-[20px] text-[#191C1C] focus:outline-none focus:border-[#004343] focus:ring-1 focus:ring-[#004343]"
                >
                  <option value="All">All Indian Destinations</option>
                  {INDIA_STATES_AND_CITIES.map((group) => (
                    <optgroup key={group.state} label={group.state}>
                      {group.cities.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                  {customCities.length > 0 && (
                    <optgroup label="Other Routes">
                      {customCities.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </div>
            </label>

            <label className="md:col-span-3 flex flex-col gap-1.5">
              <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-[#191C1C]">
                Journey Date
              </span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => onDateChange(e.target.value)}
                className="w-full rounded border border-[#BFC8C8] bg-[#FFFFFF] px-3 py-2.5 text-[14px] leading-[20px] text-[#191C1C] focus:outline-none focus:border-[#004343] focus:ring-1 focus:ring-[#004343]"
              />
            </label>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-[#004343] text-[#FFFFFF] hover:bg-[#0F5C5C] transition-colors duration-100 whitespace-nowrap cursor-pointer"
              >
                <Search className="w-[18px] h-[18px]" aria-hidden="true" />
                <span className="text-[14px] leading-[20px] font-semibold">Search Buses</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Available Buses Section */}
      <section
        id="available-buses-section"
        className="max-w-7xl mx-auto px-6 py-8 flex flex-col gap-6"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#BFC8C8] pb-4">
          <div>
            <h2 className="font-headline text-[24px] leading-[30px] text-[#191C1C]">
              Available Buses
            </h2>
            <p className="font-body text-[14px] leading-[20px] text-[#3F4948]">
              Showing {filteredBuses.length} scheduled coach
              {filteredBuses.length === 1 ? '' : 'es'} for{' '}
              {source === 'All' ? 'All Origins' : source} →{' '}
              {dest === 'All' ? 'All Destinations' : dest} on {formattedDate}
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter by coach type"
            className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-[#ECEEED] border border-[#BFC8C8]"
          >
            {FILTER_OPTIONS.map((opt) => {
              const active = activeTypeFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setActiveTypeFilter(opt.value)}
                  className={`px-3 py-1.5 rounded-md text-[12px] leading-[16px] font-semibold transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#004343] text-[#FFFFFF]'
                      : 'text-[#3F4948] hover:text-[#191C1C] hover:bg-[#FFFFFF]/70'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bus Results List */}
        {filteredBuses.length === 0 ? (
          <div className="rounded-md border border-[#BFC8C8] bg-[#FFFFFF] p-8 text-center flex flex-col items-center gap-3">
            <BusFront className="w-9 h-9 text-[#3F4948]" aria-hidden="true" />
            <p className="text-[16px] font-semibold text-[#191C1C]">
              No coaches match this route filter
            </p>
            <p className="text-[14px] text-[#3F4948] max-w-md">
              Try selecting All Indian Departure Cities, swapping your corridor, or viewing all active coaches.
            </p>
            <button
              type="button"
              onClick={() => {
                setSource('All');
                setDest('All');
                setActiveTypeFilter('All');
              }}
              className="mt-1 px-4 py-2 rounded border border-[#BFC8C8] bg-[#F2F4F3] hover:bg-[#ECEEED] text-[13px] font-semibold text-[#191C1C] transition-colors duration-100 cursor-pointer"
            >
              Show All Scheduled Coaches
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredBuses.map((bus: Bus) => {
              const seatsLeft = getSeatsLeft(state, bus, selectedDate);
              const lowSeats = seatsLeft <= 5;
              const soldOut = seatsLeft === 0;
              return (
                <article
                  key={bus.id}
                  className="rounded-md bg-[#FFFFFF] border border-[#BFC8C8] p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center hover:border-[#004343]/60 transition-colors duration-100"
                >
                  <div className="md:col-span-4 flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[12px] leading-[16px] font-medium px-2 py-0.5 rounded bg-[#ECEEED] text-[#191C1C]">
                        {bus.id}
                      </span>
                      <span className="text-[12px] leading-[16px] font-semibold text-[#004343]">
                        {bus.type}
                      </span>
                    </div>
                    <h3 className="text-[18px] leading-[24px] font-semibold text-[#191C1C]">
                      {bus.name}
                    </h3>
                    <p className="text-[12px] leading-[16px] text-[#3F4948]">
                      {bus.amenities} · {bus.gate}
                    </p>
                  </div>

                  <div className="md:col-span-4 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-[18px] leading-[24px] font-semibold text-[#191C1C] tabular-nums">
                        {bus.dep}
                      </p>
                      <p className="text-[12px] leading-[16px] text-[#3F4948]">{bus.source}</p>
                    </div>
                    <div className="flex flex-col items-center px-2">
                      <span className="font-mono text-[12px] leading-[16px] text-[#3F4948] tabular-nums">
                        {bus.duration}
                      </span>
                      <ArrowRight className="w-[18px] h-[18px] text-[#004343]" aria-hidden="true" />
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-[18px] leading-[24px] font-semibold text-[#191C1C] tabular-nums">
                        {bus.arr}
                      </p>
                      <p className="text-[12px] leading-[16px] text-[#3F4948]">{bus.dest}</p>
                    </div>
                  </div>

                  <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-3 md:pt-0 border-[#BFC8C8]">
                    <div className="flex flex-col md:items-end gap-1">
                      <span className="font-mono text-[18px] leading-[24px] font-semibold text-[#004343] tabular-nums">
                        {formatINR(bus.price)}
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[12px] leading-[16px] font-semibold tabular-nums ${
                          soldOut
                            ? 'bg-[#FFDAD6] text-[#93000A]'
                            : lowSeats
                              ? 'bg-[#B45309] text-[#FFFFFF]'
                              : 'bg-[#CBE5E4] text-[#4F6767]'
                        }`}
                      >
                        {soldOut ? 'Sold out' : `${seatsLeft} seats left`}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={soldOut}
                      onClick={() => onSelectBus(bus.id, selectedDate)}
                      className="inline-flex items-center justify-center px-4 py-2.5 rounded bg-[#004343] text-[#FFFFFF] hover:bg-[#0F5C5C] disabled:bg-[#E1E3E2] disabled:text-[#3F4948] disabled:cursor-not-allowed transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span className="text-[14px] leading-[20px] font-semibold">
                        {soldOut ? 'Full' : 'Select Seats'}
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Quick Corridor Shortcuts */}
        <div className="pt-6 border-t border-[#BFC8C8] flex flex-col gap-4">
          <h3 className="font-headline text-[20px] leading-[26px] text-[#191C1C]">
            Popular Indian Intercity Corridors
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {corridorStats.map((corridor) => (
              <button
                key={corridor.label}
                type="button"
                onClick={() => handleQuickRoute(corridor.src, corridor.dst)}
                className="text-left rounded-md bg-[#FFFFFF] border border-[#BFC8C8] p-4 hover:border-[#004343] transition-colors duration-100 cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[16px] leading-[22px] font-semibold text-[#191C1C]">
                    {corridor.label}
                  </span>
                  <span className="font-mono text-[14px] leading-[20px] font-medium text-[#004343] tabular-nums">
                    {formatINR(corridor.minPrice)}
                  </span>
                </div>
                <p className="text-[12px] leading-[16px] text-[#3F4948]">{corridor.meta}</p>
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
