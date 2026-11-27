import { useState, useEffect } from 'react';
import { Save, CheckCircle2, Loader2 } from 'lucide-react';
import { Button, Card, CardContent } from '@/components/common';
import { adminApi, type AdminSettingsData } from '../api';
import { useDialog } from '@/provider/dialogContext';

export default function AdminSettings() {
  const { alert: alertDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [settings, setSettings] = useState<AdminSettingsData>({
    institutionName: '',
    institutionCode: '',
    currentTerm: '',
    gradingScale: '',
    attendanceMandatePercent: 0,
    ferpaStrictPolicy: false,
    allowSelfRegistration: false,
  });

  useEffect(() => {
    let isMounted = true;
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const res = await adminApi.getSettings();
        if (isMounted && res.data) {
          setSettings(res.data);
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchSettings();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await adminApi.updateSettings(settings);
      if (res.data) {
        setSettings(res.data);
      }
      setToastMessage('Settings updated successfully.');
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err) {
      console.error('Failed to update settings:', err);
      await alertDialog({
        title: 'Update Error',
        message: 'Failed to update system settings.',
        variant: 'danger',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {toastMessage && (
        <div
          role="status"
          className="academic-surface border border-emerald-500/30 rounded-lg text-xs font-medium text-emerald-800 dark:text-emerald-400"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 16px',
            boxSizing: 'border-box',
          }}
        >
          <CheckCircle2 style={{ width: '16px', height: '16px', flexShrink: 0 }} className="text-emerald-600 dark:text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <section
        className="border-b border-zinc-200 dark:border-zinc-800"
        style={{
          width: '100%',
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          paddingBottom: '16px',
          boxSizing: 'border-box',
        }}
      >
        <h1
          className="text-slate-900 dark:text-white font-bold tracking-tight"
          style={{ fontSize: '24px', lineHeight: 1.2, margin: 0 }}
        >
          Settings
        </h1>
      </section>

      <Card>
        <CardContent>
          {loading ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '32px 0',
                gap: '8px',
                boxSizing: 'border-box',
              }}
              className="text-zinc-500 text-xs"
            >
              <Loader2 style={{ width: '16px', height: '16px', flexShrink: 0 }} className="animate-spin text-zinc-400" />
              <span>Loading settings...</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '24px',
                width: '100%',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              <div
                className="grid grid-cols-1 md:grid-cols-2"
                style={{
                  width: '100%',
                  minWidth: 0,
                  gap: '16px',
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                  <label className="text-xs font-semibold text-zinc-900 dark:text-white">Institution Name</label>
                  <input
                    type="text"
                    value={settings.institutionName || ''}
                    onChange={(e) => setSettings({ ...settings, institutionName: e.target.value })}
                    className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded outline-none focus:border-black dark:focus:border-white transition-colors"
                    style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                  <label className="text-xs font-semibold text-zinc-900 dark:text-white">Institution Code</label>
                  <input
                    type="text"
                    value={settings.institutionCode || ''}
                    onChange={(e) => setSettings({ ...settings, institutionCode: e.target.value })}
                    className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded outline-none focus:border-black dark:focus:border-white transition-colors"
                    style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                  <label className="text-xs font-semibold text-zinc-900 dark:text-white">Active Academic Term</label>
                  <input
                    type="text"
                    value={settings.currentTerm || ''}
                    onChange={(e) => setSettings({ ...settings, currentTerm: e.target.value })}
                    className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded outline-none focus:border-black dark:focus:border-white transition-colors"
                    style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                  <label className="text-xs font-semibold text-zinc-900 dark:text-white">Grading Scale</label>
                  <input
                    type="text"
                    value={settings.gradingScale || ''}
                    onChange={(e) => setSettings({ ...settings, gradingScale: e.target.value })}
                    className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded outline-none focus:border-black dark:focus:border-white transition-colors"
                    style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                  <label className="text-xs font-semibold text-zinc-900 dark:text-white">Attendance Mandate Rate (%)</label>
                  <input
                    type="number"
                    min="50"
                    max="100"
                    value={settings.attendanceMandatePercent ?? ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        attendanceMandatePercent: parseInt(e.target.value, 10) || 0,
                      })
                    }
                    className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded outline-none focus:border-black dark:focus:border-white transition-colors"
                    style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    gap: '16px',
                    minWidth: 0,
                    boxSizing: 'border-box',
                  }}
                >
                  <label
                    className="cursor-pointer"
                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <input
                      type="checkbox"
                      checked={settings.ferpaStrictPolicy || false}
                      onChange={(e) => setSettings({ ...settings, ferpaStrictPolicy: e.target.checked })}
                      className="rounded border-zinc-300 dark:border-zinc-700"
                    />
                    <span className="text-xs font-medium text-zinc-900 dark:text-white">
                      Enforce Strict FERPA Policy
                    </span>
                  </label>

                  <label
                    className="cursor-pointer"
                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <input
                      type="checkbox"
                      checked={settings.allowSelfRegistration || false}
                      onChange={(e) => setSettings({ ...settings, allowSelfRegistration: e.target.checked })}
                      className="rounded border-zinc-300 dark:border-zinc-700"
                    />
                    <span className="text-xs font-medium text-zinc-900 dark:text-white">
                      Allow Public Student Self-Registration
                    </span>
                  </label>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: '8px',
                  paddingTop: '16px',
                  borderTop: '1px solid var(--academic-border)',
                  width: '100%',
                  boxSizing: 'border-box',
                }}
              >
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={loading || saving}
                  leftIcon={
                    saving ? (
                      <Loader2 style={{ width: '14px', height: '14px', flexShrink: 0 }} className="animate-spin" />
                    ) : (
                      <Save style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                    )
                  }
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </>
  );
}
