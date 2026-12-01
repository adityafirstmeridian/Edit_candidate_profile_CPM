import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Calendar,
  ChevronRight,
  Clock,
  FileText,
  GraduationCap,
  SquarePen,
} from 'lucide-react';
import { CandidateAvatar } from './CandidateAvatar';
import { AuditLogsPanel } from './AuditLogsPanel';
import { FullProfileEditPage } from './FullProfileEditPage';
import {
  AboutSectionIcon,
  CertificationSectionIcon,
  CoinsStackIcon,
  EducationSectionIcon,
  ExperienceSectionIcon,
  HomeOutlineIcon,
  KeySkillsSectionIcon,
  LocationPinIcon,
  MailOutlineIcon,
  PhoneOutlineIcon,
  VerifiedCheckIcon,
} from './SectionIcons';
import {
  AuditLogEntry,
  CandidateData,
  DEFAULT_CANDIDATE_DATA,
  DEFAULT_EDITOR_NAME,
  calculateDurationLabel,
  computeCandidateChanges,
  formatDisplayDate,
  formatNoticePeriod,
  generateId,
  getMonogram,
  getTotalExperienceSummary,
} from '../types/candidate';

type ProfileTab = 'info' | 'resume' | 'audit';

const STORAGE_KEY = 'candidate_profile_data_v1';
const AUDIT_LOGS_STORAGE_KEY = 'candidate_audit_logs_v1';
const EDITOR_STORAGE_KEY = 'candidate_editor_name_v1';

