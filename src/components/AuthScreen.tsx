
import { useState, type FormEvent } from 'react';
import { authService, type AuthUser } from '../services/authService';

interface AuthScreenProps {
  onAuthenticated: (user: AuthUser) => void;
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        await authService.register(fullName, email, password);
      }

      const result = await authService.login(email, password);
      onAuthenticated(result.user);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-app-bg px-4 py-10 text-app-text">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-2xl font-bold">
            A
          </div>

          <h1 className="text-3xl font-semibold tracking-tight">
            Askify
          </h1>

          <p className="mt-2 text-sm text-app-muted">
            Your personal AI assistant
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-7 shadow-2xl">
          <div className="mb-7">
            <h2 className="text-xl font-semibold">
              {isRegister ? 'Create your account' : 'Welcome back'}
            </h2>

            <p className="mt-2 text-sm text-app-muted">
              {isRegister
                ? 'Sign up to start using Askify.'
                : 'Sign in to continue to Askify.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {isRegister && (
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Full name
                </label>

                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-4 py-3 text-sm outline-none transition focus:border-[var(--text-secondary)]"
                />
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-medium">
                Email address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-4 py-3 text-sm outline-none transition focus:border-[var(--text-secondary)]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                minLength={isRegister ? 8 : 1}
                maxLength={72}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-4 py-3 text-sm outline-none transition focus:border-[var(--text-secondary)]"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--accent-fg)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? 'Please wait...'
                : isRegister
                  ? 'Create account'
                  : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 border-t border-[var(--border-subtle)] pt-5 text-center text-sm text-app-muted">
            {isRegister
              ? 'Already have an account? '
              : "Don't have an account? "}

            <button
              type="button"
              onClick={() => {
                setIsRegister((prev) => !prev);
                setError('');
              }}
              className="font-semibold text-app-text underline underline-offset-4 hover:opacity-70"
            >
              {isRegister ? 'Sign in' : 'Create account'}
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-app-muted">
          Secure authentication powered by Askify
        </p>
      </div>
    </div>
  );
}

export default AuthScreen;
