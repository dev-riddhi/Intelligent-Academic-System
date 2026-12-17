import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  PageHeader,
  FormField,
  FormGrid,
  FormStack,
  Input,
  LoadingState,
  Notice,
  Checkbox,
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
      {toastMessage && <Notice variant="success">{toastMessage}</Notice>}

      <PageHeader title="Settings" />

      <Card>
        <CardContent>
          {loading ? (
            <LoadingState message="Loading settings..." />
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
                      <Checkbox
                        label="Enforce Strict FERPA Policy"
                        checked={settings.ferpaStrictPolicy || false}
                        onChange={(e) => setSettings({ ...settings, ferpaStrictPolicy: e.target.checked })}
                      />
                      <Checkbox
                        label="Allow Public Student Self-Registration"
                        checked={settings.allowSelfRegistration || false}
                        onChange={(e) => setSettings({ ...settings, allowSelfRegistration: e.target.checked })}
                      />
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
                    disabled={loading}
                    isLoading={saving}
                    leftIcon={<Save size={14} />}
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