export const CandidateProfilePage: React.FC = () => {
  const [candidate, setCandidate] = useState<CandidateData>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const migratedProjects = Array.isArray(parsed.projects)
          ? parsed.projects.map((p: Record<string, unknown>) => ({
              id: typeof p.id === 'string' ? p.id : generateId(),
              title: typeof p.title === 'string' ? p.title : '',
              description: typeof p.description === 'string' ? p.description : '',
            }))
          : typeof parsed.project === 'string' && parsed.project.trim()
            ? [{ id: generateId(), title: parsed.project.trim(), description: '' }]
            : [];

        const migratedAchievements = Array.isArray(parsed.achievements)
          ? parsed.achievements
              .map((a: Record<string, unknown>) => ({
                id: typeof a.id === 'string' ? a.id : generateId(),
                text:
                  typeof a.text === 'string'
                    ? a.text
                    : [a.title, a.description].filter((v) => typeof v === 'string' && v).join(' — '),
              }))
              .filter((a: { text: string }) => a.text.trim())
          : typeof parsed.achievement === 'string' && parsed.achievement.trim()
            ? [{ id: generateId(), text: parsed.achievement.trim() }]
            : [];

        const migratedCertifications = Array.isArray(parsed.certifications)
          ? parsed.certifications
              .map((c: Record<string, unknown>) => ({
                id: typeof c.id === 'string' ? c.id : generateId(),
                text:
                  typeof c.text === 'string'
                    ? c.text
                    : [c.name, c.issuer, c.year].filter((v) => typeof v === 'string' && v).join(' · '),
              }))
              .filter((c: { text: string }) => c.text.trim())
          : typeof parsed.certification === 'string' && parsed.certification.trim()
            ? [{ id: generateId(), text: parsed.certification.trim() }]
            : [];

        return {
          ...DEFAULT_CANDIDATE_DATA,
          ...parsed,
          projects: migratedProjects,
          achievements: migratedAchievements,
          certifications: migratedCertifications,
          experienceLevel:
            parsed.experienceLevel ??
            (Array.isArray(parsed.experiences) && parsed.experiences.length > 0
              ? 'experienced'
              : 'fresher'),
        };
      }
    } catch {
      // Ignore storage read errors
    }
    return DEFAULT_CANDIDATE_DATA;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => {
    try {
      const saved = window.localStorage.getItem(AUDIT_LOGS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  const [currentEditor, setCurrentEditor] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem(EDITOR_STORAGE_KEY);
      if (saved && saved.trim()) return saved;
    } catch {
      // Ignore storage read errors
    }
    return DEFAULT_EDITOR_NAME;
  });

  const [activeTab, setActiveTab] = useState<ProfileTab>('info');
  const [isFullEdit, setIsFullEdit] = useState(false);
  const [breadcrumbNotice, setBreadcrumbNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(candidate));
    } catch {
      // Ignore storage write errors
    }
  }, [candidate]);

  useEffect(() => {
    try {
      window.localStorage.setItem(AUDIT_LOGS_STORAGE_KEY, JSON.stringify(auditLogs));
    } catch {
      // Ignore storage write errors
    }
  }, [auditLogs]);

  useEffect(() => {
    try {
      window.localStorage.setItem(EDITOR_STORAGE_KEY, currentEditor);
    } catch {
      // Ignore storage write errors
    }
  }, [currentEditor]);

  const openFullEdit = () => {
    setIsFullEdit(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveFullEdit = (updated: CandidateData) => {
    const changes = computeCandidateChanges(candidate, updated);
    if (changes.length > 0) {
      const entry: AuditLogEntry = {
        id: generateId(),
        editedAt: new Date().toISOString(),
        editedBy: currentEditor.trim() || DEFAULT_EDITOR_NAME,
        editMode: 'Full Edit',
        changes,
      };
      setAuditLogs((prev) => [entry, ...prev]);
    }
    setCandidate(updated);
    setIsFullEdit(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelFullEdit = () => {
    setIsFullEdit(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBreadcrumbClick = (label: string) => {
    setBreadcrumbNotice(`Navigated to ${label}`);
    window.setTimeout(() => {
      setBreadcrumbNotice((current) => (current === `Navigated to ${label}` ? null : current));
    }, 2200);
  };

  const totalExpSummary = getTotalExperienceSummary(candidate.experiences);
  const highestQualification = candidate.educations.find((edu) => edu.isHighest);

  if (isFullEdit) {
    return (
      <FullProfileEditPage
        candidate={candidate}
        currentEditor={currentEditor}
        onChangeEditor={setCurrentEditor}
        onSaveAll={handleSaveFullEdit}
        onCancel={handleCancelFullEdit}
      />
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#e9eaec] flex flex-col">
      {/* Top accent strip */}
      <div className="h-[10px] w-full bg-[#0078b4] shrink-0" />

      {/* Main viewport container */}
      <div className="flex-1 bg-[#f4f5f7] mr-0 sm:mr-[28px] px-4 sm:px-[26px] pt-[24px] pb-[40px]">
        <div className="w-full space-y-[20px]">
          {/* Top Candidate Header Card */}
          <section
            aria-label="Candidate Summary"
            className="w-full rounded-[8px] bg-white px-6 sm:px-[36px] pt-[22px] shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
          >
            {/* Breadcrumb Row */}
            <div className="flex items-center justify-between gap-[12px]">
              <nav aria-label="Breadcrumb" className="flex items-center gap-[8px] text-[13.5px]">
                <button
                  type="button"
                  onClick={() => handleBreadcrumbClick('Home')}
                  className="inline-flex items-center text-[#555555] hover:text-[#0078b4] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0078b4] rounded cursor-pointer"
                  aria-label="Home"
                >
                  <HomeOutlineIcon className="h-[19px] w-[19px]" />
                </button>
                <ChevronRight className="h-[15px] w-[15px] text-[#c4c8ce]" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => handleBreadcrumbClick('Requirement')}
                  className="font-semibold text-[#0078b4] hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0078b4] rounded cursor-pointer whitespace-nowrap shrink-0"
                >
                  Requirement
                </button>
              </nav>

              <div className="flex flex-wrap items-center justify-end gap-[10px]">
                {breadcrumbNotice && (
                  <span className="text-[12px] text-[#6b7280]" role="status">
                    {breadcrumbNotice}
                  </span>
                )}
                <button
                  type="button"
                  onClick={openFullEdit}
                  className="inline-flex items-center gap-[6px] rounded-[6px] bg-[#0078b4] px-[14px] py-[6px] text-[12.5px] font-semibold text-white hover:bg-[#006699] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0078b4]"
                >
                  <SquarePen className="h-[13.5px] w-[13.5px]" aria-hidden="true" />
                  <span>Full Edit</span>
                </button>
              </div>
            </div>

            {/* Candidate Identity & Contact Metadata */}
            <div className="mt-[22px] flex flex-col sm:flex-row sm:items-start gap-[20px]">
              <CandidateAvatar name={candidate.name} />

              <div className="min-w-0 flex-1 pt-[2px]">
                <h1 className="text-[20px] leading-[1.3] font-bold tracking-[-0.01em] text-[#111827]">
                  {candidate.name}
                </h1>

                {/* Contact Row */}
                <div className="mt-[10px] flex flex-wrap items-center gap-x-[22px] gap-y-[8px] text-[13.5px] text-[#1f2937]">
                  {candidate.email && (
                    <div className="flex items-center gap-[6px]">
                      <MailOutlineIcon className="h-[16px] w-[16px] text-[#4b5563] shrink-0" />
                      <a
                        href={`mailto:${candidate.email}`}
                        className="hover:text-[#0078b4] transition-colors"
                      >
                        {candidate.email}
                      </a>
                      {candidate.emailVerified && (
                        <VerifiedCheckIcon className="h-[15px] w-[15px] text-[#22c55e] shrink-0" />
                      )}
                    </div>
                  )}

                  {candidate.phone && (
                    <div className="flex items-center gap-[6px] tabular-nums">
                      <PhoneOutlineIcon className="h-[16px] w-[16px] text-[#4b5563] shrink-0" />
                      <a
                        href={`tel:${candidate.phone}`}
                        className="hover:text-[#0078b4] transition-colors"
                      >
                        {candidate.phone}
                      </a>
                      {candidate.phoneVerified && (
                        <VerifiedCheckIcon className="h-[15px] w-[15px] text-[#22c55e] shrink-0" />
                      )}
                    </div>
                  )}
                </div>

                {/* Designation, Notice Period & Last Active Row */}
                <div className="mt-[12px] flex flex-wrap items-center gap-[10px] text-[12px]">
                  <span
                    className={`inline-flex items-center gap-[6px] rounded-[6px] border px-[10px] py-[4px] transition-colors ${
                      candidate.designation
                        ? 'border-[#7dd3fc] bg-[#f0f9ff] text-[#0369a1]'
                        : 'border-[#e2e8f0] bg-[#f8fafc] text-[#475569]'
                    }`}
                  >
                    <Briefcase
                      className={`h-[13px] w-[13px] shrink-0 ${
                        candidate.designation ? 'text-[#0078b4]' : 'text-[#64748b]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>Designation:</span>
                    <span
                      className={`font-semibold ${
                        candidate.designation ? 'text-[#0c4a6e]' : 'text-[#1e293b]'
                      }`}
                    >
                      {candidate.designation || 'Not Specified'}
                    </span>
                  </span>

                  <span
                    className={`inline-flex items-center gap-[6px] rounded-[6px] border px-[10px] py-[4px] tabular-nums transition-colors ${
                      candidate.noticePeriod !== 'Not Applicable'
                        ? 'border-[#86efac] bg-[#f0fdf4] text-[#15803d]'
                        : 'border-[#e2e8f0] bg-[#f8fafc] text-[#475569]'
                    }`}
                  >
                    <Clock
                      className={`h-[13px] w-[13px] shrink-0 ${
                        candidate.noticePeriod !== 'Not Applicable'
                          ? 'text-[#16a34a]'
                          : 'text-[#64748b]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>Notice Period:</span>
                    <span
                      className={`font-semibold ${
                        candidate.noticePeriod !== 'Not Applicable'
                          ? 'text-[#14532d]'
                          : 'text-[#1e293b]'
                      }`}
                    >
                      {formatNoticePeriod(candidate.noticePeriod)}
                    </span>
                  </span>

                  <span
                    className={`inline-flex items-center gap-[6px] rounded-[6px] border px-[10px] py-[4px] tabular-nums transition-colors ${
                      candidate.experienceLevel === 'experienced' &&
                      candidate.experiences.length > 0
                        ? 'border-[#a5f3fc] bg-[#ecfeff] text-[#0e7490]'
                        : 'border-[#e2e8f0] bg-[#f8fafc] text-[#475569]'
                    }`}
                  >
                    <Calendar
                      className={`h-[13px] w-[13px] shrink-0 ${
                        candidate.experienceLevel === 'experienced' &&
                        candidate.experiences.length > 0
                          ? 'text-[#0891b2]'
                          : 'text-[#64748b]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>Total Experience:</span>
                    <span
                      className={`font-semibold ${
                        candidate.experienceLevel === 'experienced' &&
                        candidate.experiences.length > 0
                          ? 'text-[#164e63]'
                          : 'text-[#1e293b]'
                      }`}
                    >
                      {candidate.experienceLevel === 'fresher' ||
                      candidate.experiences.length === 0
                        ? 'Fresher'
                        : totalExpSummary || '< 1 mo'}
                    </span>
                  </span>

                  {highestQualification && (
                    <span className="inline-flex items-center gap-[6px] rounded-[6px] border border-[#c7d2fe] bg-[#eef2ff] px-[10px] py-[4px] text-[#4338ca]">
                      <GraduationCap
                        className="h-[14px] w-[14px] shrink-0 text-[#4f46e5]"
                        aria-hidden="true"
                      />
                      <span>Highest Qualification:</span>
                      <span className="font-semibold text-[#312e81]">
                        {highestQualification.level}
                      </span>
                    </span>
                  )}

                  <span className="ml-[4px] text-[11px] text-[#6b7280]">
                    Last Active{' '}
                    <span className="font-bold text-[#111827]">{candidate.lastActive}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div
              role="tablist"
              aria-label="Candidate profile sections"
              className="mt-[22px] pl-[18px] sm:pl-[28px] flex items-center gap-[48px]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'info'}
                onClick={() => setActiveTab('info')}
                className={`relative pb-[16px] text-[14.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0078b4] ${
                  activeTab === 'info'
                    ? 'text-[#0078b4]'
                    : 'text-[#4b5563] hover:text-[#111827]'
                }`}
              >
                Info
                {activeTab === 'info' && (
                  <span
                    className="absolute bottom-[10px] left-0 right-0 h-[2px] bg-[#0078b4]"
                    aria-hidden="true"
                  />
                )}
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'resume'}
                onClick={() => setActiveTab('resume')}
                className={`relative pb-[16px] text-[14.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0078b4] ${
                  activeTab === 'resume'
                    ? 'text-[#0078b4]'
                    : 'text-[#4b5563] hover:text-[#111827]'
                }`}
              >
                Resume
                {activeTab === 'resume' && (
                  <span
                    className="absolute bottom-[10px] left-0 right-0 h-[2px] bg-[#0078b4]"
                    aria-hidden="true"
                  />
                )}
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'audit'}
                onClick={() => setActiveTab('audit')}
                className={`relative pb-[16px] inline-flex items-center gap-[6px] text-[14.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0078b4] ${
                  activeTab === 'audit'
                    ? 'text-[#0078b4]'
                    : 'text-[#4b5563] hover:text-[#111827]'
                }`}
              >
                <span>Audit Logs</span>
                {auditLogs.length > 0 && (
                  <span
                    className={`rounded-[4px] px-[6px] py-[1px] text-[11px] font-semibold tabular-nums ${
                      activeTab === 'audit'
                        ? 'bg-[#eff8ff] text-[#0078b4]'
                        : 'bg-[#f3f4f6] text-[#4b5563]'
                    }`}
                  >
                    {auditLogs.length}
                  </span>
                )}
                {activeTab === 'audit' && (
                  <span
                    className="absolute bottom-[10px] left-0 right-0 h-[2px] bg-[#0078b4]"
                    aria-hidden="true"
                  />
                )}
              </button>
            </div>
          </section>

          {/* Lower Details Card */}
          <section
            aria-label={
              activeTab === 'info'
                ? 'Candidate Information'
                : activeTab === 'resume'
                  ? 'Candidate Resume'
                  : 'Candidate Audit Logs'
            }
            className="w-full rounded-[8px] bg-white px-6 sm:pl-[64px] sm:pr-[56px] py-[36px] shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
          >
            {activeTab === 'info' ? (
              <div>
                {/* About Section */}
                <div className="pb-[28px] border-b border-[#e5e7eb]">
                  <div className="flex items-center gap-[8px]">
                    <AboutSectionIcon className="h-[22px] w-[22px] text-[#0078b4] shrink-0" />
                    <h2 className="text-[16.5px] font-semibold text-[#1f2937]">About</h2>
                  </div>

                  <p className="mt-[12px] text-[13.5px] leading-[1.6] text-[#1f2937]">
                    {candidate.about || 'No Data Available'}
                  </p>

                  <div className="mt-[18px] flex flex-wrap items-center gap-x-[28px] gap-y-[6px] text-[12px]">
                    <div>
                      <span className="text-[#6b7280]">Source: </span>
                      <span className="font-semibold text-[#111827]">{candidate.source}</span>
                    </div>
                    <div>
                      <span className="text-[#6b7280]">City: </span>
                      <span className="font-semibold text-[#111827]">{candidate.city}</span>
                    </div>
                  </div>
                </div>

                {/* Experience Section */}
                <div className="py-[26px] border-b border-[#e5e7eb]">
                  <div className="flex items-center gap-[8px]">
                    <ExperienceSectionIcon className="h-[22px] w-[22px] text-[#0078b4] shrink-0" />
                    <h2 className="text-[16.5px] font-semibold text-[#1f2937]">Experience</h2>
                    {totalExpSummary && (
                      <span className="ml-[4px] text-[12px] text-[#6b7280] tabular-nums">
                        · {totalExpSummary}
                      </span>
                    )}
                  </div>

                  {candidate.experienceLevel === 'fresher' ? (
                    <p className="mt-[16px] text-[13.5px] text-[#1f2937]">
                      Fresher <span className="text-[#6b7280]">(No prior work experience)</span>
                    </p>
                  ) : candidate.experiences.length > 0 ? (
                    <div className="mt-[20px] space-y-[22px]">
                      {candidate.experiences.map((exp) => {
                        const durationText =
                          !exp.isCurrent && exp.startDate && exp.endDate
                            ? calculateDurationLabel(exp.startDate, exp.endDate)
                            : '';
                        return (
                          <div key={exp.id} className="flex items-start gap-[14px]">
                            <div
                              className="mt-[2px] flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[4px] bg-[#edf0f5] text-[10.5px] font-semibold text-[#4b5563] tracking-tight"
                              aria-hidden="true"
                            >
                              {getMonogram(exp.title)}
                            </div>

                            <div className="min-w-0 flex-1">
                              <h3 className="text-[14.5px] font-bold text-[#111827] leading-[1.35]">
                                {exp.title}
                              </h3>
                              <p className="mt-[4px] text-[13px] text-[#374151]">{exp.company}</p>
                              {exp.description && (
                                <p className="mt-[5px] text-[13px] leading-[1.6] text-[#1f2937] whitespace-pre-line">
                                  {exp.description}
                                </p>
                              )}
                              <p className="mt-[6px] text-[13px] text-[#374151] tabular-nums">
                                {formatDisplayDate(exp.startDate)} —{' '}
                                {exp.isCurrent ? (
                                  <span className="font-bold text-[#111827]">Present</span>
                                ) : (
                                  <>
                                    {formatDisplayDate(exp.endDate)}
                                    {durationText && (
                                      <span className="ml-[10px] text-[#374151]">
                                        {durationText}
                                      </span>
                                    )}
                                  </>
                                )}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-[16px] text-[13.5px] text-[#1f2937]">No Data Available</p>
                  )}
                </div>

                {/* Education Section */}
                <div className="py-[26px] border-b border-[#e5e7eb]">
                  <div className="flex items-center gap-[8px]">
                    <EducationSectionIcon className="h-[22px] w-[22px] text-[#0078b4] shrink-0" />
                    <h2 className="text-[16.5px] font-semibold text-[#1f2937]">Education</h2>
                  </div>

                  {candidate.educations.length > 0 ? (
                    <div className="mt-[20px] space-y-[20px]">
                      {candidate.educations.map((edu) => {
                        const eduDuration =
                          edu.startDate && edu.endDate
                            ? calculateDurationLabel(edu.startDate, edu.endDate)
                            : '';
                        return (
                          <div key={edu.id} className="flex items-start gap-[14px]">
                            <GraduationCap
                              className="mt-[2px] h-[19px] w-[19px] shrink-0 text-[#374151]"
                              aria-hidden="true"
                            />
                            <div className="min-w-0 flex-1 text-[13px] text-[#374151]">
                              <div className="flex flex-wrap items-center gap-[8px]">
                                <h3 className="text-[14.5px] font-bold text-[#111827] leading-[1.35]">
                                  {edu.level}
                                </h3>
                                {edu.isHighest && (
                                  <span className="rounded-[4px] border border-[#bae6fd] bg-[#eff8ff] px-[7px] py-[2px] text-[11px] font-semibold text-[#0078b4]">
                                    Highest Qualification
                                  </span>
                                )}
                              </div>
                              {edu.institution && <p className="mt-[4px]">{edu.institution}</p>}
                              {edu.fieldOfStudy && <p className="mt-[3px]">{edu.fieldOfStudy}</p>}
                              <p className="mt-[4px]">
                                Education Status:{' '}
                                <span className="font-bold text-[#111827]">{edu.status}</span>
                              </p>
                              {edu.yearOfPassing && (
                                <p className="mt-[3px] tabular-nums">
                                  {edu.status === 'Appearing' || edu.status === 'Pursuing'
                                    ? 'Expected Year of Passing:'
                                    : 'Year of Passing:'}{' '}
                                  <span className="font-bold text-[#111827]">
                                    {edu.yearOfPassing}
                                  </span>
                                </p>
                              )}
                              {edu.startDate && edu.endDate ? (
                                <p className="mt-[4px] tabular-nums">
                                  {formatDisplayDate(edu.startDate)} —{' '}
                                  {formatDisplayDate(edu.endDate)}
                                  {eduDuration && <span className="ml-[10px]">{eduDuration}</span>}
                                </p>
                              ) : (
                                edu.startDate && (
                                  <p className="mt-[4px] tabular-nums">
                                    Start Date:{' '}
                                    <span className="font-medium text-[#111827]">
                                      {formatDisplayDate(edu.startDate)}
                                    </span>
                                  </p>
                                )
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-[16px] text-[13.5px] text-[#1f2937]">No Data Available</p>
                  )}
                </div>

                {/* Key Skills Section */}
                <div className="py-[26px] border-b border-[#e5e7eb]">
                  <div className="flex items-center gap-[8px]">
                    <KeySkillsSectionIcon className="h-[22px] w-[22px] text-[#0078b4] shrink-0" />
                    <h2 className="text-[16.5px] font-semibold text-[#1f2937]">Key Skills</h2>
                  </div>

                  {candidate.keySkills.length > 0 ? (
                    <div className="mt-[14px] flex flex-wrap gap-[10px]">
                      {candidate.keySkills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-block rounded-[6px] border border-[#e5e7eb] bg-[#eff2f6] px-[12px] py-[8px] text-[12.5px] font-normal text-[#374151]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-[16px] text-[13.5px] text-[#1f2937]">No Data Available</p>
                  )}
                </div>

                {/* Job Preferences Section */}
                <div className="py-[26px] border-b border-[#e5e7eb]">
                  <div className="flex items-center gap-[8px]">
                    <ExperienceSectionIcon className="h-[22px] w-[22px] text-[#0078b4] shrink-0" />
                    <h2 className="text-[16.5px] font-semibold text-[#1f2937]">Job Preferences</h2>
                  </div>

                  <div className="mt-[16px] grid max-w-[660px] grid-cols-1 gap-[16px] sm:grid-cols-2">
                    <div>
                      <p className="text-[12px] text-[#4b5563]">Designation</p>
                      <p className="mt-[5px] text-[13.5px] font-medium text-[#1f2937]">
                        {candidate.designation || 'No Data Available'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[12px] text-[#4b5563]">Notice Period</p>
                      <p className="mt-[5px] text-[13.5px] font-medium text-[#1f2937] tabular-nums">
                        {formatNoticePeriod(candidate.noticePeriod)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-[18px]">
                    <div className="flex items-center gap-[8px] text-[13px] text-[#374151]">
                      <LocationPinIcon className="h-[16px] w-[16px] text-[#4b5563] shrink-0" />
                      <span>Preferred Location</span>
                    </div>
                    <div className="mt-[12px] flex flex-wrap gap-[10px]">
                      {candidate.preferredLocations.length > 0 ? (
                        candidate.preferredLocations.map((loc, index) => (
                          <span
                            key={`${loc}-${index}`}
                            className="inline-block rounded-[6px] border border-[#e5e7eb] bg-[#eff2f6] px-[12px] py-[8px] text-[12.5px] text-[#374151]"
                          >
                            {loc}
                          </span>
                        ))
                      ) : (
                        <span className="inline-block rounded-[6px] border border-[#e5e7eb] bg-[#eff2f6] px-[12px] py-[8px] text-[12.5px] text-[#374151]">
                          No Data Available
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-[18px]">
                    <h3 className="text-[15.5px] font-semibold text-[#1f2937]">Employment Type</h3>
                    <div className="mt-[10px] flex flex-wrap gap-[10px]">
                      {candidate.employmentTypes.length > 0 ? (
                        candidate.employmentTypes.map((type) => (
                          <span
                            key={type}
                            className="inline-block rounded-[6px] border border-[#e5e7eb] bg-[#eff2f6] px-[12px] py-[8px] text-[12.5px] text-[#374151]"
                          >
                            {type}
                          </span>
                        ))
                      ) : (
                        <span className="inline-block rounded-[6px] border border-[#e5e7eb] bg-[#eff2f6] px-[12px] py-[8px] text-[12.5px] text-[#374151]">
                          No Data Available
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* CTC Section */}
                <div className="py-[26px] border-b border-[#e5e7eb]">
                  <div className="flex items-center gap-[8px]">
                    <CoinsStackIcon className="h-[22px] w-[22px] text-[#0078b4] shrink-0" />
                    <h2 className="text-[16.5px] font-semibold text-[#1f2937]">CTC</h2>
                  </div>

                  <div className="mt-[16px] grid max-w-[660px] grid-cols-1 gap-[18px] sm:grid-cols-2">
                    <div>
                      <p className="text-[12px] text-[#4b5563]">Current</p>
                      <p className="mt-[6px] text-[13.5px] text-[#1f2937] tabular-nums">
                        {candidate.currentCtc
                          ? /^\d+(\.\d+)?$/.test(candidate.currentCtc.trim())
                            ? `${candidate.currentCtc.trim()} LPA`
                            : candidate.currentCtc
                          : 'No Data Available'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[12px] text-[#4b5563]">Expected</p>
                      <p className="mt-[6px] text-[13.5px] text-[#1f2937] tabular-nums">
                        {candidate.expectedCtc
                          ? /^\d+(\.\d+)?$/.test(candidate.expectedCtc.trim())
                            ? `${candidate.expectedCtc.trim()} LPA`
                            : candidate.expectedCtc
                          : 'No Data Available'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Projects Section */}
                <div className="py-[26px] border-b border-[#e5e7eb]">
                  <div className="flex items-center gap-[8px]">
                    <ExperienceSectionIcon className="h-[22px] w-[22px] text-[#0078b4] shrink-0" />
                    <h2 className="text-[16.5px] font-semibold text-[#1f2937]">Projects</h2>
                  </div>

                  {candidate.projects.length > 0 ? (
                    <div className="mt-[20px] space-y-[20px]">
                      {candidate.projects.map((proj) => (
                        <div key={proj.id}>
                          <h3 className="text-[14px] font-bold text-[#111827] leading-[1.4]">
                            {proj.title}
                          </h3>
                          {proj.description && (
                            <p className="mt-[6px] pl-[18px] text-[13px] leading-[1.65] text-[#1f2937] whitespace-pre-line">
                              {proj.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-[16px] text-[13.5px] text-[#1f2937]">No Data Available</p>
                  )}
                </div>

                {/* Achievements Section */}
                <div className="py-[26px] border-b border-[#e5e7eb]">
                  <div className="flex items-center gap-[8px]">
                    <ExperienceSectionIcon className="h-[22px] w-[22px] text-[#0078b4] shrink-0" />
                    <h2 className="text-[16.5px] font-semibold text-[#1f2937]">Achievements</h2>
                  </div>

                  {candidate.achievements.length > 0 ? (
                    <div className="mt-[18px] space-y-[14px]">
                      {candidate.achievements.map((ach) => (
                        <p
                          key={ach.id}
                          className="text-[13.5px] font-bold leading-[1.55] text-[#111827]"
                        >
                          {ach.text}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-[16px] text-[13.5px] text-[#1f2937]">No Data Available</p>
                  )}
                </div>

                {/* Certification Section */}
                <div className="pt-[26px]">
                  <div className="flex items-center gap-[8px]">
                    <CertificationSectionIcon className="h-[22px] w-[22px] text-[#0078b4] shrink-0" />
                    <h2 className="text-[16.5px] font-semibold text-[#1f2937]">Certification</h2>
                  </div>

                  {candidate.certifications.length > 0 ? (
                    <div className="mt-[18px] space-y-[14px]">
                      {candidate.certifications.map((cert) => (
                        <p
                          key={cert.id}
                          className="text-[13.5px] font-bold leading-[1.55] text-[#111827]"
                        >
                          {cert.text}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-[16px] text-[13.5px] text-[#1f2937]">No Data Available</p>
                  )}
                </div>
              </div>
            ) : activeTab === 'resume' ? (
              <div>
                <div className="flex items-center gap-[8px]">
                  <FileText
                    className="h-[20px] w-[20px] text-[#0078b4] shrink-0"
                    aria-hidden="true"
                  />
                  <h2 className="text-[16.5px] font-semibold text-[#1f2937]">Resume</h2>
                </div>

                {candidate.resume ? (
                  <div className="mt-[18px] flex items-center justify-between rounded-[8px] border border-[#e5e7eb] bg-[#f9fafb] px-[18px] py-[14px]">
                    <div className="flex items-center gap-[12px] min-w-0">
                      <FileText
                        className="h-[22px] w-[22px] text-[#0078b4] shrink-0"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-semibold text-[#111827]">
                          {candidate.resume.fileName}
                        </p>
                        <p className="text-[12px] text-[#6b7280] tabular-nums">
                          {candidate.resume.fileSize} · Uploaded {candidate.resume.uploadedAt}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="mt-[14px] text-[13.5px] text-[#1f2937]">No Data Available</p>
                )}
              </div>
            ) : (
              <AuditLogsPanel
                logs={auditLogs}
                currentEditor={currentEditor}
                onChangeEditor={setCurrentEditor}
              />
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
