import { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Circle,
  RotateCcw,
  Download,
  User,
  Briefcase,
  Settings,
  Eye,
  FileSignature,
  Sparkles,
} from 'lucide-react';

const SECTIONS = [
  {
    id: 'initial',
    title: 'Initial Engagement',
    subtitle: 'First touch & alignment',
    icon: Briefcase,
    items: [
      { id: 'intro_call', label: 'Introductory call scheduled' },
      { id: 'goals_discussed', label: 'Client goals discussed' },
      { id: 'services_overview', label: 'Services overview provided' },
      { id: 'fee_structure', label: 'Fee structure explained' },
      { id: 'agreement_received', label: 'Engagement agreement received' },
    ],
  },
  {
    id: 'client_info',
    title: 'Client Information',
    subtitle: 'Discovery & data gathering',
    icon: User,
    items: [
      { id: 'personal_details', label: 'Personal details collected' },
      { id: 'family_details', label: 'Family details documented' },
      { id: 'income_reviewed', label: 'Income & cash flow reviewed' },
      { id: 'risk_assessed', label: 'Risk tolerance assessed' },
      { id: 'goals_documented', label: 'Goals documented' },
    ],
  },
  {
    id: 'account_setup',
    title: 'Account Setup',
    subtitle: 'Implementation',
    icon: Settings,
    items: [
      { id: 'accounts_opened', label: 'Accounts opened' },
      { id: 'beneficiaries', label: 'Beneficiaries added' },
      { id: 'transfers', label: 'Transfers initiated' },
      { id: 'funding', label: 'Funding confirmed' },
    ],
  },
  {
    id: 'ongoing',
    title: 'Ongoing Service',
    subtitle: 'Stewardship',
    icon: Eye,
    items: [
      { id: 'crm_added', label: 'Client added to CRM' },
      { id: 'reporting_access', label: 'Reporting access provided' },
      { id: 'review_scheduled', label: 'Next review scheduled' },
    ],
  },
];

const STORAGE_KEY = 'erely_onboarding_dashboard_v1';

// ─── Palette ─────────────────────────────────────────
const C = {
  pageBg: '#F4F7FC',       // pale blue-white background
  cardBg: '#FFFFFF',       // pure white
  ink: '#1C2B5E',          // navy primary
  inkSoft: '#2A5298',      // institutional blue
  inkMute: '#6B7FA3',      // muted blue
  borderSoft: '#C9D8EE',   // blue-gray border
  forest: '#2A5298',       // primary accent (institutional blue)
  forestHover: '#1C2B5E',  // navy hover
  copper: '#4A86C8',       // secondary accent (mid blue)
  copperBg: '#EBF3FB',     // mid blue tint background
  forestBg: '#E8EFF8',     // blue tint background
};

