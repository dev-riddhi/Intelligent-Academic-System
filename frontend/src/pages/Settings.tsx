import { useState } from 'react';
import {
  Save,
  ShieldCheck,
  Building,
  GraduationCap,
  CalendarCheck,
  CheckCircle2,
} from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';

export interface AcademicSettings {
  campus: {
    institutionName: string;
    campusLocation: string;
    academicTerm: string;
    registrarEmail: string;
    timezone: string;
  };
  grading: {
    gradingScale: string;
    deansListThreshold: number;
    probationThreshold: number;
    maxPassFailCredits: number;
    enforcePrerequisiteBlocks: boolean;
  };
  attendance: {
    minimumAttendanceRate: number;
    tardyAlertThreshold: number;
    excuseSubmissionWindowHours: number;
    autoNotifyParents: boolean;
  };
  privacy: {
    ferpaDirectorySuppression: boolean;
    requireFaculty2FA: boolean;
    digitalTranscriptWatermark: boolean;
    auditLogRetentionYears: number;
  };
}

const defaultSettings: AcademicSettings = {
  campus: {
    institutionName: 'Academia University Institute of Technology',
    campusLocation: 'North Campus Quadrangle, Cambridge, MA',
    academicTerm: 'Fall Term 2026 (Aug 24 - Dec 18)',
    registrarEmail: 'registrar@academia.edu',
    timezone: 'America/New_York (EST/EDT)',
  },
  grading: {
    gradingScale: '4.0 Standard Letter (A-F)',
    deansListThreshold: 3.75,
    probationThreshold: 2.0,
    maxPassFailCredits: 12,
    enforcePrerequisiteBlocks: true,
  },
  attendance: {
    minimumAttendanceRate: 85,
    tardyAlertThreshold: 3,
    excuseSubmissionWindowHours: 48,
    autoNotifyParents: false,
  },
  privacy: {
    ferpaDirectorySuppression: true,
    requireFaculty2FA: true,
    digitalTranscriptWatermark: true,
    auditLogRetentionYears: 7,
  },
};

