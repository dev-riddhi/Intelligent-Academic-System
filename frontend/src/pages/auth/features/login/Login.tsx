import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight, Sun, Moon } from 'lucide-react';
import { useAuth } from '@/pages/auth/provider';
import { useTheme } from '@/provider/themeProvider';
import { Button, Input, Card, CardHeader, CardContent, Notice, FormStack } from '@/components/common';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { theme, setTheme } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px',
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
            <Sun style={{ width: '14px', height: '14px' }} />
          ) : (
            <Moon style={{ width: '14px', height: '14px' }} />
          )}
        </Button>
      </header>

      <Card as="main" className="shadow-xl" style={{ maxWidth: '420px' }}>
        <CardHeader>
          <h1 className="text-lg font-bold text-zinc-900 dark:text-white tracking-tight">Sign In</h1>
        </CardHeader>
        <CardContent style={{ gap: '16px' }}>
          {errorMessage && <Notice variant="error">{errorMessage}</Notice>}
          <form onSubmit={handleSubmit}>
            <FormStack>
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
                    style={{ width: '14px', height: '14px' }}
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
                    style={{ width: '14px', height: '14px' }}
                  />
                }
              />

              <Button
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                isLoading={isLoading}
                rightIcon={<ArrowRight style={{ width: '14px', height: '14px' }} />}
              >
                {isLoading ? 'Verifying...' : 'Sign In'}
              </Button>
            </FormStack>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
