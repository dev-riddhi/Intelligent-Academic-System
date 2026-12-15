import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Lock,
  Mail,
  ArrowRight,
  Sun,
  Moon,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../provider';
import { useTheme } from '@/provider/themeProvider';
import { Button, Input } from '@/components/common';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { theme, setTheme } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [portalMode, setPortalMode] = useState<'employee' | 'student'>('employee');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMessage('Email and password required.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await login(email, password);
      if (res.success) {
        navigate(res.redirectPath, { replace: true });
      }
    } catch (err: any) {
      if (err?.status === 502 || err?.message?.includes('502')) {
        setErrorMessage('Server unreachable (Bad Gateway). Ensure backend service is running.');
      } else if (err?.status === 503 || err?.message?.includes('503')) {
        setErrorMessage('Service unavailable. Try again shortly.');
      } else if (err?.status === 504 || err?.message?.includes('504')) {
        setErrorMessage('Gateway timeout. Server took too long to respond.');
      } else if (err?.message?.includes('Network Connection Failed') || err?.message?.includes('Failed to fetch')) {
        setErrorMessage('Server unreachable. Ensure backend service is running on port 8000.');
      } else {
        setErrorMessage(err?.message || 'Invalid email or password.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      style={{
        width: '100%',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        padding: '32px 16px',
        boxSizing: 'border-box',
        backgroundColor: 'var(--academic-canvas)',
      }}
    >
      {/* 1. Header Bar: Brand & Theme Toggle */}
      <header
        style={{
          width: '100%',
          maxWidth: '420px',
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          padding: '0 2px',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            minWidth: 0,
            flex: 1,
            overflow: 'hidden',
            boxSizing: 'border-box',
          }}
        >
          <div
            className="rounded border border-zinc-200 dark:border-white/10 bg-black text-white dark:bg-white dark:text-black font-mono font-bold text-xs"
            style={{
              width: '32px',
              height: '32px',
              minWidth: '32px',
              minHeight: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
              flexShrink: 0,
            }}
          >
            IAS
          </div>
          <span className="font-bold text-xs tracking-tight text-zinc-900 dark:text-white truncate">
            Academia Gateway
          </span>
        </div>

        <Button
          variant="secondary"
          size="icon-sm"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          title="Toggle Theme"
        >
          {theme === 'dark' ? (
            <Sun style={{ width: '14px', height: '14px', flexShrink: 0 }} />
          ) : (
            <Moon style={{ width: '14px', height: '14px', flexShrink: 0 }} />
          )}
        </Button>
      </header>

      {/* 2. Main Institutional Card Container */}
      <main
        className="academic-surface rounded-xl border border-zinc-200 dark:border-white/10 shadow-xl"
        style={{
          width: '100%',
          maxWidth: '420px',
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          padding: '28px 24px',
          boxSizing: 'border-box',
          gap: '20px',
        }}
      >
        {/* Header info */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            minWidth: 0,
            overflow: 'hidden',
            boxSizing: 'border-box',
          }}
        >
          <h1 className="text-lg font-bold text-zinc-900 dark:text-white tracking-tight truncate">
            Sign In
          </h1>
          <div
            className="rounded border border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-zinc-900"
            style={{
              display: 'inline-grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '2px',
              padding: '2px',
              flexShrink: 0,
              boxSizing: 'border-box',
            }}
          >
            <button
              type="button"
              onClick={() => setPortalMode('employee')}
              className={`rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                portalMode === 'employee'
                  ? 'bg-black text-white dark:bg-white dark:text-black shadow-xs'
                  : 'text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-white'
              }`}
              style={{ padding: '4px 10px', boxSizing: 'border-box' }}
            >
              Staff / Admin
            </button>
            <button
              type="button"
              onClick={() => setPortalMode('student')}
              className={`rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                portalMode === 'student'
                  ? 'bg-black text-white dark:bg-white dark:text-black shadow-xs'
                  : 'text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-white'
              }`}
              style={{ padding: '4px 10px', boxSizing: 'border-box' }}
            >
              Student
            </button>
          </div>
        </div>

        {/* Error Banner */}
        {errorMessage && (
          <div
            className="rounded border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/25 text-rose-700 dark:text-rose-300"
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              boxSizing: 'border-box',
              fontSize: '12px',
              lineHeight: 1.4,
              minWidth: 0,
            }}
          >
            <AlertCircle style={{ width: '14px', height: '14px', flexShrink: 0 }} />
            <span style={{ wordBreak: 'break-word', minWidth: 0, flex: 1 }}>{errorMessage}</span>
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            width: '100%',
            minWidth: 0,
            boxSizing: 'border-box',
          }}
        >
          <Input
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            leftIcon={
              <Mail
                className="text-zinc-400 dark:text-zinc-500"
                style={{ width: '14px', height: '14px', flexShrink: 0 }}
              />
            }
          />

          <Input
            label="Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            leftIcon={
              <Lock
                className="text-zinc-400 dark:text-zinc-500"
                style={{ width: '14px', height: '14px', flexShrink: 0 }}
              />
            }
          />

          <Button
            type="submit"
            variant="primary"
            size="md"
            fullWidth
            isLoading={isLoading}
            rightIcon={<ArrowRight style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
          >
            {isLoading ? 'Verifying...' : 'Sign In'}
          </Button>
        </form>
      </main>
    </div>
  );
}
