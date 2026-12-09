import { BusFront, LogOut, User } from 'lucide-react';
import { AppView, AuthSession } from '../types';

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  session: AuthSession | null;
  onSignOut: () => void;
}

export function Navbar({ currentView, onNavigate, session, onSignOut }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#FFFFFF] border-b border-[#BFC8C8]">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate('search')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#004343] rounded"
        >
          <span className="w-9 h-9 rounded bg-[#004343] text-[#FFFFFF] flex items-center justify-center shrink-0">
            <BusFront className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="font-headline text-[20px] leading-[26px] text-[#191C1C] tracking-tight">
            Wayline Transit
          </span>
        </button>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
          <button
            type="button"
            onClick={() => onNavigate('search')}
            className={`text-[14px] leading-[20px] font-semibold py-5 border-b-2 transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'search'
                ? 'text-[#004343] border-[#004343]'
                : 'text-[#3F4948] border-transparent hover:text-[#191C1C]'
            }`}
          >
            Search Buses
          </button>
          <button
            type="button"
            onClick={() => onNavigate('booking')}
            className={`text-[14px] leading-[20px] font-semibold py-5 border-b-2 transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'booking'
                ? 'text-[#004343] border-[#004343]'
                : 'text-[#3F4948] border-transparent hover:text-[#191C1C]'
            }`}
          >
            My Bookings
          </button>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className={`text-[14px] leading-[20px] font-semibold py-5 border-b-2 transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'admin'
                ? 'text-[#004343] border-[#004343]'
                : 'text-[#3F4948] border-transparent hover:text-[#191C1C]'
            }`}
          >
            Admin Ops
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {session ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate(session.role === 'admin' ? 'admin' : 'booking')}
                className="inline-flex items-center gap-2 px-3 py-2 rounded border border-[#BFC8C8] bg-[#F2F4F3] text-[#191C1C] hover:bg-[#ECEEED] transition-colors duration-100 text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <User className="w-4 h-4 text-[#004343]" aria-hidden="true" />
                <span className="max-w-[140px] truncate">{session.name}</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Sign Out"
                title="Sign Out"
                className="inline-flex items-center justify-center w-9 h-9 rounded border border-[#BFC8C8] bg-[#FFFFFF] text-[#3F4948] hover:bg-[#ECEEED] hover:text-[#191C1C] transition-colors duration-100 cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('auth')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded border border-[#BFC8C8] bg-[#FFFFFF] text-[#191C1C] hover:bg-[#ECEEED] transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <User className="w-4 h-4" aria-hidden="true" />
              <span className="text-[14px] leading-[20px] font-semibold">Sign In</span>
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <div className="md:hidden border-t border-[#ECEEED] px-4 flex items-center justify-around bg-[#FFFFFF]">
        <button
          type="button"
          onClick={() => onNavigate('search')}
          className={`py-2.5 text-[13px] font-semibold border-b-2 whitespace-nowrap ${
            currentView === 'search'
              ? 'text-[#004343] border-[#004343]'
              : 'text-[#3F4948] border-transparent'
          }`}
        >
          Search Buses
        </button>
        <button
          type="button"
          onClick={() => onNavigate('booking')}
          className={`py-2.5 text-[13px] font-semibold border-b-2 whitespace-nowrap ${
            currentView === 'booking'
              ? 'text-[#004343] border-[#004343]'
              : 'text-[#3F4948] border-transparent'
          }`}
        >
          My Bookings
        </button>
        <button
          type="button"
          onClick={() => onNavigate('admin')}
          className={`py-2.5 text-[13px] font-semibold border-b-2 whitespace-nowrap ${
            currentView === 'admin'
              ? 'text-[#004343] border-[#004343]'
              : 'text-[#3F4948] border-transparent'
          }`}
        >
          Admin Ops
        </button>
      </div>
    </header>
  );
}