export default function OnboardingDashboard() {
  const [clientName, setClientName] = useState('');
  const [completed, setCompleted] = useState({});
  const [notes, setNotes] = useState('');
  const [startDate, setStartDate] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const result = await window.storage.get(STORAGE_KEY);
        if (result && result.value) {
          const data = JSON.parse(result.value);
          setClientName(data.clientName || '');
          setCompleted(data.completed || {});
          setNotes(data.notes || '');
          setStartDate(data.startDate || new Date().toISOString());
        } else {
          setStartDate(new Date().toISOString());
        }
      } catch {
        setStartDate(new Date().toISOString());
      }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    (async () => {
      try {
        await window.storage.set(
          STORAGE_KEY,
          JSON.stringify({ clientName, completed, notes, startDate })
        );
      } catch {}
    })();
  }, [clientName, completed, notes, startDate, loaded]);

  const totalItems = SECTIONS.reduce((sum, s) => sum + s.items.length, 0);
  const completedCount = Object.values(completed).filter(Boolean).length;
  const progressPct =
    totalItems === 0 ? 0 : Math.round((completedCount / totalItems) * 100);
  const phasesActive = SECTIONS.filter((s) =>
    s.items.some((i) => completed[i.id])
  ).length;

  const toggle = (id) =>
    setCompleted((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    setCompleted({});
    setClientName('');
    setNotes('');
    setStartDate(new Date().toISOString());
    setConfirmReset(false);
  };

  const handleExport = () => {
    const exportData = {
      client: clientName || 'Untitled Client',
      engagement_started: startDate,
      progress: {
        completed: completedCount,
        total: totalItems,
        percent: progressPct,
      },
      sections: SECTIONS.map((s) => ({
        phase: s.title,
        completed: s.items.filter((i) => completed[i.id]).length,
        total: s.items.length,
        items: s.items.map((i) => ({
          item: i.label,
          completed: !!completed[i.id],
        })),
      })),
      advisor_notes: notes,
      exported_at: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `onboarding_${(clientName || 'client')
      .replace(/\s+/g, '_')
      .toLowerCase()}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatDate = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getStatus = () => {
    if (progressPct === 0)
      return { label: 'Not Started', tone: C.inkMute, bg: '#EFE7D2' };
    if (progressPct === 100)
      return { label: 'Complete', tone: C.forest, bg: C.forestBg };
    if (progressPct < 35)
      return { label: 'In Discovery', tone: C.copper, bg: C.copperBg };
    if (progressPct < 75)
      return { label: 'In Progress', tone: C.copper, bg: C.copperBg };
    return { label: 'Finalizing', tone: C.forest, bg: C.forestBg };
  };

  const status = getStatus();
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div
      className="min-h-screen relative"
      style={{ backgroundColor: C.pageBg }}
    >
      <link
        href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..700&family=DM+Sans:wght@300;400;500;600&display=swap"
        rel="stylesheet"
      />

      <style>{`
        .dashboard-root, .dashboard-root input, .dashboard-root textarea, .dashboard-root button {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        .serif { font-family: 'Fraunces', Georgia, serif; }
        .label-eyebrow {
          font-family: 'DM Sans', sans-serif;
          font-size: 10px;
          letter-spacing: 0.25em;
          text-transform: uppercase;
          font-weight: 600;
          color: ${C.inkMute};
        }
        .card-shadow {
          box-shadow: 0 1px 0 rgba(31,26,18,0.04), 0 1px 3px rgba(31,26,18,0.06);
        }
      `}</style>

      {/* Paper-grain overlay */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.06]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <div className="dashboard-root relative max-w-6xl mx-auto px-6 md:px-12 py-10 md:py-14">
        {/* ─── Header ────────────────────────────────── */}
        <header className="mb-10 md:mb-14">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-px" style={{ backgroundColor: C.copper }} />
              <span
                className="label-eyebrow"
                style={{ color: C.copper, fontWeight: 700 }}
              >
                Wealth Advisory · Onboarding Protocol
              </span>
            </div>
            <span
              className="text-xs tabular-nums"
              style={{ color: C.inkSoft }}
            >
              {today}
            </span>
          </div>

          <h1
            className="serif text-5xl md:text-7xl leading-[0.95] tracking-tight mb-3"
            style={{
              color: C.ink,
              fontWeight: 400,
              fontStyle: 'italic',
            }}
          >
            Client Onboarding
          </h1>
          <p
            className="text-base md:text-[17px] max-w-2xl leading-relaxed"
            style={{ color: C.inkSoft }}
          >
            A structured engagement protocol — from introductory call to first
            portfolio review. Every step intentional, every detail recorded.
          </p>
        </header>

        {/* ─── Client identity row ──────────────────── */}
        <div
          className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 mb-10 md:mb-14 pb-10 md:pb-12"
          style={{ borderBottom: `1px solid ${C.borderSoft}` }}
        >
          <div className="md:col-span-7">
            <label className="label-eyebrow block mb-2">Client</label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Enter client name"
              className="serif w-full bg-transparent border-0 border-b pb-2 text-3xl md:text-4xl transition-colors focus:outline-none"
              style={{
                borderBottomColor: clientName ? C.forest : C.borderSoft,
                color: C.ink,
                fontWeight: 400,
              }}
            />
          </div>
          <div
            className="md:col-span-5 md:pl-8 flex flex-col justify-end"
            style={{ borderLeft: `1px solid ${C.borderSoft}` }}
          >
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <div className="label-eyebrow mb-1.5">Status</div>
                <span
                  className="serif italic inline-block px-3 py-1 rounded-full text-base"
                  style={{
                    color: status.tone,
                    backgroundColor: status.bg,
                    fontWeight: 500,
                    border: `1px solid ${status.tone}`,
                  }}
                >
                  {status.label}
                </span>
              </div>
              <div className="text-right">
                <div className="label-eyebrow mb-1.5">Started</div>
                <div className="text-sm tabular-nums" style={{ color: C.ink }}>
                  {formatDate(startDate)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Progress overview ─────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 mb-12 md:mb-16">
          <div className="md:col-span-5">
            <div className="label-eyebrow mb-4">Overall Progress</div>

            {/* Proportional figure: ~56–64px primary, ~24–32px %, body-size descriptor */}
            <div className="flex items-baseline gap-1 mb-2">
              <span
                className="serif tabular-nums leading-none"
                style={{
                  color: C.ink,
                  fontWeight: 400,
                  fontSize: 'clamp(48px, 8vw, 64px)',
                }}
              >
                {progressPct}
              </span>
              <span
                className="serif leading-none"
                style={{
                  color: C.ink,
                  fontWeight: 400,
                  fontSize: 'clamp(24px, 4vw, 32px)',
                }}
              >
                %
              </span>
            </div>

            <div
              className="text-sm tabular-nums mb-5"
              style={{ color: C.inkSoft }}
            >
              <span style={{ color: C.forest, fontWeight: 600 }}>
                {completedCount}
              </span>
              <span style={{ color: C.inkMute }}> of </span>
              <span style={{ color: C.ink, fontWeight: 500 }}>
                {totalItems}
              </span>
              <span style={{ color: C.inkMute }}> tasks complete</span>
            </div>

            {/* Hairline progress bar */}
            <div
              className="relative h-px w-full"
              style={{ backgroundColor: C.borderSoft }}
            >
              <div
                className="absolute top-0 left-0 h-px transition-all duration-700 ease-out"
                style={{
                  width: `${progressPct}%`,
                  backgroundColor: C.forest,
                }}
              />
              <div
                className="absolute -top-[3px] w-px h-[7px] transition-all duration-700 ease-out"
                style={{
                  left: `${progressPct}%`,
                  backgroundColor: C.forest,
                }}
              />
            </div>
          </div>

          <div className="md:col-span-7 grid grid-cols-3 gap-6">
            <Stat
              label="Completed"
              value={completedCount}
              suffix={`of ${totalItems}`}
              accent={C.forest}
            />
            <Stat
              label="Remaining"
              value={totalItems - completedCount}
              suffix="tasks"
              accent={C.copper}
            />
            <Stat
              label="Phases Active"
              value={phasesActive}
              suffix={`of ${SECTIONS.length}`}
              accent={C.ink}
            />
          </div>
        </div>

        {/* ─── Phase cards ──────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 mb-12 md:mb-16">
          {SECTIONS.map((section, idx) => {
            const sectionCompleted = section.items.filter(
              (i) => completed[i.id]
            ).length;
            const sectionPct = Math.round(
              (sectionCompleted / section.items.length) * 100
            );
            const Icon = section.icon;
            const isComplete = sectionPct === 100;
            const hasProgress = sectionCompleted > 0;

            return (
              <div
                key={section.id}
                className="rounded-sm overflow-hidden card-shadow transition-all"
                style={{
                  backgroundColor: C.cardBg,
                  border: `1px solid ${
                    isComplete ? C.forest : C.borderSoft
                  }`,
                }}
              >
                <div
                  className="px-6 pt-5 pb-4"
                  style={{ borderBottom: `1px solid ${C.borderSoft}` }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center transition-all"
                        style={{
                          backgroundColor: isComplete
                            ? C.forest
                            : hasProgress
                            ? C.copperBg
                            : C.forestBg,
                          color: isComplete
                            ? '#FFFFFF'
                            : hasProgress
                            ? C.copper
                            : C.forest,
                          border: isComplete
                            ? 'none'
                            : `1px solid ${
                                hasProgress ? C.copper : C.forest
                              }`,
                        }}
                      >
                        <Icon size={16} strokeWidth={1.75} />
                      </div>
                      <div>
                        <div
                          className="label-eyebrow"
                          style={{ color: C.copper, fontWeight: 700 }}
                        >
                          Phase {String(idx + 1).padStart(2, '0')}
                          <span
                            className="mx-1.5"
                            style={{ color: C.inkMute, fontWeight: 400 }}
                          >
                            ·
                          </span>
                          <span
                            style={{ color: C.inkMute, fontWeight: 500 }}
                          >
                            {section.subtitle}
                          </span>
                        </div>
                        <h3
                          className="serif text-xl md:text-[22px] mt-0.5"
                          style={{ color: C.ink, fontWeight: 500 }}
                        >
                          {section.title}
                        </h3>
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className="serif text-2xl tabular-nums leading-none"
                        style={{ color: C.ink }}
                      >
                        {sectionCompleted}
                        <span style={{ color: C.inkMute }}>
                          /{section.items.length}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div
                    className="relative h-px"
                    style={{ backgroundColor: C.borderSoft }}
                  >
                    <div
                      className="absolute top-0 left-0 h-px transition-all duration-500 ease-out"
                      style={{
                        width: `${sectionPct}%`,
                        backgroundColor: isComplete ? C.forest : C.copper,
                      }}
                    />
                  </div>
                </div>

                <div className="px-6 py-3">
                  <ul>
                    {section.items.map((item) => {
                      const isChecked = !!completed[item.id];
                      return (
                        <li key={item.id}>
                          <button
                            onClick={() => toggle(item.id)}
                            className="w-full text-left flex items-start gap-3 py-2.5 group"
                          >
                            <span className="mt-[2px] flex-shrink-0 transition-all">
                              {isChecked ? (
                                <CheckCircle2
                                  size={18}
                                  strokeWidth={1.75}
                                  style={{ color: C.forest }}
                                />
                              ) : (
                                <Circle
                                  size={18}
                                  strokeWidth={1.5}
                                  style={{ color: C.borderSoft }}
                                  className="group-hover:opacity-80 transition-opacity"
                                />
                              )}
                            </span>
                            <span
                              className="text-[15px] leading-snug transition-all"
                              style={{
                                color: isChecked ? C.inkMute : C.ink,
                                textDecoration: isChecked
                                  ? 'line-through'
                                  : 'none',
                                textDecorationColor: C.borderSoft,
                              }}
                            >
                              {item.label}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* ─── Advisor Notes ────────────────────────── */}
        <div className="mb-12 md:mb-14">
          <div className="flex items-center gap-3 mb-4">
            <FileSignature
              size={18}
              strokeWidth={1.75}
              style={{ color: C.copper }}
            />
            <h3
              className="serif text-2xl md:text-[26px]"
              style={{ color: C.ink, fontWeight: 500 }}
            >
              Advisor Notes
            </h3>
            <div
              className="flex-1 h-px ml-2"
              style={{ backgroundColor: C.borderSoft }}
            />
          </div>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Document conversations, follow-ups, planning observations, beneficiary details, and key decisions…"
            rows={7}
            className="w-full rounded-sm p-5 text-[15px] leading-relaxed transition-colors resize-y focus:outline-none card-shadow"
            style={{
              backgroundColor: C.cardBg,
              border: `1px solid ${C.borderSoft}`,
              color: C.ink,
              fontFamily: 'DM Sans, sans-serif',
            }}
            onFocus={(e) => (e.currentTarget.style.borderColor = C.forest)}
            onBlur={(e) =>
              (e.currentTarget.style.borderColor = C.borderSoft)
            }
          />
        </div>

        {/* ─── Footer actions ───────────────────────── */}
        <div
          className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pt-8"
          style={{ borderTop: `1px solid ${C.borderSoft}` }}
        >
          <div
            className="text-xs flex items-center gap-2"
            style={{ color: C.inkMute }}
          >
            <Sparkles size={12} strokeWidth={1.75} style={{ color: C.copper }} />
            <span>Auto-saves locally · Persists across sessions</span>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-5 py-2.5 text-sm rounded-sm transition-colors font-medium"
              style={{ backgroundColor: C.forest, color: '#FFFFFF' }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = C.forestHover)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = C.forest)
              }
            >
              <Download size={14} strokeWidth={2} />
              Export Record
            </button>
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-5 py-2.5 text-sm rounded-sm transition-colors font-medium"
              style={{
                border: `1px solid ${confirmReset ? C.copper : C.ink}`,
                color: confirmReset ? C.copper : C.ink,
                backgroundColor: 'transparent',
              }}
            >
              <RotateCcw size={14} strokeWidth={2} />
              {confirmReset ? 'Click again to confirm' : 'Reset'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, suffix, accent }) {
  return (
    <div>
      <div className="label-eyebrow mb-2">{label}</div>
      <div className="flex items-baseline gap-2">
        <span
          className="serif tabular-nums leading-none"
          style={{
            color: accent || C.ink,
            fontWeight: 400,
            fontSize: 'clamp(32px, 5vw, 40px)',
          }}
        >
          {value}
        </span>
        <span className="text-xs" style={{ color: C.inkMute }}>
          {suffix}
        </span>
      </div>
    </div>
  );
}
