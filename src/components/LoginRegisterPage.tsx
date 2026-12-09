import { useState } from 'react';
import { ArrowLeft, BusFront } from 'lucide-react';
import { AuthSession, UserAccount } from '../types';

interface LoginRegisterPageProps {
  users: UserAccount[];
  onSignInSuccess: (session: AuthSession, redirectToAdmin: boolean) => void;
  onRegisterUser: (account: Omit<UserAccount, 'id' | 'role'>) => UserAccount;
  onBackToSearch: () => void;
}

export function LoginRegisterPage({
  users,
  onSignInSuccess,
  onRegisterUser,
  onBackToSearch,
}: LoginRegisterPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isAdminCheck, setIsAdminCheck] = useState(false);

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleModeSwitch = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setStatusMessage(null);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emailNorm = loginEmail.trim().toLowerCase();
    const matchedUser = users.find((u) => u.email.toLowerCase() === emailNorm);

    if (matchedUser && matchedUser.password !== loginPassword) {
      setStatusMessage({
        type: 'error',
        text: 'Incorrect password for this account. Please try again.',
      });
      return;
    }

    const displayName =
      matchedUser?.name ??
      (emailNorm.split('@')[0]?.replace(/[._-]/g, ' ') || 'Passenger');
    const formattedName = displayName
      .split(' ')
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');

    const session: AuthSession = {
      userId: matchedUser?.id ?? `usr-${Date.now()}`,
      name: formattedName,
      email: emailNorm,
      role: isAdminCheck ? 'admin' : matchedUser?.role ?? 'passenger',
    };

    setStatusMessage({
      type: 'success',
      text: isAdminCheck
        ? 'Admin authenticated. Redirecting to Operations Dashboard...'
        : 'Signed in successfully. Redirecting to Bus Search...',
    });

    setTimeout(() => {
      onSignInSuccess(session, isAdminCheck);
    }, 450);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emailNorm = regEmail.trim().toLowerCase();
    const alreadyExists = users.some((u) => u.email.toLowerCase() === emailNorm);

    if (alreadyExists) {
      setStatusMessage({
        type: 'error',
        text: 'An account with this email already exists. Please sign in instead.',
      });
      return;
    }

    const created = onRegisterUser({
      name: regName.trim(),
      email: emailNorm,
      phone: regPhone.trim(),
      password: regPassword,
    });

    setLoginEmail(created.email);
    setLoginPassword('');
    setRegName('');
    setRegEmail('');
    setRegPhone('');
    setRegPassword('');
    setStatusMessage({
      type: 'success',
      text: `Account created for ${created.name}. You can now sign in and book tickets.`,
    });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 bg-[#F8FAF9]">
      <div className="w-full max-w-md flex flex-col gap-6">
        <button
          type="button"
          onClick={onBackToSearch}
          className="flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <span className="w-10 h-10 rounded bg-[#004343] text-[#FFFFFF] flex items-center justify-center">
            <BusFront className="w-[22px] h-[22px]" aria-hidden="true" />
          </span>
          <span className="font-headline text-[24px] leading-[30px] text-[#191C1C]">
            Wayline Transit
          </span>
        </button>

        <div className="rounded-md bg-[#FFFFFF] border border-[#BFC8C8] p-6 shadow-sm flex flex-col gap-6">
          {/* Auth Mode Tabs */}
          <div
            role="tablist"
            className="grid grid-cols-2 gap-1 p-1 rounded bg-[#F2F4F3] border border-[#BFC8C8]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => handleModeSwitch('login')}
              className={`py-2 rounded-sm text-[14px] leading-[20px] font-semibold transition-colors duration-100 cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#FFFFFF] text-[#004343] shadow-xs'
                  : 'text-[#3F4948] hover:text-[#191C1C]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => handleModeSwitch('register')}
              className={`py-2 rounded-sm text-[14px] leading-[20px] font-semibold transition-colors duration-100 cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#FFFFFF] text-[#004343] shadow-xs'
                  : 'text-[#3F4948] hover:text-[#191C1C]'
              }`}
            >
              Create Account
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-[20px] leading-[26px] text-[#191C1C]">
                  Welcome back
                </h1>
                <p className="text-[12px] leading-[16px] text-[#3F4948]">
                  Sign in as a passenger or transit administrator.
                </p>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] leading-[16px] font-semibold text-[#191C1C]">
                  Email address
                </span>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="ananya@waylinetransit.in"
                  className="w-full rounded border border-[#BFC8C8] bg-[#FFFFFF] px-3 py-2.5 text-[14px] leading-[20px] text-[#191C1C] focus:outline-none focus:border-[#004343] focus:ring-1 focus:ring-[#004343]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] leading-[16px] font-semibold text-[#191C1C]">
                  Password
                </span>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded border border-[#BFC8C8] bg-[#FFFFFF] px-3 py-2.5 text-[14px] leading-[20px] text-[#191C1C] focus:outline-none focus:border-[#004343] focus:ring-1 focus:ring-[#004343]"
                />
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAdminCheck}
                  onChange={(e) => setIsAdminCheck(e.target.checked)}
                  className="rounded border-[#BFC8C8] text-[#004343] focus:ring-[#004343]"
                />
                <span className="text-[12px] leading-[16px] text-[#3F4948]">
                  Sign in to Admin Operations Portal
                </span>
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded bg-[#004343] text-[#FFFFFF] hover:bg-[#0F5C5C] transition-colors duration-100 text-[14px] leading-[20px] font-semibold cursor-pointer"
              >
                Sign In
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-[20px] leading-[26px] text-[#191C1C]">
                  Create passenger account
                </h1>
                <p className="text-[12px] leading-[16px] text-[#3F4948]">
                  Book tickets faster and manage trip cancellations.
                </p>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] leading-[16px] font-semibold text-[#191C1C]">
                  Full name
                </span>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Ananya Sharma"
                  className="w-full rounded border border-[#BFC8C8] bg-[#FFFFFF] px-3 py-2.5 text-[14px] leading-[20px] text-[#191C1C] focus:outline-none focus:border-[#004343] focus:ring-1 focus:ring-[#004343]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] leading-[16px] font-semibold text-[#191C1C]">
                  Email address
                </span>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="ananya@example.in"
                  className="w-full rounded border border-[#BFC8C8] bg-[#FFFFFF] px-3 py-2.5 text-[14px] leading-[20px] text-[#191C1C] focus:outline-none focus:border-[#004343] focus:ring-1 focus:ring-[#004343]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] leading-[16px] font-semibold text-[#191C1C]">
                  Phone number
                </span>
                <input
                  type="tel"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="+91 98450 23489"
                  className="w-full rounded border border-[#BFC8C8] bg-[#FFFFFF] px-3 py-2.5 text-[14px] leading-[20px] text-[#191C1C] focus:outline-none focus:border-[#004343] focus:ring-1 focus:ring-[#004343]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] leading-[16px] font-semibold text-[#191C1C]">
                  Password
                </span>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded border border-[#BFC8C8] bg-[#FFFFFF] px-3 py-2.5 text-[14px] leading-[20px] text-[#191C1C] focus:outline-none focus:border-[#004343] focus:ring-1 focus:ring-[#004343]"
                />
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded bg-[#004343] text-[#FFFFFF] hover:bg-[#0F5C5C] transition-colors duration-100 text-[14px] leading-[20px] font-semibold cursor-pointer"
              >
                Create Account
              </button>
            </form>
          )}

          {statusMessage && (
            <div
              role="status"
              className={`rounded px-4 py-2.5 text-[12px] leading-[16px] ${
                statusMessage.type === 'error'
                  ? 'bg-[#FFDAD6] text-[#93000A]'
                  : 'bg-[#CBE5E4] text-[#4F6767]'
              }`}
            >
              {statusMessage.text}
            </div>
          )}
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={onBackToSearch}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#004343] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Bus Search</span>
          </button>
        </div>
      </div>
    </div>
  );
}
