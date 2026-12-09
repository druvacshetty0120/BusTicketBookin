import {
  AuthSession,
  Booking,
  Bus,
  BusStatus,
  DriverSchedule,
  PaymentMethod,
  RouteStop,
  ShiftStatus,
  UserAccount,
} from '../types';

const STORAGE_KEY = 'wayline_transit_state_in_v1';

export interface IndianStateCities {
  state: string;
  cities: string[];
}

export const INDIA_STATES_AND_CITIES: IndianStateCities[] = [
  { state: 'Andhra Pradesh', cities: ['Visakhapatnam, Andhra Pradesh', 'Vijayawada, Andhra Pradesh', 'Tirupati, Andhra Pradesh'] },
  { state: 'Assam', cities: ['Guwahati, Assam'] },
  { state: 'Bihar', cities: ['Patna, Bihar'] },
  { state: 'Chandigarh', cities: ['Chandigarh, Chandigarh'] },
  { state: 'Delhi', cities: ['New Delhi, Delhi'] },
  { state: 'Goa', cities: ['Panaji, Goa', 'Margao, Goa'] },
  { state: 'Gujarat', cities: ['Ahmedabad, Gujarat', 'Surat, Gujarat', 'Vadodara, Gujarat', 'Rajkot, Gujarat'] },
  { state: 'Haryana', cities: ['Gurugram, Haryana', 'Faridabad, Haryana'] },
  { state: 'Himachal Pradesh', cities: ['Shimla, Himachal Pradesh', 'Manali, Himachal Pradesh'] },
  { state: 'Karnataka', cities: ['Bengaluru, Karnataka', 'Mysuru, Karnataka', 'Mangaluru, Karnataka', 'Hubballi, Karnataka'] },
  { state: 'Kerala', cities: ['Kochi, Kerala', 'Thiruvananthapuram, Kerala', 'Kozhikode, Kerala'] },
  { state: 'Madhya Pradesh', cities: ['Indore, Madhya Pradesh', 'Bhopal, Madhya Pradesh'] },
  { state: 'Maharashtra', cities: ['Mumbai, Maharashtra', 'Pune, Maharashtra', 'Nagpur, Maharashtra', 'Nashik, Maharashtra'] },
  { state: 'Odisha', cities: ['Bhubaneswar, Odisha', 'Cuttack, Odisha'] },
  { state: 'Punjab', cities: ['Amritsar, Punjab', 'Ludhiana, Punjab'] },
  { state: 'Rajasthan', cities: ['Jaipur, Rajasthan', 'Udaipur, Rajasthan', 'Jodhpur, Rajasthan'] },
  { state: 'Tamil Nadu', cities: ['Chennai, Tamil Nadu', 'Coimbatore, Tamil Nadu', 'Madurai, Tamil Nadu'] },
  { state: 'Telangana', cities: ['Hyderabad, Telangana', 'Warangal, Telangana'] },
  { state: 'Uttar Pradesh', cities: ['Lucknow, Uttar Pradesh', 'Agra, Uttar Pradesh', 'Varanasi, Uttar Pradesh', 'Noida, Uttar Pradesh'] },
  { state: 'Uttarakhand', cities: ['Dehradun, Uttarakhand', 'Rishikesh, Uttarakhand'] },
  { state: 'West Bengal', cities: ['Kolkata, West Bengal', 'Siliguri, West Bengal'] },
];

export const ALL_INDIA_CITIES: string[] = INDIA_STATES_AND_CITIES.flatMap((entry) => entry.cities);

export interface TransitState {
  buses: Bus[];
  routes: RouteStop[];
  drivers: DriverSchedule[];
  bookings: Booking[];
  occupiedSeatsByBusDate: Record<string, string[]>;
  users: UserAccount[];
  session: AuthSession | null;
}

export function seatMapKey(busId: string, date: string): string {
  return `${busId}__${date}`;
}

export const DEFAULT_DATE = '2026-12-10';

export function formatINR(amount: number, includeDecimals = true): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: includeDecimals ? 2 : 0,
    maximumFractionDigits: includeDecimals ? 2 : 0,
  }).format(amount);
}

