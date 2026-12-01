export interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  description: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD (empty if isCurrent)
  isCurrent: boolean;
}

export interface EducationItem {
  id: string;
  level: string;       // e.g. Tenth, Graduation, Post Graduation
  institution: string; // optional
  fieldOfStudy: string; // optional
  status: string;      // e.g. Passed Out (Graduated), Pursuing
  yearOfPassing: string;
  startDate: string;   // optional YYYY-MM-DD
  endDate: string;     // optional YYYY-MM-DD
  isHighest?: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
}

export interface AchievementItem {
  id: string;
  text: string;
}

export interface CertificationItem {
  id: string;
  text: string;
}

export interface CandidateResume {
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  dataUrl?: string;
}

export const NOTICE_PERIOD_OPTIONS = [
  'Not Applicable',
  'Serving Notice',
  '15',
  '30',
  '45',
  '60',
  '90',
] as const;

export type NoticePeriodValue = (typeof NOTICE_PERIOD_OPTIONS)[number];

export function formatNoticePeriod(value: string): string {
  if (!value || value === 'Not Applicable') return 'Not Applicable';
  if (value === 'Serving Notice') return 'Serving Notice';
  return `${value} Days`;
}

export const DESIGNATION_OPTIONS: string[] = [
  '2D Animator',
  '3D Animator',
  'Accountant',
  'Backend Developer',
  'Business Analyst',
  'Business Analyst & Product Manager',
  'Business Analyst & Project Coordinator',
  'Customer Support Executive',
  'Data Analyst',
  'Delivery Executive',
  'DevOps Engineer',
  'Digital Marketing Executive',
  'Frontend Developer',
  'Full Stack Developer',
  'Graphic Designer',
  'HR Executive',
  'Mobile App Developer',
  'Operations Executive',
  'Product Designer',
  'Product Manager',
  'Project Coordinator',
  'QA Engineer',
  'Sales Executive',
  'Software Engineer',
  'UI/UX Designer',
];

export type ExperienceLevel = 'fresher' | 'experienced';

export interface CandidateData {
  name: string;
  city: string;
  email: string;
  emailVerified: boolean;
  phone: string;
  phoneVerified: boolean;
  lastActive: string;
  source: string;
  designation: string;
  noticePeriod: NoticePeriodValue;
  about: string;
  experienceLevel: ExperienceLevel;
  experiences: ExperienceItem[];
  educations: EducationItem[];
  keySkills: string[];
  preferredLocations: string[];
  employmentTypes: string[];
  currentCtc: string;
  expectedCtc: string;
  projects: ProjectItem[];
  achievements: AchievementItem[];
  certifications: CertificationItem[];
  resume: CandidateResume | null;
}

export const DEFAULT_CANDIDATE_DATA: CandidateData = {
  name: 'Aditya Test',
  city: 'Bangalore',
  email: 'amonuc1@gmail.com',
  emailVerified: true,
  phone: '7295963369',
  phoneVerified: true,
  lastActive: 'today',
  source: 'WHATSAPP',
  designation: '',
  noticePeriod: 'Not Applicable',
  about: '',
  experienceLevel: 'fresher',
  experiences: [],
  educations: [],
  keySkills: ['2 Wheeler Driving'],
  preferredLocations: ['Bangalore'],
  employmentTypes: [],
  currentCtc: '',
  expectedCtc: '',
  projects: [],
  achievements: [],
  certifications: [],
  resume: null,
};

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const [year, month, day] = parts;
  const monthName = MONTH_NAMES[month - 1];
  if (!monthName) return dateStr;
  return `${monthName} ${day}, ${year}`;
}

export function calculateDurationLabel(startDate: string, endDate: string): string {
  if (!startDate || !endDate) return '';
  const s = startDate.split('-').map(Number);
  const e = endDate.split('-').map(Number);
  if (s.length !== 3 || e.length !== 3 || s.some(Number.isNaN) || e.some(Number.isNaN)) {
    return '';
  }

  const [sYear, sMonth, sDay] = s;
  const [eYear, eMonth, eDay] = e;

  let totalMonths = (eYear - sYear) * 12 + (eMonth - sMonth);
  if (eDay < sDay) {
    totalMonths -= 1;
  }

  if (totalMonths < 0) return '';

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  return `( ${years} years, ${months} months )`;
}