export default function Settings() {
  const [settings, setSettings] = useState<AcademicSettings>(defaultSettings);
  const [activeTab, setActiveTab] = useState<'campus' | 'grading' | 'attendance' | 'privacy'>('campus');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setToastMessage('Academic institutional settings saved and propagated successfully.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '1800px',
        minWidth: 0,
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '32px',
        boxSizing: 'border-box',
      }}
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-slate-900/95 px-4 py-3 text-xs font-semibold text-emerald-400 shadow-2xl backdrop-blur-md animate-in slide-in-from-bottom-5"
          style={{ boxSizing: 'border-box' }}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Page Header Widget */}
      <PageHeader
        title="System Settings & Academic Governance"
        subtitle="Configure institutional campus policies, academic grading standards, attendance rules, and FERPA regulatory compliance."
        badge="Institutional Admin Edition"
        badgeVariant="indigo"
        actions={
          <button
            onClick={handleSave}
            className="rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:via-violet-500 hover:to-cyan-500 active:scale-95 transition-all cursor-pointer"
            style={{
              height: '38px',
              minHeight: '38px',
              padding: '0 20px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              boxSizing: 'border-box',
              lineHeight: 1,
              whiteSpace: 'nowrap',
            }}
          >
            <Save style={{ width: '14px', height: '14px', flexShrink: 0 }} />
            <span>Save Preferences</span>
          </button>
        }
      />

      {/* 2. Navigation Tabs */}
      <div
        className="rounded-2xl border border-slate-800/80 bg-[#0E1526]/90 p-1.5 backdrop-blur-md overflow-x-auto shadow-md"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          boxSizing: 'border-box',
        }}
      >
        {[
          { id: 'campus', label: 'Campus & Institution', icon: Building },
          { id: 'grading', label: 'Grading & Academic Standards', icon: GraduationCap },
          { id: 'attendance', label: 'Attendance & Absence Rules', icon: CalendarCheck },
          { id: 'privacy', label: 'FERPA Privacy & Compliance', icon: ShieldCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
              style={{
                height: '42px',
                padding: '0 18px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxSizing: 'border-box',
                lineHeight: 1,
              }}
            >
              <Icon style={{ width: '15px', height: '15px' }} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Form Body Container */}
      <form
        onSubmit={handleSave}
        className="rounded-3xl border border-slate-800/80 bg-[#0E1526]/90 p-8 backdrop-blur-md shadow-md"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          boxSizing: 'border-box',
        }}
      >
        {/* TAB 1: Campus & Institution */}
        {activeTab === 'campus' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', boxSizing: 'border-box' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                paddingBottom: '14px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                boxSizing: 'border-box',
              }}
            >
              <Building className="text-indigo-400" style={{ width: '18px', height: '18px' }} />
              <div>
                <h3 className="text-sm font-bold text-white">University Campus & Term Governance</h3>
                <p className="text-xs text-slate-400">Institutional identity and active calendar term configuration</p>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '20px',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-xs font-semibold text-slate-300">University / Institution Name</label>
                <input
                  type="text"
                  value={settings.campus.institutionName}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      campus: { ...settings.campus, institutionName: e.target.value },
                    })
                  }
                  className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white px-3.5 focus:border-indigo-500 focus:outline-none"
                  style={{ height: '40px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-xs font-semibold text-slate-300">Campus Location & Address</label>
                <input
                  type="text"
                  value={settings.campus.campusLocation}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      campus: { ...settings.campus, campusLocation: e.target.value },
                    })
                  }
                  className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white px-3.5 focus:border-indigo-500 focus:outline-none"
                  style={{ height: '40px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-xs font-semibold text-slate-300">Active Academic Term</label>
                <input
                  type="text"
                  value={settings.campus.academicTerm}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      campus: { ...settings.campus, academicTerm: e.target.value },
                    })
                  }
                  className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white px-3.5 focus:border-indigo-500 focus:outline-none"
                  style={{ height: '40px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-xs font-semibold text-slate-300">Registrar Official Email</label>
                <input
                  type="email"
                  value={settings.campus.registrarEmail}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      campus: { ...settings.campus, registrarEmail: e.target.value },
                    })
                  }
                  className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white px-3.5 focus:border-indigo-500 focus:outline-none"
                  style={{ height: '40px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-xs font-semibold text-slate-300">Institutional Timezone</label>
                <input
                  type="text"
                  value={settings.campus.timezone}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      campus: { ...settings.campus, timezone: e.target.value },
                    })
                  }
                  className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white px-3.5 focus:border-indigo-500 focus:outline-none"
                  style={{ height: '40px', boxSizing: 'border-box' }}
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Grading & Academic Standards */}
        {activeTab === 'grading' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', boxSizing: 'border-box' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                paddingBottom: '14px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                boxSizing: 'border-box',
              }}
            >
              <GraduationCap className="text-cyan-400" style={{ width: '18px', height: '18px' }} />
              <div>
                <h3 className="text-sm font-bold text-white">Grading Scales & Academic Standing Rules</h3>
                <p className="text-xs text-slate-400">Configure GPA cutoffs, honors thresholds, and prerequisite enforcement</p>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '20px',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-xs font-semibold text-slate-300">Grading Scale Format</label>
                <select
                  value={settings.grading.gradingScale}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      grading: { ...settings.grading, gradingScale: e.target.value },
                    })
                  }
                  className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white px-3.5 focus:border-indigo-500 focus:outline-none cursor-pointer"
                  style={{ height: '40px', boxSizing: 'border-box' }}
                >
                  <option value="4.0 Standard Letter (A-F)">4.0 Standard Letter (A-F with +/-)</option>
                  <option value="4.3 Honors Weighted">4.3 Honors Weighted Scale</option>
                  <option value="Percentage / Numerical 100">Percentage / Numerical (0-100%)</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-xs font-semibold text-slate-300">Dean's List GPA Threshold</label>
                <input
                  type="number"
                  step="0.05"
                  min="3.0"
                  max="4.0"
                  value={settings.grading.deansListThreshold}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      grading: { ...settings.grading, deansListThreshold: parseFloat(e.target.value) },
                    })
                  }
                  className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white px-3.5 focus:border-indigo-500 focus:outline-none"
                  style={{ height: '40px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-xs font-semibold text-slate-300">Academic Review Warning Cutoff</label>
                <input
                  type="number"
                  step="0.05"
                  min="1.0"
                  max="3.0"
                  value={settings.grading.probationThreshold}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      grading: { ...settings.grading, probationThreshold: parseFloat(e.target.value) },
                    })
                  }
                  className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white px-3.5 focus:border-indigo-500 focus:outline-none"
                  style={{ height: '40px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-xs font-semibold text-slate-300">Max Pass/Fail Credits Allowed</label>
                <input
                  type="number"
                  min="0"
                  max="30"
                  value={settings.grading.maxPassFailCredits}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      grading: { ...settings.grading, maxPassFailCredits: parseInt(e.target.value, 10) },
                    })
                  }
                  className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white px-3.5 focus:border-indigo-500 focus:outline-none"
                  style={{ height: '40px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div
              className="rounded-xl border border-white/5 bg-[#121A2C]/60 p-4 flex items-center justify-between"
              style={{ boxSizing: 'border-box' }}
            >
              <div>
                <span className="text-xs font-semibold text-white block">
                  Strict Prerequisite Enforcement Lock
                </span>
                <span className="text-[11px] text-slate-400">
                  Prevents student course registration if departmental prerequisite coursework is incomplete.
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.grading.enforcePrerequisiteBlocks}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    grading: { ...settings.grading, enforcePrerequisiteBlocks: e.target.checked },
                  })
                }
                className="h-4 w-4 rounded accent-indigo-500 cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* TAB 3: Attendance & Absence Rules */}
        {activeTab === 'attendance' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', boxSizing: 'border-box' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                paddingBottom: '14px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                boxSizing: 'border-box',
              }}
            >
              <CalendarCheck className="text-emerald-400" style={{ width: '18px', height: '18px' }} />
              <div>
                <h3 className="text-sm font-bold text-white">Attendance Mandates & Notification Rules</h3>
                <p className="text-xs text-slate-400">Define course presence benchmarks and automatic absenteeism escalations</p>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '20px',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-xs font-semibold text-slate-300">
                  Minimum Institutional Attendance Requirement ({settings.attendance.minimumAttendanceRate}%)
                </label>
                <input
                  type="range"
                  min="70"
                  max="95"
                  value={settings.attendance.minimumAttendanceRate}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      attendance: { ...settings.attendance, minimumAttendanceRate: parseInt(e.target.value, 10) },
                    })
                  }
                  className="accent-emerald-500 cursor-pointer"
                  style={{ height: '40px' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-xs font-semibold text-slate-300">
                  Tardy-to-Absence Warning Threshold (Sessions)
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={settings.attendance.tardyAlertThreshold}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      attendance: { ...settings.attendance, tardyAlertThreshold: parseInt(e.target.value, 10) },
                    })
                  }
                  className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white px-3.5 focus:border-indigo-500 focus:outline-none"
                  style={{ height: '40px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-xs font-semibold text-slate-300">
                  Absence Excuse Documentation Window (Hours)
                </label>
                <input
                  type="number"
                  min="12"
                  max="168"
                  value={settings.attendance.excuseSubmissionWindowHours}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      attendance: {
                        ...settings.attendance,
                        excuseSubmissionWindowHours: parseInt(e.target.value, 10),
                      },
                    })
                  }
                  className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white px-3.5 focus:border-indigo-500 focus:outline-none"
                  style={{ height: '40px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div
              className="rounded-xl border border-white/5 bg-[#121A2C]/60 p-4 flex items-center justify-between"
              style={{ boxSizing: 'border-box' }}
            >
              <div>
                <span className="text-xs font-semibold text-white block">
                  Automatic Student & Advisor Absenteeism Alerts
                </span>
                <span className="text-[11px] text-slate-400">
                  Dispatches immediate automated alerts to student email and faculty advisor when unexcused absences exceed 3 classes.
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.attendance.autoNotifyParents}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    attendance: { ...settings.attendance, autoNotifyParents: e.target.checked },
                  })
                }
                className="h-4 w-4 rounded accent-emerald-500 cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* TAB 4: FERPA Privacy & Regulatory Governance */}
        {activeTab === 'privacy' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', boxSizing: 'border-box' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                paddingBottom: '14px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                boxSizing: 'border-box',
              }}
            >
              <ShieldCheck className="text-indigo-400" style={{ width: '18px', height: '18px' }} />
              <div>
                <h3 className="text-sm font-bold text-white">FERPA Privacy & Regulatory Data Protection</h3>
                <p className="text-xs text-slate-400">Maintain compliance with federal educational records privacy mandates</p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', boxSizing: 'border-box' }}>
              <div
                className="rounded-xl border border-white/5 bg-[#121A2C]/60 p-4 flex items-center justify-between"
                style={{ boxSizing: 'border-box' }}
              >
                <div>
                  <span className="text-xs font-semibold text-white block">
                    Strict FERPA Directory Information Suppression
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Withholds public listing of student phone numbers, email addresses, and enrollment records unless explicitly authorized.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.privacy.ferpaDirectorySuppression}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      privacy: { ...settings.privacy, ferpaDirectorySuppression: e.target.checked },
                    })
                  }
                  className="h-4 w-4 rounded accent-indigo-500 cursor-pointer"
                />
              </div>

              <div
                className="rounded-xl border border-white/5 bg-[#121A2C]/60 p-4 flex items-center justify-between"
                style={{ boxSizing: 'border-box' }}
              >
                <div>
                  <span className="text-xs font-semibold text-white block">
                    Mandatory 2-Factor Authentication (2FA) for Faculty & Staff
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Enforces hardware security keys or authenticator apps before granting access to grade entry and student transcripts.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.privacy.requireFaculty2FA}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      privacy: { ...settings.privacy, requireFaculty2FA: e.target.checked },
                    })
                  }
                  className="h-4 w-4 rounded accent-indigo-500 cursor-pointer"
                />
              </div>

              <div
                className="rounded-xl border border-white/5 bg-[#121A2C]/60 p-4 flex items-center justify-between"
                style={{ boxSizing: 'border-box' }}
              >
                <div>
                  <span className="text-xs font-semibold text-white block">
                    Cryptographic Watermarking on All Exported Transcripts
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Embeds verifiable digital seals, institutional registrar signatures, and tamper-evident hashes in generated PDFs.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.privacy.digitalTranscriptWatermark}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      privacy: { ...settings.privacy, digitalTranscriptWatermark: e.target.checked },
                    })
                  }
                  className="h-4 w-4 rounded accent-indigo-500 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* Form Footer Save Button */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingTop: '16px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            boxSizing: 'border-box',
          }}
        >
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:via-violet-500 hover:to-cyan-500 active:scale-95 transition-all cursor-pointer"
            style={{
              height: '40px',
              padding: '0 24px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              boxSizing: 'border-box',
              lineHeight: 1,
            }}
          >
            <Save style={{ width: '14px', height: '14px' }} />
            <span>Save Preferences</span>
          </button>
        </div>
      </form>
    </div>
  );
}