const initialBuses: Bus[] = [
  {
    id: 'WL-402',
    name: 'Volvo 9600 Express',
    type: 'Express Seater',
    source: 'Bengaluru, Karnataka',
    dest: 'Chennai, Tamil Nadu',
    dep: '08:30 AM',
    arr: '02:45 PM',
    duration: '6h 15m',
    gate: 'BAY 04',
    price: 850.0,
    totalSeats: 40,
    amenities: 'Wi-Fi · USB-C · Restroom',
    status: 'ACTIVE',
  },
  {
    id: 'WL-518',
    name: 'Scania Metrolink AC',
    type: 'AC Sleeper',
    source: 'Bengaluru, Karnataka',
    dest: 'Chennai, Tamil Nadu',
    dep: '11:15 AM',
    arr: '05:30 PM',
    duration: '6h 15m',
    gate: 'BAY 02',
    price: 1250.0,
    totalSeats: 32,
    amenities: 'Lie-Flat · Wi-Fi · Power',
    status: 'ACTIVE',
  },
  {
    id: 'WL-609',
    name: 'BharatBenz Glider',
    type: 'Luxury Coach',
    source: 'Bengaluru, Karnataka',
    dest: 'Chennai, Tamil Nadu',
    dep: '02:45 PM',
    arr: '09:05 PM',
    duration: '6h 20m',
    gate: 'BAY 07',
    price: 1050.0,
    totalSeats: 36,
    amenities: 'Extra Legroom · Wi-Fi',
    status: 'ACTIVE',
  },
  {
    id: 'WL-712',
    name: 'Volvo B11R Multi-Axle',
    type: 'Express Seater',
    source: 'Bengaluru, Karnataka',
    dest: 'Chennai, Tamil Nadu',
    dep: '10:00 PM',
    arr: '04:10 AM',
    duration: '6h 10m',
    gate: 'BAY 01',
    price: 790.0,
    totalSeats: 40,
    amenities: 'Wi-Fi · AC · Power',
    status: 'ACTIVE',
  },
  {
    id: 'WL-204',
    name: 'Tata Magna Coach',
    type: 'Express Seater',
    source: 'Mumbai, Maharashtra',
    dest: 'Pune, Maharashtra',
    dep: '09:00 AM',
    arr: '12:30 PM',
    duration: '3h 30m',
    gate: 'BAY 03',
    price: 480.0,
    totalSeats: 40,
    amenities: 'Wi-Fi · USB-C',
    status: 'ACTIVE',
  },
  {
    id: 'WL-305',
    name: 'Volvo 9600 Sleeper',
    type: 'AC Sleeper',
    source: 'New Delhi, Delhi',
    dest: 'Jaipur, Rajasthan',
    dep: '06:30 AM',
    arr: '11:45 AM',
    duration: '5h 15m',
    gate: 'BAY 05',
    price: 720.0,
    totalSeats: 32,
    amenities: 'Recliner · Wi-Fi · AC',
    status: 'ACTIVE',
  },
  {
    id: 'WL-415',
    name: 'Scania Multi-Axle',
    type: 'Luxury Coach',
    source: 'Hyderabad, Telangana',
    dest: 'Bengaluru, Karnataka',
    dep: '09:30 PM',
    arr: '06:15 AM',
    duration: '8h 45m',
    gate: 'BAY 08',
    price: 1180.0,
    totalSeats: 36,
    amenities: 'Sleeper · Wi-Fi · Blanket',
    status: 'ACTIVE',
  },
  {
    id: 'WL-522',
    name: 'Eicher Skyline Pro',
    type: 'Express Seater',
    source: 'Ahmedabad, Gujarat',
    dest: 'Mumbai, Maharashtra',
    dep: '07:15 AM',
    arr: '04:30 PM',
    duration: '9h 15m',
    gate: 'BAY 09',
    price: 920.0,
    totalSeats: 40,
    amenities: 'Wi-Fi · AC · Charging',
    status: 'ACTIVE',
  },
  {
    id: 'WL-630',
    name: 'BharatBenz 1624',
    type: 'AC Sleeper',
    source: 'Kochi, Kerala',
    dest: 'Bengaluru, Karnataka',
    dep: '08:45 PM',
    arr: '06:30 AM',
    duration: '9h 45m',
    gate: 'BAY 10',
    price: 1150.0,
    totalSeats: 32,
    amenities: 'Sleeper · Wi-Fi · Reading Light',
    status: 'ACTIVE',
  },
  {
    id: 'WL-801',
    name: 'Volvo B8R',
    type: 'Luxury Coach',
    source: 'Chennai, Tamil Nadu',
    dest: 'Bengaluru, Karnataka',
    dep: '04:15 PM',
    arr: '10:30 PM',
    duration: '6h 15m',
    gate: 'BAY 06',
    price: 980.0,
    totalSeats: 36,
    amenities: 'Extra Legroom · Wi-Fi · Power',
    status: 'MAINTENANCE',
  },
];

