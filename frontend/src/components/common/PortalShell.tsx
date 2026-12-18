import { useState, type ReactNode } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, Sun, Moon, Menu, X, ChevronDown, KeyRound } from 'lucide-react';
import { useTheme } from '@/provider/themeProvider';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from './Button';
import { ChangePasswordModal } from './ChangePasswordModal';
import { Dropdown } from './Dropdown';

export interface PortalNavItem {
  name: string;
  url: string;
  icon: React.ComponentType<{ style?: React.CSSProperties; className?: string }>;
}

export interface PortalShellProps {
  brandTitle: string;
  brandSubtitle: string;
  brandIcon: ReactNode;
  navItems: PortalNavItem[];
  userName: string;
  userSubtitle: string;
  userInitials: string;
  accountEmail?: string;
  accountRoles?: string[];
  headerTitle: string;
  headerActions?: ReactNode;
  sidebarTopSlot?: ReactNode;
  onLogout: () => void;
}

export function PortalShell({
  brandTitle,
  brandSubtitle,
  brandIcon,
  navItems,
  userName,
  userSubtitle,
  userInitials,
  accountEmail,
  accountRoles,
  headerTitle,
  headerActions,
  sidebarTopSlot,
  onLogout,
}: PortalShellProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

  const isCurrentRoute = (url: string) => location.pathname === url;

  const renderNavTiles = () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
      }}
    >
      {navItems.map((item) => {
        const active = isCurrentRoute(item.url);
        const Icon = item.icon;
        return (
          <button
            key={item.url}
            type="button"
            onClick={() => {
              navigate(item.url);
              setIsMobileMenuOpen(false);
            }}
            className={`rounded text-left transition-colors cursor-pointer text-xs font-medium ${
              active
                ? 'bg-zinc-100 dark:bg-white/10 text-black dark:text-white font-semibold border-l-2 border-l-black dark:border-l-white'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/5 border-l-2 border-l-transparent'
            }`}
            style={{
              width: '100%',
              height: '38px',
              padding: '0 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              minWidth: 0,
              boxSizing: 'border-box',
              lineHeight: 1,
            }}
          >
            <Icon style={{ width: '16px', height: '16px', flexShrink: 0 }} />
            <span className="truncate" style={{ minWidth: 0, flex: 1 }}>
              {item.name}
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100vh',
        overflow: 'hidden',
        backgroundColor: 'var(--academic-canvas)',
        boxSizing: 'border-box',
      }}
    >
      <aside
        className="hidden md:flex border-r border-zinc-200 dark:border-white/10 bg-white dark:bg-[#050505]"
        style={{
          width: '250px',
          height: '100%',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flexShrink: 0,
          padding: '20px 14px',
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            width: '100%',
            flex: 1,
            minHeight: 0,
            minWidth: 0,
            overflow: 'hidden',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              width: '100%',
              minWidth: 0,
              padding: '0 6px 14px 6px',
              borderBottom: '1px solid var(--academic-border)',
              boxSizing: 'border-box',
            }}
          >
            <div
              className="rounded bg-black text-white dark:bg-white dark:text-black font-mono font-bold text-xs"
              style={{
                width: '30px',
                height: '30px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxSizing: 'border-box',
              }}
            >
              {brandIcon}
            </div>
            <div style={{ minWidth: 0, flex: 1, overflow: 'hidden' }}>
              <span className="font-bold text-xs text-zinc-900 dark:text-white block tracking-tight truncate">
                {brandTitle}
              </span>
              <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 block truncate uppercase">
                {brandSubtitle}
              </span>
            </div>
          </div>

          {sidebarTopSlot}
          <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', paddingRight: '2px', boxSizing: 'border-box' }}>
            {renderNavTiles()}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            width: '100%',
            minWidth: 0,
            flexShrink: 0,
            paddingTop: '14px',
            borderTop: '1px solid var(--academic-border)',
            boxSizing: 'border-box',
          }}
        >
          <Dropdown
            align="left"
            width="218px"
            ariaLabel="Account menu"
            triggerClassName="border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 hover:bg-zinc-100 dark:hover:bg-white/10"
            triggerStyle={{ width: '100%', padding: '10px 12px' }}
            trigger={
              <>
                <Avatar
                  style={{ width: '28px', height: '28px', flexShrink: 0 }}
                  className="border border-zinc-300 dark:border-white/20"
                >
                  <AvatarFallback className="bg-black text-white dark:bg-white dark:text-black text-[10px] font-bold">
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
                <div style={{ minWidth: 0, flex: 1, overflow: 'hidden', textAlign: 'left' }}>
                  <span className="text-xs font-semibold text-zinc-900 dark:text-white block truncate">
                    {userName}
                  </span>
                  <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 block truncate">
                    {userSubtitle}
                  </span>
                </div>
                <ChevronDown
                  className="text-zinc-400"
                  style={{ width: '13px', height: '13px', flexShrink: 0 }}
                />
              </>
            }
            items={[
              { type: 'label', label: 'Account' },
              {
                type: 'custom',
                content: (
                  <div
                    style={{
                      padding: '2px 8px 6px 8px',
                      minWidth: 0,
                      boxSizing: 'border-box',
                    }}
                  >
                    <span className="text-xs font-semibold text-zinc-900 dark:text-white block truncate">
                      {userName}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 block truncate">
                      {accountEmail || userSubtitle}
                    </span>
                    {accountRoles && accountRoles.length > 0 && (
                      <div className="text-xs text-zinc-600 dark:text-zinc-300" style={{ paddingTop: '8px', overflowWrap: 'anywhere' }}>
                        <span className="font-semibold">Assigned Roles</span>
                        <div>{accountRoles.join(', ')}</div>
                      </div>
                    )}
                  </div>
                ),
              },
              { type: 'separator' },
              {
                label: 'Change Password',
                icon: <KeyRound style={{ width: '14px', height: '14px', flexShrink: 0 }} />,
                onClick: () => setIsChangePasswordOpen(true),
              },
              {
                label: 'Sign Out',
                variant: 'danger',
                icon: <LogOut style={{ width: '14px', height: '14px', flexShrink: 0 }} />,
                onClick: onLogout,
              },
            ]}
          />
        </div>
      </aside>

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          minWidth: 0,
          boxSizing: 'border-box',
        }}
      >
        <header
          className="border-b border-zinc-200 dark:border-white/10 bg-white dark:bg-[#050505]"
          style={{
            width: '100%',
            height: '56px',
            flexShrink: 0,
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            minWidth: 0,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1, overflow: 'hidden' }}>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="md:hidden flex rounded text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white cursor-pointer"
              style={{
                padding: '6px',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxSizing: 'border-box',
              }}
            >
              <Menu style={{ width: '18px', height: '18px', flexShrink: 0 }} />
            </button>
            <span className="font-semibold text-xs text-zinc-900 dark:text-white capitalize truncate">
              {headerTitle}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            {headerActions}
            <Dropdown
              align="right"
              width="150px"
              ariaLabel="Theme"
              triggerClassName="justify-center border border-zinc-200 dark:border-white/15 bg-zinc-100 dark:bg-white/10 hover:bg-zinc-200 dark:hover:bg-white/15"
              triggerStyle={{ width: '34px', height: '34px', padding: 0 }}
              trigger={
                theme === 'dark' ? (
                  <Sun style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                ) : (
                  <Moon style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                )
              }
              items={[
                { label: 'Light', checked: theme === 'light', onClick: () => setTheme('light') },
                { label: 'Dark', checked: theme === 'dark', onClick: () => setTheme('dark') },
                { label: 'System', checked: theme === 'system', onClick: () => setTheme('system') },
              ]}
            />
          </div>
        </header>

        {isMobileMenuOpen && (
          <div
            className="flex md:hidden bg-black/70"
            style={{
              position: 'fixed',
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
              zIndex: 50,
              boxSizing: 'border-box',
            }}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <div
              className="bg-white dark:bg-[#050505] border-r border-zinc-200 dark:border-white/10"
              style={{
                width: '280px',
                height: '100%',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '16px',
                boxSizing: 'border-box',
                overflow: 'hidden',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1, minHeight: 0, minWidth: 0, overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', minWidth: 0 }}>
                  <span className="font-bold text-xs text-zinc-900 dark:text-white capitalize truncate">
                    {brandTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-zinc-500 hover:text-black dark:hover:text-white cursor-pointer"
                    style={{
                      padding: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <X style={{ width: '16px', height: '16px', flexShrink: 0 }} />
                  </button>
                </div>
                <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', boxSizing: 'border-box' }}>
                  {renderNavTiles()}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
                <Button
                  variant="secondary"
                  size="sm"
                  fullWidth
                  leftIcon={<KeyRound style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsChangePasswordOpen(true);
                  }}
                >
                  Change Password
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  fullWidth
                  leftIcon={<LogOut style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
                  onClick={onLogout}
                >
                  Sign Out
                </Button>
              </div>
            </div>
          </div>
        )}

        <main
          style={{
            flex: 1,
            minWidth: 0,
            minHeight: 0,
            overflowY: 'auto',
            overflowX: 'hidden',
            padding: '24px',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '1600px',
              margin: '0 auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              minWidth: 0,
              boxSizing: 'border-box',
            }}
          >
            <Outlet />
          </div>
        </main>
      </div>
      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
      />
    </div>
  );
}
