export type CoachType = 'AC Sleeper' | 'Express Seater' | 'Luxury Coach';

export type BusStatus = 'ACTIVE' | 'MAINTENANCE';

export interface Bus {
  id: string;
  name: string;
  type: CoachType;
  source: string;
  dest: string;
  dep: string;
  arr: string;
  duration: string;
  gate: string;
  price: number;
  totalSeats: number;
  amenities: string;
  status: BusStatus;
}

export interface RouteStop {
  id: string;
  corridor: string;
  source: string;
  dest: string;
  stops: string;
  distanceKm: number;
  baseFare: number;
}

export type ShiftStatus = 'On Duty' | 'Scheduled' | 'Off Duty';

export interface DriverSchedule {
  id: string;
  name: string;
  licenseId: string;
  assignedCoach: string;
  departure: string;
  shiftStatus: ShiftStatus;
}

export type PaymentMethod = 'CARD' | 'UPI' | 'NET_BANKING';

export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface Booking {
  id: string;
  passenger: string;
  passengerEmail?: string;
  busId: string;
  routeLabel: string;
  date: string;
  seats: string[];
  total: number;
  paymentMethod: PaymentMethod;
  status: BookingStatus;
  createdAt: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone?: string;
  password: string;
  role: 'passenger' | 'admin';
}

export interface AuthSession {
  userId: string;
  name: string;
  email: string;
  role: 'passenger' | 'admin';
}

export type AppView = 'search' | 'booking' | 'auth' | 'admin';