const initialRoutes: RouteStop[] = [
  {
    id: 'RT-101',
    corridor: 'Bengaluru, Karnataka → Chennai, Tamil Nadu',
    source: 'Bengaluru, Karnataka',
    dest: 'Chennai, Tamil Nadu',
    stops: 'Hosur, Krishnagiri, Vellore, Kanchipuram',
    distanceKm: 346,
    baseFare: 850.0,
  },
  {
    id: 'RT-204',
    corridor: 'Mumbai, Maharashtra → Pune, Maharashtra',
    source: 'Mumbai, Maharashtra',
    dest: 'Pune, Maharashtra',
    stops: 'Vashi, Panvel, Lonavala',
    distanceKm: 149,
    baseFare: 480.0,
  },
  {
    id: 'RT-305',
    corridor: 'New Delhi, Delhi → Jaipur, Rajasthan',
    source: 'New Delhi, Delhi',
    dest: 'Jaipur, Rajasthan',
    stops: 'Gurugram, Neemrana, Kotputli',
    distanceKm: 281,
    baseFare: 720.0,
  },
  {
    id: 'RT-408',
    corridor: 'Hyderabad, Telangana → Bengaluru, Karnataka',
    source: 'Hyderabad, Telangana',
    dest: 'Bengaluru, Karnataka',
    stops: 'Jadcherla, Kurnool, Anantapur',
    distanceKm: 570,
    baseFare: 1180.0,
  },
  {
    id: 'RT-512',
    corridor: 'Ahmedabad, Gujarat → Mumbai, Maharashtra',
    source: 'Ahmedabad, Gujarat',
    dest: 'Mumbai, Maharashtra',
    stops: 'Vadodara, Bharuch, Surat, Vapi',
    distanceKm: 525,
    baseFare: 920.0,
  },
  {
    id: 'RT-618',
    corridor: 'Kochi, Kerala → Bengaluru, Karnataka',
    source: 'Kochi, Kerala',
    dest: 'Bengaluru, Karnataka',
    stops: 'Thrissur, Palakkad, Coimbatore, Salem',
    distanceKm: 548,
    baseFare: 1150.0,
  },
];

const initialDrivers: DriverSchedule[] = [
  {
    id: 'drv-1',
    name: 'Rajesh Kumar',
    licenseId: 'KA01-88412',
    assignedCoach: 'WL-402',
    departure: '08:30 AM',
    shiftStatus: 'On Duty',
  },
  {
    id: 'drv-2',
    name: 'Priya Nair',
    licenseId: 'KL07-77204',
    assignedCoach: 'WL-518',
    departure: '11:15 AM',
    shiftStatus: 'Scheduled',
  },
  {
    id: 'drv-3',
    name: 'Vikram Deshmukh',
    licenseId: 'MH12-65190',
    assignedCoach: 'WL-204',
    departure: '09:00 AM',
    shiftStatus: 'On Duty',
  },
  {
    id: 'drv-4',
    name: 'Arjun Rathore',
    licenseId: 'RJ14-91043',
    assignedCoach: 'WL-305',
    departure: '06:30 AM',
    shiftStatus: 'Scheduled',
  },
];

const initialBookings: Booking[] = [
  {
    id: 'BK-2026-8491',
    passenger: 'Ananya Sharma',
    passengerEmail: 'ananya@waylinetransit.in',
    busId: 'WL-402',
    routeLabel: 'Bengaluru, Karnataka → Chennai, Tamil Nadu (WL-402)',
    date: DEFAULT_DATE,
    seats: ['2A', '2B'],
    total: 1700.0,
    paymentMethod: 'UPI',
    status: 'CONFIRMED',
    createdAt: '2026-12-08T14:20:00Z',
  },
  {
    id: 'BK-2026-8312',
    passenger: 'Rohan Kulkarni',
    passengerEmail: 'rohan@example.in',
    busId: 'WL-204',
    routeLabel: 'Mumbai, Maharashtra → Pune, Maharashtra (WL-204)',
    date: DEFAULT_DATE,
    seats: ['4C'],
    total: 480.0,
    paymentMethod: 'CARD',
    status: 'CANCELLED',
    createdAt: '2026-12-07T09:45:00Z',
  },
];

