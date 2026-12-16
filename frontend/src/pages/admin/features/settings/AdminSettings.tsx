import { useState, useEffect } from 'react';
import { Save, CheckCircle2, Loader2 } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  PageHeader,
  FormField,
  FormGrid,
  FormStack,
  Input,
} from '@/components/common';
import { adminApi, type AdminSettingsData } from './api';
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
          <CheckCircle2
            style={{ width: '16px', height: '16px', flexShrink: 0 }}
            className="text-emerald-600 dark:text-emerald-400"
          />
          <span>{toastMessage}</span>
        </div>
      )}

      <PageHeader title="Settings" />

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
              <Loader2
                style={{ width: '16px', height: '16px', flexShrink: 0 }}
                className="animate-spin text-zinc-400"
              />
              <span>Loading settings...</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <FormStack style={{ gap: '24px' }}>
                <FormGrid>
                  <FormField label="Institution Name">
                    <Input
                      value={settings.institutionName || ''}
                      onChange={(e) =>
                        setSettings({ ...settings, institutionName: e.target.value })
                      }
                    />
                  </FormField>

                  <FormField label="Institution Code">
                    <Input
                      value={settings.institutionCode || ''}
                      onChange={(e) =>
                        setSettings({ ...settings, institutionCode: e.target.value })
                      }
                    />
                  </FormField>

                  <FormField label="Active Academic Term">
                    <Input
                      value={settings.currentTerm || ''}
                      onChange={(e) => setSettings({ ...settings, currentTerm: e.target.value })}
                    />
                  </FormField>

                  <FormField label="Grading Scale">
                    <Input
                      value={settings.gradingScale || ''}
                      onChange={(e) => setSettings({ ...settings, gradingScale: e.target.value })}
                    />
                  </FormField>

                  <FormField label="Attendance Mandate Rate (%)">
                    <Input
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
                    />
                  </FormField>

                  <FormField label="Policies">
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        gap: '12px',
                        minWidth: 0,
                        boxSizing: 'border-box',
                      }}
                    >
                      <label
                        className="cursor-pointer"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          minWidth: 0,
                          boxSizing: 'border-box',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={settings.ferpaStrictPolicy || false}
                          onChange={(e) =>
                            setSettings({ ...settings, ferpaStrictPolicy: e.target.checked })
                          }
                          className="rounded border-zinc-300 dark:border-zinc-700"
                          style={{ flexShrink: 0 }}
                        />
                        <span className="text-xs font-medium text-zinc-900 dark:text-white">
                          Enforce Strict FERPA Policy
                        </span>
                      </label>

                      <label
                        className="cursor-pointer"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          minWidth: 0,
                          boxSizing: 'border-box',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={settings.allowSelfRegistration || false}
                          onChange={(e) =>
                            setSettings({ ...settings, allowSelfRegistration: e.target.checked })
                          }
                          className="rounded border-zinc-300 dark:border-zinc-700"
                          style={{ flexShrink: 0 }}
                        />
                        <span className="text-xs font-medium text-zinc-900 dark:text-white">
                          Allow Public Student Self-Registration
                        </span>
                      </label>
                    </div>
                  </FormField>
                </FormGrid>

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
                        <Loader2
                          style={{ width: '14px', height: '14px', flexShrink: 0 }}
                          className="animate-spin"
                        />
                      ) : (
                        <Save style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                      )
                    }
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </FormStack>
            </form>
          )}
        </CardContent>
      </Card>
    </>
  );
}
