import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { loginAdmin, setupLocalAdmin } from '../../lib/dataProvider';
import type { AuthState } from '../../types/portfolio';

interface AdminAuthGateProps {
  authState: AuthState;
  onAuthenticated: (nextState: AuthState) => void;
}

export function AdminAuthGate({ authState, onAuthenticated }: AdminAuthGateProps) {
  const [email, setEmail] = useState('sanjanachinta127@gmail.com');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSetupMode = authState.mode === 'local' && authState.needsSetup;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError('Please enter your admin email.');
      return;
    }
    if (password.length < (isSetupMode ? 8 : 1)) {
      setError(
        isSetupMode
          ? 'Please choose a password with at least 8 characters.'
          : 'Please enter your password.',
      );
      return;
    }
    if (isSetupMode && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const next = isSetupMode
        ? await setupLocalAdmin(email.trim(), password)
        : await loginAdmin(email.trim(), password);
      onAuthenticated(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#241A1D] text-[#FAF4F0] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#D9AAA2] hover:text-[#FAF4F0] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Portfolio</span>
          </Link>
          <span className="text-xs font-mono text-[#C58B86]">
            {authState.mode === 'supabase' ? 'Supabase Auth' : 'Server Auth'}
          </span>
        </div>

        <div className="rounded-2xl border border-[#C58B86]/30 bg-gradient-to-b from-[#3B101F]/70 to-[#1B1316] p-8 shadow-2xl space-y-6">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#511B30] border border-[#C58B86]/40 flex items-center justify-center shrink-0">
              {isSetupMode ? (
                <KeyRound className="w-5 h-5 text-[#E8C9B8]" />
              ) : (
                <Lock className="w-5 h-5 text-[#E8C9B8]" />
              )}
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-[#FAF4F0]">
                {isSetupMode ? 'Claim Admin Access' : 'Admin Dashboard Sign In'}
              </h1>
              <p className="text-xs text-[#D9AAA2] mt-0.5">
                {isSetupMode
                  ? 'First-time setup: create your protected administrator password.'
                  : 'Sign in to manage projects, tech stack, profile, and portfolio PDF.'}
              </p>
            </div>
          </div>

          {isSetupMode && (
            <div className="rounded-lg border border-[#C58B86]/25 bg-[#241A1D]/80 px-4 py-3 text-xs text-[#E8C9B8] flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#C58B86] shrink-0 mt-0.5" />
              <span>
                This one-time setup locks automatically once claimed and stores a salted scrypt password hash on the server.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-xs font-medium text-[#E8C9B8]">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-[#C58B86]/30 bg-[#1B1316] text-sm text-[#FAF4F0] focus:outline-none focus:border-[#C58B86]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-xs font-medium text-[#E8C9B8]">
                {isSetupMode ? 'Create Password (min 8 chars)' : 'Password'}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-4 py-2.5 rounded-lg border border-[#C58B86]/30 bg-[#1B1316] text-sm text-[#FAF4F0] focus:outline-none focus:border-[#C58B86]"
              />
            </div>

            {isSetupMode && (
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password-confirm"
                  className="block text-xs font-medium text-[#E8C9B8]"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-password-confirm"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-4 py-2.5 rounded-lg border border-[#C58B86]/30 bg-[#1B1316] text-sm text-[#FAF4F0] focus:outline-none focus:border-[#C58B86]"
                />
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-rose-400/40 bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-200"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-[#C58B86] hover:bg-[#D9AAA2] disabled:opacity-60 text-[#241A1D] text-sm font-semibold transition-colors cursor-pointer"
            >
              {loading
                ? 'Authenticating...'
                : isSetupMode
                  ? 'Create Admin Account'
                  : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