const initialOccupied: Record<string, string[]> = {
  [seatMapKey('WL-402', DEFAULT_DATE)]: [
    '1A', '1B', '2A', '2B', '2C', '3D', '4A', '5B', '6A', '6B', '6C', '7D', '8A', '8B',
    '9C', '9D', '10A', '10B', '10C', '10D', '7A', '7B', '8C', '8D', '9A', '9B',
  ],
  [seatMapKey('WL-518', DEFAULT_DATE)]: [
    '1A', '1B', '1C', '1D', '2A', '2B', '2C', '2D', '3A', '3B', '3C', '3D',
    '4A', '4B', '4C', '4D', '5A', '5B', '5C', '5D', '6A', '6B', '6C', '6D',
    '7A', '7B', '7C', '7D',
  ],
  [seatMapKey('WL-609', DEFAULT_DATE)]: [
    '1A', '1B', '2C', '2D', '3A', '3B', '4C', '5A', '5B', '6D', '7A', '7B', '8C', '8D', '9A', '9B', '9C',
  ],
  [seatMapKey('WL-712', DEFAULT_DATE)]: [
    '1A', '1C', '2B', '3A', '3D', '4B', '5C', '6A', '6D', '7B', '7C', '8A', '8D', '9B', '9C', '10A', '10B', '10D',
  ],
  [seatMapKey('WL-204', DEFAULT_DATE)]: [
    '1A', '1B', '1C', '1D', '2A', '2B', '2C', '2D', '3A', '3B', '3C', '3D',
    '4A', '4B', '5A', '5B', '5C', '5D', '6A', '6B', '7C', '7D', '8A', '8B',
  ],
  [seatMapKey('WL-305', DEFAULT_DATE)]: [
    '1A', '1B', '1C', '1D', '2A', '2B', '2C', '2D', '3A', '3B', '3C', '3D',
    '4A', '4B', '4C', '4D', '5A', '5B', '5C', '5D', '6A', '6B', '7C',
  ],
  [seatMapKey('WL-415', DEFAULT_DATE)]: [
    '1A', '1B', '2C', '2D', '3A', '4B', '5C', '5D', '6A', '7B', '8C', '9D',
  ],
  [seatMapKey('WL-522', DEFAULT_DATE)]: [
    '1A', '1B', '1C', '2D', '3A', '3B', '4C', '5D', '6A', '7B', '8A', '8B',
  ],
  [seatMapKey('WL-630', DEFAULT_DATE)]: [
    '1A', '1B', '2A', '3C', '4D', '5A', '6B', '7C', '8D',
  ],
};

const initialUsers: UserAccount[] = [
  {
    id: 'usr-ananya',
    name: 'Ananya Sharma',
    email: 'ananya@waylinetransit.in',
    phone: '+91 98450 23489',
    password: 'password123',
    role: 'passenger',
  },
  {
    id: 'usr-admin',
    name: 'Operations Lead',
    email: 'admin@waylinetransit.in',
    phone: '+91 98100 44001',
    password: 'admin123',
    role: 'admin',
  },
];

export function getInitialState(): TransitState {
  return {
    buses: initialBuses,
    routes: initialRoutes,
    drivers: initialDrivers,
    bookings: initialBookings,
    occupiedSeatsByBusDate: initialOccupied,
    users: initialUsers,
    session: null,
  };
}

export function loadTransitState(): TransitState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialState();
    const parsed = JSON.parse(raw) as Partial<TransitState>;
    const defaults = getInitialState();
    return {
      buses: Array.isArray(parsed.buses) && parsed.buses.length > 0 ? parsed.buses : defaults.buses,
      routes: Array.isArray(parsed.routes) && parsed.routes.length > 0 ? parsed.routes : defaults.routes,
      drivers: Array.isArray(parsed.drivers) && parsed.drivers.length > 0 ? parsed.drivers : defaults.drivers,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : defaults.bookings,
      occupiedSeatsByBusDate:
        parsed.occupiedSeatsByBusDate && typeof parsed.occupiedSeatsByBusDate === 'object'
          ? parsed.occupiedSeatsByBusDate
          : defaults.occupiedSeatsByBusDate,
      users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : defaults.users,
      session: parsed.session ?? null,
    };
  } catch {
    return getInitialState();
  }
}

export function saveTransitState(state: TransitState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getOccupiedSeats(state: TransitState, busId: string, date: string): string[] {
  const key = seatMapKey(busId, date);
  if (state.occupiedSeatsByBusDate[key]) {
    return state.occupiedSeatsByBusDate[key];
  }
  return ['1A', '1B', '2C', '3D', '4A', '5B'];
}

export function getSeatsLeft(state: TransitState, bus: Bus, date: string): number {
  const occupied = getOccupiedSeats(state, bus.id, date);
  return Math.max(0, bus.totalSeats - occupied.length);
}

export function createBookingId(existing: Booking[]): string {
  const existingIds = new Set(existing.map((b) => b.id));
  let candidate = '';
  do {
    const num = Math.floor(1000 + Math.random() * 9000);
    candidate = `BK-2026-${num}`;
  } while (existingIds.has(candidate));
  return candidate;
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return 'Dec 10, 2026';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function cycleBusStatus(status: BusStatus): BusStatus {
  return status === 'ACTIVE' ? 'MAINTENANCE' : 'ACTIVE';
}

export function cycleShiftStatus(status: ShiftStatus): ShiftStatus {
  if (status === 'On Duty') return 'Scheduled';
  if (status === 'Scheduled') return 'Off Duty';
  return 'On Duty';
}

export function paymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case 'CARD':
      return 'Credit / Debit Card';
    case 'UPI':
      return 'UPI (PhonePe / GPay / BHIM)';
    case 'NET_BANKING':
      return 'Net Banking';
  }
}