export function getTotalExperienceSummary(experiences: ExperienceItem[]): string {
  if (experiences.length === 0) return '';
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate()
  ).padStart(2, '0')}`;

  let totalMonths = 0;
  for (const exp of experiences) {
    if (!exp.startDate) continue;
    const end = exp.isCurrent ? todayStr : exp.endDate;
    if (!end) continue;
    const s = exp.startDate.split('-').map(Number);
    const e = end.split('-').map(Number);
    if (s.length !== 3 || e.length !== 3 || s.some(Number.isNaN) || e.some(Number.isNaN)) {
      continue;
    }
    let m = (e[0] - s[0]) * 12 + (e[1] - s[1]);
    if (e[2] < s[2]) m -= 1;
    if (m > 0) totalMonths += m;
  }

  if (totalMonths <= 0) return '';
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
  if (months > 0) parts.push(`${months} mo${months > 1 ? 's' : ''}`);
  return parts.join(' ');
}

export function getMonogram(title: string, fallback = 'EX'): string {
  const words = title
    .trim()
    .split(/\s+/)
    .filter((w) => /[a-zA-Z0-9]/.test(w));
  if (words.length === 0) return fallback;
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/* ---------------- Audit Log Types & Diff Helper ---------------- */
export type AuditEditMode = 'Section Edit' | 'Full Edit' | 'Quick Action';

export interface AuditFieldChange {
  field: string;
  previousValue: string;
  newValue: string;
}

export interface AuditLogEntry {
  id: string;
  editedAt: string; // ISO timestamp
  editedBy: string;
  editMode: AuditEditMode;
  changes: AuditFieldChange[];
}

export const EDITOR_PRESETS = [
  'Aditya (aditya.firstmeridian@gmail.com)',
  'HR Recruiter',
  'Hiring Manager',
  'Candidate (Self)',
] as const;

export const DEFAULT_EDITOR_NAME = EDITOR_PRESETS[0];

function formatExperienceSummaryForAudit(
  experiences: ExperienceItem[],
  level: ExperienceLevel
): string {
  if (level === 'fresher' || experiences.length === 0) {
    return level === 'fresher' ? 'Fresher (No experience)' : 'None';
  }
  return experiences
    .map((exp, idx) => {
      const start = exp.startDate ? formatDisplayDate(exp.startDate) : 'N/A';
      const end = exp.isCurrent
        ? 'Present'
        : exp.endDate
          ? formatDisplayDate(exp.endDate)
          : 'N/A';
      const dur = !exp.isCurrent && exp.startDate && exp.endDate
        ? ` ${calculateDurationLabel(exp.startDate, exp.endDate)}`
        : '';
      const desc = exp.description ? ` — ${exp.description}` : '';
      return `${idx + 1}. ${exp.title} @ ${exp.company} (${start} — ${end}${dur})${desc}`;
    })
    .join('\n');
}

function formatEducationSummaryForAudit(educations: EducationItem[]): string {
  if (educations.length === 0) return 'None';
  return educations
    .map((edu, idx) => {
      const dateOrYear =
        edu.status === 'Appearing' || edu.status === 'Pursuing'
          ? [
              edu.startDate ? `Start: ${formatDisplayDate(edu.startDate)}` : '',
              edu.yearOfPassing ? `Expected: ${edu.yearOfPassing}` : '',
            ]
              .filter(Boolean)
              .join(', ')
          : edu.startDate && edu.endDate
            ? `${formatDisplayDate(edu.startDate)} — ${formatDisplayDate(edu.endDate)}`
            : edu.yearOfPassing;
      const details = [edu.institution, edu.fieldOfStudy, edu.status, dateOrYear]
        .filter(Boolean)
        .join(' · ');
      const highestTag = edu.isHighest ? ' [Highest Qualification]' : '';
      return `${idx + 1}. ${edu.level}${highestTag}${details ? ` (${details})` : ''}`;
    })
    .join('\n');
}

function formatResumeForAudit(resume: CandidateResume | null): string {
  if (!resume) return 'None';
  return `${resume.fileName} (${resume.fileSize})`;
}

function formatProjectsForAudit(projects: ProjectItem[]): string {
  if (projects.length === 0) return 'None';
  return projects
    .map((p, idx) => `${idx + 1}. ${p.title}${p.description ? ` — ${p.description}` : ''}`)
    .join('\n');
}

function formatTextListForAudit(items: { text: string }[]): string {
  if (items.length === 0) return 'None';
  return items.map((item, idx) => `${idx + 1}. ${item.text}`).join('\n');
}

export function computeCandidateChanges(
  prev: CandidateData,
  next: CandidateData
): AuditFieldChange[] {
  const changes: AuditFieldChange[] = [];

  const pushIfChanged = (field: string, oldVal: string, newVal: string) => {
    if (oldVal !== newVal) {
      changes.push({
        field,
        previousValue: oldVal,
        newValue: newVal,
      });
    }
  };

  pushIfChanged(
    'Designation',
    prev.designation || 'Not Specified',
    next.designation || 'Not Specified'
  );
  pushIfChanged(
    'Notice Period',
    formatNoticePeriod(prev.noticePeriod),
    formatNoticePeriod(next.noticePeriod)
  );
  pushIfChanged('About', prev.about || 'Empty', next.about || 'Empty');
  pushIfChanged(
    'Experience Level',
    prev.experienceLevel === 'fresher' ? 'Fresher' : 'Experienced',
    next.experienceLevel === 'fresher' ? 'Fresher' : 'Experienced'
  );

  if (
    JSON.stringify(prev.experiences) !== JSON.stringify(next.experiences) ||
    prev.experienceLevel !== next.experienceLevel
  ) {
    const oldExp = formatExperienceSummaryForAudit(prev.experiences, prev.experienceLevel);
    const newExp = formatExperienceSummaryForAudit(next.experiences, next.experienceLevel);
    if (oldExp !== newExp) {
      changes.push({
        field: 'Experience',
        previousValue: oldExp,
        newValue: newExp,
      });
    }
  }

  if (JSON.stringify(prev.educations) !== JSON.stringify(next.educations)) {
    const oldEdu = formatEducationSummaryForAudit(prev.educations);
    const newEdu = formatEducationSummaryForAudit(next.educations);
    if (oldEdu !== newEdu) {
      changes.push({
        field: 'Education',
        previousValue: oldEdu,
        newValue: newEdu,
      });
    }
  }

  pushIfChanged(
    'Key Skills',
    prev.keySkills.join(', ') || 'None',
    next.keySkills.join(', ') || 'None'
  );
  pushIfChanged(
    'Preferred Locations',
    prev.preferredLocations.join(', ') || 'None',
    next.preferredLocations.join(', ') || 'None'
  );
  pushIfChanged(
    'Employment Type',
    prev.employmentTypes.join(', ') || 'None',
    next.employmentTypes.join(', ') || 'None'
  );
  pushIfChanged(
    'Current CTC',
    prev.currentCtc || 'Not Specified',
    next.currentCtc || 'Not Specified'
  );
  pushIfChanged(
    'Expected CTC',
    prev.expectedCtc || 'Not Specified',
    next.expectedCtc || 'Not Specified'
  );
  if (JSON.stringify(prev.projects) !== JSON.stringify(next.projects)) {
    const oldProjects = formatProjectsForAudit(prev.projects);
    const newProjects = formatProjectsForAudit(next.projects);
    if (oldProjects !== newProjects) {
      changes.push({
        field: 'Projects',
        previousValue: oldProjects,
        newValue: newProjects,
      });
    }
  }

  if (JSON.stringify(prev.achievements) !== JSON.stringify(next.achievements)) {
    const oldAch = formatTextListForAudit(prev.achievements);
    const newAch = formatTextListForAudit(next.achievements);
    if (oldAch !== newAch) {
      changes.push({
        field: 'Achievements',
        previousValue: oldAch,
        newValue: newAch,
      });
    }
  }

  if (JSON.stringify(prev.certifications) !== JSON.stringify(next.certifications)) {
    const oldCert = formatTextListForAudit(prev.certifications);
    const newCert = formatTextListForAudit(next.certifications);
    if (oldCert !== newCert) {
      changes.push({
        field: 'Certification',
        previousValue: oldCert,
        newValue: newCert,
      });
    }
  }

  pushIfChanged(
    'Resume',
    formatResumeForAudit(prev.resume),
    formatResumeForAudit(next.resume)
  );

  return changes;
}

