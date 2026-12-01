import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronRight,
  FileText,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CandidateAvatar } from './CandidateAvatar';
import {
  AboutSectionIcon,
  CertificationSectionIcon,
  CoinsStackIcon,
  EducationSectionIcon,
  ExperienceSectionIcon,
  HomeOutlineIcon,
  KeySkillsSectionIcon,
  MailOutlineIcon,
  PhoneOutlineIcon,
  VerifiedCheckIcon,
} from './SectionIcons';
import { DesignationDropdown, NoticePeriodDropdown } from './SectionEditors';
import { EditorSelector } from './AuditLogsPanel';
import {
  AchievementItem,
  CandidateData,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  ExperienceLevel,
  NoticePeriodValue,
  ProjectItem,
  calculateDurationLabel,
  formatDisplayDate,
  generateId,
} from '../types/candidate';

interface FullProfileEditPageProps {
  candidate: CandidateData;
  currentEditor: string;
  onChangeEditor: (editor: string) => void;
  onSaveAll: (updated: CandidateData) => void;
  onCancel: () => void;
}

const inputBaseClass =
  'w-full rounded-[6px] border border-[#d1d5db] bg-white px-[12px] py-[8px] text-[13.5px] text-[#111827] placeholder:text-[#9ca3af] focus:border-[#0078b4] focus:outline-none focus:ring-2 focus:ring-[#0078b4]/15 transition-colors';

const inputErrorClass =
  'w-full rounded-[6px] border border-[#dc2626] bg-[#fff5f5] px-[12px] py-[8px] text-[13.5px] text-[#111827] placeholder:text-[#9ca3af] focus:border-[#dc2626] focus:outline-none focus:ring-2 focus:ring-[#dc2626]/20 transition-colors';

const labelBaseClass = 'block text-[12px] font-medium text-[#4b5563] mb-[5px]';

const EMPLOYMENT_OPTIONS = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'];

type SectionKey =
  | 'designation'
  | 'experience'
  | 'education'
  | 'skills'
  | 'preferences'
  | 'ctc'
  | 'projects'
  | 'achievements'
  | 'certifications';

const SECTION_ORDER: SectionKey[] = [
  'designation',
  'experience',
  'education',
  'skills',
  'preferences',
  'ctc',
  'projects',
  'achievements',
  'certifications',
];

const SECTION_LABELS: Record<SectionKey, string> = {
  designation: 'Designation & Notice Period',
  experience: 'Experience',
  education: 'Education',
  skills: 'Key Skills',
  preferences: 'Job Preferences',
  ctc: 'CTC',
  projects: 'Projects',
  achievements: 'Achievements',
  certifications: 'Certification',
};

const SectionHeader: React.FC<{
  icon: React.ReactNode;
  title: string;
  error?: string;
  rightSlot?: React.ReactNode;
}> = ({ icon, title, error, rightSlot }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-[14px] gap-y-[8px]">
    <div className="flex flex-wrap items-center gap-x-[12px] gap-y-[6px]">
      <div className="flex items-center gap-[8px]">
        {icon}
        <h2
          className={`text-[16.5px] font-semibold ${
            error ? 'text-[#b91c1c]' : 'text-[#1f2937]'
          }`}
        >
          {title}
        </h2>
      </div>
      {error && (
        <div
          role="alert"
          className="inline-flex items-center gap-[6px] rounded-[6px] border border-[#fecaca] bg-[#fef2f2] px-[10px] py-[4px] text-[12.5px] font-medium text-[#b91c1c]"
        >
          <AlertCircle className="h-[14px] w-[14px] shrink-0 text-[#dc2626]" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
    {rightSlot}
  </div>
);

const FieldErrorText: React.FC<{ message?: string }> = ({ message }) => {
  if (!message) return null;
  return (
    <p role="alert" className="mt-[4px] text-[11.5px] font-medium text-[#dc2626]">
      {message}
    </p>
  );
};

export const FullProfileEditPage: React.FC<FullProfileEditPageProps> = ({
  candidate,
  currentEditor,
  onChangeEditor,
  onSaveAll,
  onCancel,
}) => {
  // Editable state initialized from candidate
  const [designation, setDesignation] = useState(candidate.designation);
  const [noticePeriod, setNoticePeriod] = useState<NoticePeriodValue>(candidate.noticePeriod);
  const [about, setAbout] = useState(candidate.about);

  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(
    candidate.experiences.length > 0 ? 'experienced' : candidate.experienceLevel
  );
  const [experiences, setExperiences] = useState<ExperienceItem[]>(candidate.experiences);

  const [educations, setEducations] = useState<EducationItem[]>(() =>
    candidate.educations.map((e) => ({
      ...e,
      status: e.status === 'Appearing' ? 'Pursuing' : e.status || 'Passed Out (Graduated)',
    }))
  );

  const [keySkills, setKeySkills] = useState<string[]>(candidate.keySkills);
  const [skillDraft, setSkillDraft] = useState('');

  const [preferredLocations, setPreferredLocations] = useState<string[]>(
    candidate.preferredLocations
  );
  const [locationDraft, setLocationDraft] = useState('');
  const [employmentTypes, setEmploymentTypes] = useState<string[]>(candidate.employmentTypes);

  const [currentCtc, setCurrentCtc] = useState(() =>
    candidate.currentCtc.replace(/[^\d.]/g, '')
  );
  const [expectedCtc, setExpectedCtc] = useState(() =>
    candidate.expectedCtc.replace(/[^\d.]/g, '')
  );

  const [projects, setProjects] = useState<ProjectItem[]>(candidate.projects);
  const [achievements, setAchievements] = useState<AchievementItem[]>(candidate.achievements);
  const [certifications, setCertifications] = useState<CertificationItem[]>(
    candidate.certifications
  );
  const [resume, setResume] = useState(candidate.resume);

  const [hasAttemptedSave, setHasAttemptedSave] = useState(false);
  const [touchedFields, setTouchedFields] = useState<Set<string>>(() => new Set());
  const [inputWarnings, setInputWarnings] = useState<Record<string, string>>({});
  const sectionRefs = useRef<Partial<Record<SectionKey, HTMLDivElement | null>>>({});

  const markTouched = (fieldKey: string) => {
    setTouchedFields((prev) => {
      if (prev.has(fieldKey)) return prev;
      const next = new Set(prev);
      next.add(fieldKey);
      return next;
    });
  };

  const setInputWarning = (fieldKey: string, message: string) => {
    setInputWarnings((prev) =>
      prev[fieldKey] === message ? prev : { ...prev, [fieldKey]: message }
    );
  };

  const clearInputWarning = (fieldKey: string) => {
    setInputWarnings((prev) => {
      if (!(fieldKey in prev)) return prev;
      const next = { ...prev };
      delete next[fieldKey];
      return next;
    });
  };

  const handleWordOnlyChange = (
    fieldKey: string,
    raw: string,
    apply: (cleaned: string) => void
  ) => {
    const cleaned = raw.replace(/\d+/g, '');
    if (raw !== cleaned) {
      setInputWarning(fieldKey, 'Numbers cannot be added in this word field.');
    } else {
      clearInputWarning(fieldKey);
    }
    apply(cleaned);
  };

  const handleDigitsOnlyChange = (
    fieldKey: string,
    raw: string,
    maxLen: number,
    apply: (cleaned: string) => void
  ) => {
    const hasInvalid = /[^\d]/.test(raw);
    const cleaned = raw.replace(/\D+/g, '').slice(0, maxLen);
    if (hasInvalid) {
      setInputWarning(fieldKey, 'Only numbers are allowed (words cannot be added).');
    } else {
      clearInputWarning(fieldKey);
    }
    apply(cleaned);
  };

  const handleDecimalOnlyChange = (
    fieldKey: string,
    raw: string,
    apply: (cleaned: string) => void
  ) => {
    const hasNonNumeric = /[^\d.]/.test(raw);
    const stripped = raw.replace(/[^\d.]/g, '');
    const dotIndex = stripped.indexOf('.');
    const cleaned =
      dotIndex === -1
        ? stripped
        : stripped.slice(0, dotIndex + 1) + stripped.slice(dotIndex + 1).replace(/\./g, '');
    if (hasNonNumeric) {
      setInputWarning(fieldKey, 'Only numbers are allowed (words cannot be added).');
    } else {
      clearInputWarning(fieldKey);
    }
    apply(cleaned);
  };

  /* ---------- Experience handlers ---------- */
  const createBlankExperience = (): ExperienceItem => ({
    id: generateId(),
    title: '',
    company: '',
    description: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
  });

  const handleExperienceLevelChange = (next: ExperienceLevel) => {
    setExperienceLevel(next);
    if (next === 'experienced' && experiences.length === 0) {
      setExperiences([createBlankExperience()]);
    }
  };

  const updateExperience = (id: string, patch: Partial<ExperienceItem>) => {
    setExperiences((prev) =>
      prev.map((e) => {
        if (e.id === id) {
          return { ...e, ...patch };
        }
        if (patch.isCurrent === true && e.isCurrent) {
          return { ...e, isCurrent: false };
        }
        return e;
      })
    );
  };

  const findExperienceOverlaps = (
    list: ExperienceItem[]
  ): { overlappingIds: Set<string>; message: string | null } => {
    const overlappingIds = new Set<string>();
    let firstMessage: string | null = null;

    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      if (!a.startDate) continue;
      if (!a.isCurrent && (!a.endDate || a.endDate < a.startDate)) continue;
      const endA = a.isCurrent ? '9999-12-31' : a.endDate;

      for (let j = i + 1; j < list.length; j++) {
        const b = list[j];
        if (!b.startDate) continue;
        if (!b.isCurrent && (!b.endDate || b.endDate < b.startDate)) continue;
        const endB = b.isCurrent ? '9999-12-31' : b.endDate;

        const overlaps =
          (a.startDate < endB && b.startDate < endA) ||
          (a.startDate === b.startDate && endA === endB);

        if (overlaps) {
          overlappingIds.add(a.id);
          overlappingIds.add(b.id);
          if (!firstMessage) {
            const labelA = a.company.trim() || `Experience #${i + 1}`;
            const labelB = b.company.trim() || `Experience #${j + 1}`;
            firstMessage = `${labelA} and ${labelB} have overlapping work dates. A candidate cannot work at two places at the same time.`;
          }
        }
      }
    }

    return { overlappingIds, message: firstMessage };
  };

  const moveExperience = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= experiences.length) return;
    setExperiences((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  /* ---------- Education handlers ---------- */
  const createBlankEducation = (): EducationItem => ({
    id: generateId(),
    level: 'Graduation',
    institution: '',
    fieldOfStudy: '',
    status: 'Passed Out (Graduated)',
    yearOfPassing: '',
    startDate: '',
    endDate: '',
    isHighest: false,
  });

  const updateEducation = (id: string, patch: Partial<EducationItem>) => {
    setEducations((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  };

  const toggleHighestQualification = (id: string) => {
    setEducations((prev) =>
      prev.map((item) => ({
        ...item,
        isHighest: item.id === id ? !item.isHighest : false,
      }))
    );
  };

  /* ---------- Key Skills handlers ---------- */
  const addDraftSkills = () => {
    const incoming = skillDraft
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (incoming.length === 0) return;
    setKeySkills((prev) => {
      const existingLower = new Set(prev.map((p) => p.toLowerCase()));
      return [...prev, ...incoming.filter((s) => !existingLower.has(s.toLowerCase()))];
    });
    setSkillDraft('');
  };

  /* ---------- Preferred Location & Employment handlers ---------- */
  const addDraftLocations = () => {
    const incoming = locationDraft
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (incoming.length === 0) return;
    const existingLower = new Set(preferredLocations.map((p) => p.toLowerCase()));
    const additions = incoming.filter((s) => !existingLower.has(s.toLowerCase()));
    if (additions.length > 0) {
      setPreferredLocations([...preferredLocations, ...additions]);
    }
    setLocationDraft('');
  };

  const removeLocation = (locToRemove: string) => {
    const next = preferredLocations.filter((l) => l !== locToRemove);
    setPreferredLocations(next);
    if (next.length === 0) {
      markTouched('preferredLocations');
    }
  };

  const toggleEmploymentType = (option: string) => {
    setEmploymentTypes((prev) =>
      prev.includes(option) ? prev.filter((t) => t !== option) : [...prev, option]
    );
  };

  /* ---------- Resume handler ---------- */
  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const formattedSize = sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    setResume({
      fileName: file.name,
      fileSize: formattedSize,
      uploadedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    });
    e.target.value = '';
  };

  /* ---------- Validation Computation ---------- */
  const pendingSkills = skillDraft
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const pendingLocations = locationDraft
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const computeValidation = (showAll: boolean) => {
    const fieldErrors: Record<string, string> = {};
    const sectionErrors: Partial<Record<SectionKey, string>> = {};
    const cardErrors = new Set<string>();

    const isVisible = (fieldKey: string, alwaysShow = false) =>
      alwaysShow || showAll || touchedFields.has(fieldKey);

    // 1. Designation
    if (!designation.trim() && isVisible('designation')) {
      fieldErrors['designation'] = 'Please select a designation.';
      sectionErrors.designation = 'Designation is required.';
    }

    // 2. Experience (when experienced)
    const overlapCheck =
      experienceLevel === 'experienced'
        ? findExperienceOverlaps(experiences)
        : { overlappingIds: new Set<string>(), message: null };
    const currentCount = experiences.filter((e) => e.isCurrent).length;

    if (experienceLevel === 'experienced') {
      let hasMissingExpField = false;
      let firstExpIssue: string | null = null;

      if (experiences.length === 0) {
        if (isVisible('exp:list')) {
          sectionErrors.experience = 'Add at least one experience entry, or select Fresher.';
        }
      } else {
        for (const item of experiences) {
          let itemHasErr = false;
          if (!item.title.trim()) {
            const key = `exp:${item.id}:title`;
            if (isVisible(key)) {
              fieldErrors[key] = 'Job Title is required.';
              itemHasErr = true;
              hasMissingExpField = true;
            }
          } else if (/\d/.test(item.title)) {
            const key = `exp:${item.id}:title`;
            fieldErrors[key] = 'Numbers cannot be added in Job Title.';
            itemHasErr = true;
            hasMissingExpField = true;
          }
          if (!item.company.trim()) {
            const key = `exp:${item.id}:company`;
            if (isVisible(key)) {
              fieldErrors[key] = 'Company Name is required.';
              itemHasErr = true;
              hasMissingExpField = true;
            }
          } else if (/\d/.test(item.company)) {
            const key = `exp:${item.id}:company`;
            fieldErrors[key] = 'Numbers cannot be added in Company Name.';
            itemHasErr = true;
            hasMissingExpField = true;
          }
          if (!item.startDate) {
            const key = `exp:${item.id}:startDate`;
            if (isVisible(key)) {
              fieldErrors[key] = 'Start Date is required.';
              itemHasErr = true;
              hasMissingExpField = true;
            }
          }
          if (!item.isCurrent && !item.endDate) {
            const key = `exp:${item.id}:endDate`;
            if (isVisible(key)) {
              fieldErrors[key] = 'End Date is required or mark Present.';
              itemHasErr = true;
              hasMissingExpField = true;
            }
          } else if (!item.isCurrent && item.startDate && item.endDate && item.endDate < item.startDate) {
            const key = `exp:${item.id}:endDate`;
            if (isVisible(key, true)) {
              fieldErrors[key] = 'End Date cannot be earlier than Start Date.';
              itemHasErr = true;
              if (!firstExpIssue) firstExpIssue = 'End Date cannot be earlier than Start Date.';
            }
          }

          if (overlapCheck.overlappingIds.has(item.id)) {
            itemHasErr = true;
          }
          if (itemHasErr) {
            cardErrors.add(item.id);
          }
        }

        if (currentCount > 1) {
          sectionErrors.experience =
            'A candidate cannot work at two places at the same time. Only one company can be marked Present.';
        } else if (overlapCheck.message) {
          sectionErrors.experience = overlapCheck.message;
        } else if (hasMissingExpField) {
          sectionErrors.experience = 'Please fix the highlighted fields in Experience.';
        } else if (firstExpIssue) {
          sectionErrors.experience = firstExpIssue;
        } else if (currentCount === 0 && isVisible('exp:current')) {
          sectionErrors.experience =
            'Candidate must be currently working at one company (mark Present).';
        }
      }
    }

    // 3. Education
    let eduSectionIssue: string | null = null;
    for (const item of educations) {
      let itemHasErr = false;
      const isAppearing = item.status === 'Appearing' || item.status === 'Pursuing';

      if (!item.level.trim()) {
        const key = `edu:${item.id}:level`;
        if (isVisible(key)) {
          fieldErrors[key] = 'Level / Degree is required.';
          itemHasErr = true;
          eduSectionIssue = 'Please complete all required fields in Education.';
        }
      } else if (/\d/.test(item.level)) {
        const key = `edu:${item.id}:level`;
        fieldErrors[key] = 'Numbers cannot be added in Level / Degree.';
        itemHasErr = true;
        eduSectionIssue = 'Numbers cannot be added in Education text fields.';
      }
      if (item.institution.trim() && /\d/.test(item.institution)) {
        const key = `edu:${item.id}:institution`;
        fieldErrors[key] = 'Numbers cannot be added in Institution / University.';
        itemHasErr = true;
        if (!eduSectionIssue) eduSectionIssue = 'Numbers cannot be added in Education text fields.';
      }
      if (item.fieldOfStudy.trim() && /\d/.test(item.fieldOfStudy)) {
        const key = `edu:${item.id}:fieldOfStudy`;
        fieldErrors[key] = 'Numbers cannot be added in Course / Specialization.';
        itemHasErr = true;
        if (!eduSectionIssue) eduSectionIssue = 'Numbers cannot be added in Education text fields.';
      }

      if (!item.startDate) {
        const key = `edu:${item.id}:startDate`;
        if (isVisible(key)) {
          fieldErrors[key] = 'Start Date is required.';
          itemHasErr = true;
          if (!eduSectionIssue) eduSectionIssue = 'Please complete all required fields in Education.';
        }
      }

      if (isAppearing) {
        if (!item.yearOfPassing.trim()) {
          const key = `edu:${item.id}:yearOfPassing`;
          if (isVisible(key)) {
            fieldErrors[key] = 'Expected Year of Passing is required.';
            itemHasErr = true;
            if (!eduSectionIssue) eduSectionIssue = 'Please complete all required fields in Education.';
          }
        } else if (!/^\d{4}$/.test(item.yearOfPassing.trim())) {
          const key = `edu:${item.id}:yearOfPassing`;
          if (isVisible(key)) {
            fieldErrors[key] = 'Enter a valid 4-digit year (numbers only).';
            itemHasErr = true;
            if (!eduSectionIssue) eduSectionIssue = 'Expected Year of Passing must be a 4-digit number.';
          }
        }
      } else {
        if (!item.endDate) {
          const key = `edu:${item.id}:endDate`;
          if (isVisible(key)) {
            fieldErrors[key] = 'End Date is required.';
            itemHasErr = true;
            if (!eduSectionIssue) eduSectionIssue = 'Please complete all required fields in Education.';
          }
        } else if (item.startDate && item.endDate < item.startDate) {
          const key = `edu:${item.id}:endDate`;
          if (isVisible(key, true)) {
            fieldErrors[key] = 'End Date cannot be earlier than Start Date.';
            itemHasErr = true;
            if (!eduSectionIssue) eduSectionIssue = 'End Date cannot be earlier than Start Date.';
          }
        }
      }

      if (itemHasErr) cardErrors.add(item.id);
    }
    if (eduSectionIssue) {
      sectionErrors.education = eduSectionIssue;
    }

    // 4. Key Skills
    if (keySkills.length === 0 && pendingSkills.length === 0 && isVisible('keySkills')) {
      fieldErrors['keySkills'] = 'Add at least one key skill.';
      sectionErrors.skills = 'At least one key skill is required.';
    }

    // 5. Job Preferences (Preferred Locations)
    if (
      preferredLocations.length === 0 &&
      pendingLocations.length === 0 &&
      isVisible('preferredLocations')
    ) {
      fieldErrors['preferredLocations'] = 'Add at least one preferred location.';
      sectionErrors.preferences = 'At least one preferred location is required.';
    } else if (
      preferredLocations.some((l) => /\d/.test(l)) ||
      pendingLocations.some((l) => /\d/.test(l))
    ) {
      fieldErrors['preferredLocations'] = 'Numbers cannot be added in Preferred Locations.';
      sectionErrors.preferences = 'Preferred Locations cannot contain numbers.';
    }

    // 5b. CTC (Numbers only)
    if (currentCtc.trim() && !/^\d+(\.\d+)?$/.test(currentCtc.trim())) {
      fieldErrors['ctc:current'] = 'Only numbers are allowed for Current CTC.';
      sectionErrors.ctc = 'CTC fields must contain numbers only (no words).';
    }
    if (expectedCtc.trim() && !/^\d+(\.\d+)?$/.test(expectedCtc.trim())) {
      fieldErrors['ctc:expected'] = 'Only numbers are allowed for Expected CTC.';
      sectionErrors.ctc = 'CTC fields must contain numbers only (no words).';
    }

    // 6. Projects
    let hasProjErr = false;
    for (const item of projects) {
      let itemHasErr = false;
      if (!item.title.trim()) {
        const key = `proj:${item.id}:title`;
        if (isVisible(key)) {
          fieldErrors[key] = 'Project Title is required.';
          itemHasErr = true;
          hasProjErr = true;
        }
      } else if (/\d/.test(item.title)) {
        const key = `proj:${item.id}:title`;
        fieldErrors[key] = 'Numbers cannot be added in Project Title.';
        itemHasErr = true;
        hasProjErr = true;
      }
      if (!item.description.trim()) {
        const key = `proj:${item.id}:description`;
        if (isVisible(key)) {
          fieldErrors[key] = 'Project Description is required.';
          itemHasErr = true;
          hasProjErr = true;
        }
      }
      if (itemHasErr) cardErrors.add(item.id);
    }
    if (hasProjErr) {
      sectionErrors.projects =
        'Please complete Title (words only) and Description for each project or remove empty items.';
    }

    // 7. Achievements
    let hasAchErr = false;
    for (const item of achievements) {
      if (!item.text.trim()) {
        const key = `ach:${item.id}:text`;
        if (isVisible(key)) {
          fieldErrors[key] = 'Achievement description is required.';
          cardErrors.add(item.id);
          hasAchErr = true;
        }
      }
    }
    if (hasAchErr) {
      sectionErrors.achievements =
        'Please enter details for each achievement or remove empty items.';
    }

    // 8. Certification
    let hasCertErr = false;
    for (const item of certifications) {
      if (!item.text.trim()) {
        const key = `cert:${item.id}:text`;
        if (isVisible(key)) {
          fieldErrors[key] = 'Certification detail is required.';
          cardErrors.add(item.id);
          hasCertErr = true;
        }
      }
    }
    if (hasCertErr) {
      sectionErrors.certifications =
        'Please enter details for each certification or remove empty items.';
    }

    const errorSections = SECTION_ORDER.filter((key) => Boolean(sectionErrors[key]));
    return {
      fieldErrors,
      sectionErrors,
      cardErrors,
      overlapCheck,
      currentCount,
      errorSections,
    };
  };

  const validation = computeValidation(hasAttemptedSave);

  /* ---------- Save All ---------- */
  const handleSaveAll = () => {
    const fullCheck = computeValidation(true);
    if (fullCheck.errorSections.length > 0) {
      setHasAttemptedSave(true);
      const firstSection = fullCheck.errorSections[0];
      const targetEl = sectionRefs.current[firstSection];
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const cleanedExperiences: ExperienceItem[] =
      experienceLevel === 'experienced'
        ? experiences.map((i) => ({
            ...i,
            title: i.title.trim(),
            company: i.company.trim(),
            description: i.description.trim(),
            endDate: i.isCurrent ? '' : i.endDate,
          }))
        : [];

    const cleanedEducations: EducationItem[] = educations.map((i) => {
      const normalizedStatus =
        i.status === 'Pursuing' || i.status === 'Appearing'
          ? 'Pursuing'
          : 'Passed Out (Graduated)';
      return {
        ...i,
        level: i.level.trim(),
        institution: i.institution.trim(),
        fieldOfStudy: i.fieldOfStudy.trim(),
        status: normalizedStatus,
        startDate: i.startDate,
        endDate: normalizedStatus === 'Pursuing' ? '' : i.endDate,
        yearOfPassing: normalizedStatus === 'Pursuing' ? i.yearOfPassing.trim() : '',
        isHighest: Boolean(i.isHighest),
      };
    });

    // Merge pending drafts in skills / locations
    let finalSkills = keySkills;
    if (pendingSkills.length > 0) {
      const existingLower = new Set(keySkills.map((p) => p.toLowerCase()));
      finalSkills = [
        ...keySkills,
        ...pendingSkills.filter((s) => !existingLower.has(s.toLowerCase())),
      ];
    }

    let finalLocations = preferredLocations;
    if (pendingLocations.length > 0) {
      const existingLower = new Set(preferredLocations.map((p) => p.toLowerCase()));
      finalLocations = [
        ...preferredLocations,
        ...pendingLocations.filter((s) => !existingLower.has(s.toLowerCase())),
      ];
    }

    onSaveAll({
      ...candidate,
      designation: designation.trim(),
      noticePeriod,
      about: about.trim(),
      experienceLevel,
      experiences: cleanedExperiences,
      educations: cleanedEducations,
      keySkills: finalSkills,
      preferredLocations: finalLocations,
      employmentTypes,
      currentCtc: currentCtc.trim(),
      expectedCtc: expectedCtc.trim(),
      projects: projects.map((i) => ({
        ...i,
        title: i.title.trim(),
        description: i.description.trim(),
      })),
      achievements: achievements.map((i) => ({
        ...i,
        text: i.text.trim(),
      })),
      certifications: certifications.map((i) => ({
        ...i,
        text: i.text.trim(),
      })),
      resume,
    });
  };

  const sectionContainerClass = (key: SectionKey) =>
    validation.sectionErrors[key]
      ? 'my-[8px] -mx-[10px] sm:-mx-[16px] rounded-[8px] border border-[#fca5a5] border-l-4 border-l-[#dc2626] bg-[#fef2f2]/40 px-[10px] sm:px-[16px] py-[24px] transition-colors'
      : 'py-[28px] border-b border-[#e5e7eb] transition-colors';

  return (
    <div className="min-h-screen w-full bg-[#e9eaec] flex flex-col">
      {/* Top accent strip */}
      <div className="h-[10px] w-full bg-[#0078b4] shrink-0" />

      {/* Main viewport container */}
      <div className="flex-1 bg-[#f4f5f7] mr-0 sm:mr-[28px] px-4 sm:px-[26px] pt-[24px] pb-[48px]">
        <div className="w-full space-y-[20px]">
          {/* Sticky / Top Action & Read-only Identity Header Card */}
          <section
            aria-label="Full Profile Editor Header"
            className="w-full rounded-[8px] bg-white px-6 sm:px-[36px] py-[22px] shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-[12px]">
              <nav aria-label="Breadcrumb" className="flex items-center gap-[8px] text-[13.5px]">
                <button
                  type="button"
                  onClick={onCancel}
                  className="inline-flex items-center text-[#555555] hover:text-[#0078b4] transition-colors rounded cursor-pointer"
                  aria-label="Back to profile"
                >
                  <HomeOutlineIcon className="h-[19px] w-[19px]" />
                </button>
                <ChevronRight className="h-[15px] w-[15px] text-[#c4c8ce]" aria-hidden="true" />
                <button
                  type="button"
                  onClick={onCancel}
                  className="font-medium text-[#4b5563] hover:text-[#0078b4] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Requirement
                </button>
                <ChevronRight className="h-[15px] w-[15px] text-[#c4c8ce]" aria-hidden="true" />
                <span className="font-semibold text-[#0078b4] whitespace-nowrap">
                  Full Profile Edit
                </span>
              </nav>

              <div className="flex flex-wrap items-center justify-end gap-[10px]">
                <EditorSelector compact value={currentEditor} onChange={onChangeEditor} />
                <button
                  type="button"
                  onClick={onCancel}
                  className="inline-flex items-center gap-[6px] rounded-[6px] border border-[#d1d5db] bg-white px-[14px] py-[7px] text-[13px] font-medium text-[#374151] hover:bg-[#f9fafb] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="h-[14px] w-[14px]" aria-hidden="true" />
                  <span>Cancel</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveAll}
                  className="inline-flex items-center gap-[6px] rounded-[6px] bg-[#0078b4] px-[18px] py-[7px] text-[13px] font-semibold text-white hover:bg-[#006699] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Check className="h-[14px] w-[14px]" aria-hidden="true" />
                  <span>Save All Changes</span>
                </button>
              </div>
            </div>

            {/* Read-only Candidate Identity Summary */}
            <div className="mt-[20px] flex flex-col sm:flex-row sm:items-center gap-[18px] border-t border-[#e5e7eb] pt-[18px]">
              <CandidateAvatar name={candidate.name} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-[10px]">
                  <h1 className="text-[19px] font-bold text-[#111827]">{candidate.name}</h1>
                  <span className="text-[11.5px] text-[#6b7280]">
                    (Name, Email, Phone, and Source are read-only)
                  </span>
                </div>
                <div className="mt-[8px] flex flex-wrap items-center gap-x-[20px] gap-y-[6px] text-[13px] text-[#374151]">
                  {candidate.email && (
                    <span className="inline-flex items-center gap-[6px]">
                      <MailOutlineIcon className="h-[15px] w-[15px] text-[#4b5563]" />
                      <span>{candidate.email}</span>
                      {candidate.emailVerified && (
                        <VerifiedCheckIcon className="h-[14px] w-[14px] text-[#22c55e]" />
                      )}
                    </span>
                  )}
                  {candidate.phone && (
                    <span className="inline-flex items-center gap-[6px] tabular-nums">
                      <PhoneOutlineIcon className="h-[15px] w-[15px] text-[#4b5563]" />
                      <span>{candidate.phone}</span>
                      {candidate.phoneVerified && (
                        <VerifiedCheckIcon className="h-[14px] w-[14px] text-[#22c55e]" />
                      )}
                    </span>
                  )}
                  <span className="text-[12px] text-[#6b7280]">
                    Source: <strong className="text-[#111827]">{candidate.source}</strong>
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Validation Summary Alert */}
          {validation.errorSections.length > 0 && (
            <div
              className="rounded-[8px] border border-[#fecaca] bg-[#fef2f2] px-[18px] py-[12px] text-[13px] font-medium text-[#b91c1c] shadow-xs flex flex-wrap items-center justify-between gap-[10px]"
              role="alert"
            >
              <div className="flex items-center gap-[8px]">
                <AlertCircle className="h-[16px] w-[16px] shrink-0 text-[#dc2626]" aria-hidden="true" />
                <span>
                  Missing or invalid fields in:{' '}
                  <strong className="font-semibold">
                    {validation.errorSections.map((key) => SECTION_LABELS[key]).join(', ')}
                  </strong>
                  . Check the highlighted sections below.
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  sectionRefs.current[validation.errorSections[0]]?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center',
                  })
                }
                className="text-[12.5px] font-semibold text-[#b91c1c] underline hover:text-[#991b1b] cursor-pointer whitespace-nowrap"
              >
                Jump to first error
              </button>
            </div>
          )}

          {/* Single-Page Full Form Card */}
          <section
            aria-label="Full Profile Edit Form"
            className="w-full rounded-[8px] bg-white px-6 sm:pl-[64px] sm:pr-[56px] py-[36px] shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
          >
            {/* 1. Profile Highlights (Designation & Notice Period) */}
            <div
              ref={(el) => {
                sectionRefs.current.designation = el;
              }}
              className={sectionContainerClass('designation')}
            >
              <SectionHeader
                icon={<ExperienceSectionIcon className="h-[22px] w-[22px] text-[#0078b4] shrink-0" />}
                title="Designation & Notice Period"
                error={validation.sectionErrors.designation}
              />

              <div className="mt-[16px] grid max-w-[680px] grid-cols-1 gap-[16px] sm:grid-cols-2">
                <div>
                  <label className={labelBaseClass}>Designation *</label>
                  <DesignationDropdown
                    value={designation}
                    hasError={Boolean(validation.fieldErrors['designation'])}
                    onBlur={() => markTouched('designation')}
                    onChange={(val) => {
                      setDesignation(val);
                      if (!val.trim()) markTouched('designation');
                    }}
                  />
                  <FieldErrorText message={validation.fieldErrors['designation']} />
                </div>
                <div>
                  <label className={labelBaseClass}>Notice Period</label>
                  <NoticePeriodDropdown value={noticePeriod} onChange={setNoticePeriod} />
                </div>
              </div>
            </div>

            {/* 2. About */}
            <div className="py-[28px] border-b border-[#e5e7eb]">
              <div className="flex items-center gap-[8px]">
                <AboutSectionIcon className="h-[22px] w-[22px] text-[#0078b4] shrink-0" />
                <h2 className="text-[16.5px] font-semibold text-[#1f2937]">About</h2>
              </div>

              <div className="mt-[16px]">
                <label className={labelBaseClass}>Summary</label>
                <textarea
                  rows={3}
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  placeholder="Write a short candidate summary or bio..."
                  className={inputBaseClass}
                />
                <div className="mt-[12px] flex flex-wrap items-center gap-x-[24px] gap-y-[6px] text-[12px] text-[#6b7280]">
                  <span>
                    Source: <strong className="font-semibold text-[#111827]">{candidate.source}</strong>
                  </span>
                  <span>
                    City: <strong className="font-semibold text-[#111827]">{candidate.city}</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* 3. Experience */}
            <div
              ref={(el) => {
                sectionRefs.current.experience = el;
              }}
              className={sectionContainerClass('experience')}
            >
              <SectionHeader
                icon={<ExperienceSectionIcon className="h-[22px] w-[22px] text-[#0078b4] shrink-0" />}
                title="Experience"
                error={validation.sectionErrors.experience}
              />

              <div className="mt-[16px] space-y-[16px]">
                <div className="rounded-[8px] border border-[#e5e7eb] bg-[#f9fafb] p-[16px]">
                  <p className="text-[13px] font-semibold text-[#1f2937]">
                    Are you a Fresher or Experienced?
                  </p>
                  <div className="mt-[10px] grid max-w-[540px] grid-cols-1 gap-[10px] sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => handleExperienceLevelChange('fresher')}
                      className={`flex items-start gap-[10px] rounded-[7px] border px-[14px] py-[11px] text-left transition-colors cursor-pointer ${
                        experienceLevel === 'fresher'
                          ? 'border-[#0078b4] bg-[#eff8ff]'
                          : 'border-[#d1d5db] bg-white hover:border-[#9ca3af]'
                      }`}
                    >
                      <span
                        className={`mt-[2px] flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full border ${
                          experienceLevel === 'fresher'
                            ? 'border-[#0078b4] bg-[#0078b4]'
                            : 'border-[#9ca3af]'
                        }`}
                        aria-hidden="true"
                      >
                        {experienceLevel === 'fresher' && (
                          <span className="h-[6px] w-[6px] rounded-full bg-white" />
                        )}
                      </span>
                      <div>
                        <p
                          className={`text-[13.5px] font-semibold ${
                            experienceLevel === 'fresher' ? 'text-[#0078b4]' : 'text-[#111827]'
                          }`}
                        >
                          Fresher
                        </p>
                        <p className="text-[11.5px] text-[#6b7280]">No prior work experience</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleExperienceLevelChange('experienced')}
                      className={`flex items-start gap-[10px] rounded-[7px] border px-[14px] py-[11px] text-left transition-colors cursor-pointer ${
                        experienceLevel === 'experienced'
                          ? 'border-[#0078b4] bg-[#eff8ff]'
                          : 'border-[#d1d5db] bg-white hover:border-[#9ca3af]'
                      }`}
                    >
                      <span
                        className={`mt-[2px] flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full border ${
                          experienceLevel === 'experienced'
                            ? 'border-[#0078b4] bg-[#0078b4]'
                            : 'border-[#9ca3af]'
                        }`}
                        aria-hidden="true"
                      >
                        {experienceLevel === 'experienced' && (
                          <span className="h-[6px] w-[6px] rounded-full bg-white" />
                        )}
                      </span>
                      <div>
                        <p
                          className={`text-[13.5px] font-semibold ${
                            experienceLevel === 'experienced'
                              ? 'text-[#0078b4]'
                              : 'text-[#111827]'
                          }`}
                        >
                          Experienced
                        </p>
                        <p className="text-[11.5px] text-[#6b7280]">
                          Add work experience durations
                        </p>
                      </div>
                    </button>
                  </div>
                </div>

                {experienceLevel === 'fresher' ? (
                  <p className="text-[13px] text-[#4b5563]">
                    Candidate is marked as{' '}
                    <strong className="font-semibold text-[#111827]">Fresher</strong> — no work
                    experience entries are required.
                  </p>
                ) : (
                  (() => {
                    const { currentCount, overlapCheck, cardErrors, fieldErrors } = validation;
                    const { overlappingIds } = overlapCheck;

                    return (
                      <div className="space-y-[16px]">
                        {experiences.length > 0 && currentCount === 0 && !validation.sectionErrors.experience && (
                          <div className="rounded-[6px] border border-[#bae6fd] bg-[#f0f9ff] px-[14px] py-[10px] text-[12.5px] text-[#0369a1]">
                            Candidate must be currently working at one company — mark one role as{' '}
                            <strong className="font-semibold">Currently working here (Present)</strong>
                            . A candidate cannot work at two places at the same time.
                          </div>
                        )}

                        {experiences.map((item, idx) => {
                          const liveDuration =
                            item.startDate && !item.isCurrent && item.endDate
                              ? calculateDurationLabel(item.startDate, item.endDate)
                              : '';
                          const anotherIsCurrent = experiences.some(
                            (e) => e.id !== item.id && e.isCurrent
                          );
                          const hasCardError =
                            cardErrors.has(item.id) || overlappingIds.has(item.id);
                          const titleErr =
                            fieldErrors[`exp:${item.id}:title`] ||
                            inputWarnings[`exp:${item.id}:title`];
                          const companyErr =
                            fieldErrors[`exp:${item.id}:company`] ||
                            inputWarnings[`exp:${item.id}:company`];
                          const startErr = fieldErrors[`exp:${item.id}:startDate`];
                          const endErr = fieldErrors[`exp:${item.id}:endDate`];

                          return (
                            <div
                              key={item.id}
                              className={`rounded-[8px] border p-[18px] transition-colors ${
                                hasCardError
                                  ? 'border-[#fca5a5] bg-[#fef2f2]/45'
                                  : item.isCurrent
                                    ? 'border-[#7dd3fc] bg-[#f8fbff]'
                                    : 'border-[#e5e7eb] bg-[#f9fafb]'
                              }`}
                            >
                              <div className="mb-[14px] flex items-center justify-between">
                                <div className="flex items-center gap-[8px]">
                                  <span className="text-[12.5px] font-semibold text-[#374151]">
                                    Experience {idx + 1}
                                  </span>
                                  {item.isCurrent && (
                                    <span className="rounded-[4px] border border-[#bae6fd] bg-[#eff8ff] px-[7px] py-[1px] text-[11px] font-semibold text-[#0078b4]">
                                      Current Company
                                    </span>
                                  )}
                                  {overlappingIds.has(item.id) && (
                                    <span className="text-[11.5px] font-semibold text-[#dc2626]">
                                      Overlapping dates
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-[6px]">
                                  <button
                                    type="button"
                                    onClick={() => moveExperience(idx, -1)}
                                    disabled={idx === 0}
                                    aria-label={`Move experience ${idx + 1} up`}
                                    className="rounded p-[5px] text-[#6b7280] hover:bg-white hover:text-[#111827] disabled:opacity-35 cursor-pointer"
                                  >
                                    <ArrowUp className="h-[15px] w-[15px]" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => moveExperience(idx, 1)}
                                    disabled={idx === experiences.length - 1}
                                    aria-label={`Move experience ${idx + 1} down`}
                                    className="rounded p-[5px] text-[#6b7280] hover:bg-white hover:text-[#111827] disabled:opacity-35 cursor-pointer"
                                  >
                                    <ArrowDown className="h-[15px] w-[15px]" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const remaining = experiences.filter((e) => e.id !== item.id);
                                      setExperiences(remaining);
                                      if (remaining.length === 0) markTouched('exp:list');
                                    }}
                                    aria-label={`Remove experience ${idx + 1}`}
                                    className="rounded p-[5px] text-[#6b7280] hover:bg-[#fef2f2] hover:text-[#dc2626] cursor-pointer"
                                  >
                                    <Trash2 className="h-[15px] w-[15px]" />
                                  </button>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
                                <div>
                                  <label className={labelBaseClass}>Job Title / Role *</label>
                                  <input
                                    type="text"
                                    value={item.title}
                                    onBlur={() => {
                                      markTouched(`exp:${item.id}:title`);
                                      clearInputWarning(`exp:${item.id}:title`);
                                    }}
                                    onChange={(e) =>
                                      handleWordOnlyChange(
                                        `exp:${item.id}:title`,
                                        e.target.value,
                                        (cleaned) => updateExperience(item.id, { title: cleaned })
                                      )
                                    }
                                    placeholder="e.g. Business Analyst & Project Coordinator"
                                    className={titleErr ? inputErrorClass : inputBaseClass}
                                  />
                                  <FieldErrorText message={titleErr} />
                                </div>
                                <div>
                                  <label className={labelBaseClass}>Company Name *</label>
                                  <input
                                    type="text"
                                    value={item.company}
                                    onBlur={() => {
                                      markTouched(`exp:${item.id}:company`);
                                      clearInputWarning(`exp:${item.id}:company`);
                                    }}
                                    onChange={(e) =>
                                      handleWordOnlyChange(
                                        `exp:${item.id}:company`,
                                        e.target.value,
                                        (cleaned) => updateExperience(item.id, { company: cleaned })
                                      )
                                    }
                                    placeholder="e.g. Netmaxims Technologies"
                                    className={companyErr ? inputErrorClass : inputBaseClass}
                                  />
                                  <FieldErrorText message={companyErr} />
                                </div>
                              </div>

                              <div className="mt-[14px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-3 items-start">
                                <div>
                                  <label className={labelBaseClass}>Start Date *</label>
                                  <input
                                    type="date"
                                    value={item.startDate}
                                    onBlur={() => markTouched(`exp:${item.id}:startDate`)}
                                    onChange={(e) =>
                                      updateExperience(item.id, { startDate: e.target.value })
                                    }
                                    className={
                                      startErr || overlappingIds.has(item.id)
                                        ? inputErrorClass
                                        : inputBaseClass
                                    }
                                  />
                                  <FieldErrorText message={startErr} />
                                </div>
                                <div>
                                  <label className={labelBaseClass}>
                                    End Date {!item.isCurrent ? '*' : ''}
                                  </label>
                                  <input
                                    type="date"
                                    value={item.isCurrent ? '' : item.endDate}
                                    disabled={item.isCurrent}
                                    min={item.startDate || undefined}
                                    onBlur={() => markTouched(`exp:${item.id}:endDate`)}
                                    onChange={(e) =>
                                      updateExperience(item.id, { endDate: e.target.value })
                                    }
                                    className={`${
                                      endErr || overlappingIds.has(item.id)
                                        ? inputErrorClass
                                        : inputBaseClass
                                    } disabled:bg-[#f3f4f6] disabled:text-[#9ca3af] disabled:cursor-not-allowed`}
                                  />
                                  <FieldErrorText message={endErr} />
                                </div>
                                <div className="sm:pt-[26px]">
                                  <label
                                    className={`inline-flex items-center gap-[8px] text-[13px] select-none ${
                                      anotherIsCurrent && !item.isCurrent
                                        ? 'text-[#9ca3af] cursor-not-allowed'
                                        : currentCount === 0 && validation.sectionErrors.experience
                                          ? 'text-[#b91c1c] font-medium cursor-pointer'
                                          : 'text-[#374151] cursor-pointer'
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={item.isCurrent}
                                      disabled={anotherIsCurrent && !item.isCurrent}
                                      onChange={(e) =>
                                        updateExperience(item.id, {
                                          isCurrent: e.target.checked,
                                          endDate: e.target.checked ? '' : item.endDate,
                                        })
                                      }
                                      className="h-[15px] w-[15px] rounded border-[#d1d5db] text-[#0078b4] focus:ring-[#0078b4] disabled:cursor-not-allowed"
                                    />
                                    Currently working here (Present)
                                  </label>
                                  {anotherIsCurrent && !item.isCurrent && (
                                    <p className="mt-[4px] text-[11px] text-[#6b7280]">
                                      Another role is already marked Present
                                    </p>
                                  )}
                                </div>
                              </div>

                          {item.startDate && (item.isCurrent || item.endDate) && (
                            <p className="mt-[10px] text-[12.5px] text-[#4b5563]">
                              Duration preview:{' '}
                              <span className="font-medium text-[#111827]">
                                {formatDisplayDate(item.startDate)} —{' '}
                                {item.isCurrent ? (
                                  <strong className="font-bold">Present</strong>
                                ) : (
                                  <>
                                    {formatDisplayDate(item.endDate)}
                                    {liveDuration ? `   ${liveDuration}` : ''}
                                  </>
                                )}
                              </span>
                            </p>
                          )}

                          <div className="mt-[14px]">
                            <label className={labelBaseClass}>
                              Description / Key Responsibilities
                            </label>
                            <textarea
                              rows={3}
                              value={item.description}
                              onChange={(e) =>
                                updateExperience(item.id, { description: e.target.value })
                              }
                              placeholder="Describe key responsibilities, deliverables, and impact..."
                              className={inputBaseClass}
                            />
                          </div>
                        </div>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => setExperiences((prev) => [...prev, createBlankExperience()])}
                      className="inline-flex items-center gap-[6px] rounded-[6px] border border-[#0078b4] bg-white px-[14px] py-[7px] text-[13px] font-medium text-[#0078b4] hover:bg-[#eff8ff] transition-colors cursor-pointer"
                    >
                      <Plus className="h-[15px] w-[15px]" />
                      Add Experience Duration
                    </button>
                  </div>
                    );
                  })()
                )}
              </div>
            </div>

            {/* 4. Education */}
            <div
              ref={(el) => {
                sectionRefs.current.education = el;
              }}
              className={sectionContainerClass('education')}
            >
              <SectionHeader
                icon={<EducationSectionIcon className="h-[22px] w-[22px] text-[#0078b4] shrink-0" />}
                title="Education"
                error={validation.sectionErrors.education}
              />

              <div className="mt-[16px] space-y-[16px]">
                {educations.map((item, idx) => {
                  const levelErr =
                    validation.fieldErrors[`edu:${item.id}:level`] ||
                    inputWarnings[`edu:${item.id}:level`];
                  const instErr =
                    validation.fieldErrors[`edu:${item.id}:institution`] ||
                    inputWarnings[`edu:${item.id}:institution`];
                  const courseErr =
                    validation.fieldErrors[`edu:${item.id}:fieldOfStudy`] ||
                    inputWarnings[`edu:${item.id}:fieldOfStudy`];
                  const yearErr =
                    validation.fieldErrors[`edu:${item.id}:yearOfPassing`] ||
                    inputWarnings[`edu:${item.id}:yearOfPassing`];
                  const startErr = validation.fieldErrors[`edu:${item.id}:startDate`];
                  const endErr = validation.fieldErrors[`edu:${item.id}:endDate`];
                  const isPursuing = item.status === 'Pursuing' || item.status === 'Appearing';
                  const hasEduCardErr = validation.cardErrors.has(item.id);
                  return (
                  <div
                    key={item.id}
                    className={`rounded-[8px] border p-[18px] transition-colors ${
                      hasEduCardErr
                        ? 'border-[#fca5a5] bg-[#fef2f2]/45'
                        : item.isHighest
                          ? 'border-[#7dd3fc] bg-[#f8fbff]'
                          : 'border-[#e5e7eb] bg-[#f9fafb]'
                    }`}
                  >
                    <div className="mb-[14px] flex flex-wrap items-center justify-between gap-[10px]">
                      <span className="text-[12.5px] font-semibold text-[#374151]">
                        Education {idx + 1}
                      </span>

                      <div className="flex items-center gap-[8px]">
                        <button
                          type="button"
                          onClick={() => toggleHighestQualification(item.id)}
                          className={`inline-flex items-center gap-[5px] rounded-[5px] border px-[10px] py-[4px] text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            item.isHighest
                              ? 'border-[#0078b4] bg-[#eff8ff] text-[#0078b4]'
                              : 'border-[#d1d5db] bg-white text-[#4b5563] hover:border-[#0078b4] hover:text-[#0078b4]'
                          }`}
                        >
                          {item.isHighest ? (
                            <>
                              <Check className="h-[13px] w-[13px]" aria-hidden="true" />
                              <span>Highest Qualification</span>
                            </>
                          ) : (
                            <>
                              <Star className="h-[12px] w-[12px]" aria-hidden="true" />
                              <span>Make Highest Qualification</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEducations((prev) => prev.filter((e) => e.id !== item.id))
                          }
                          aria-label={`Remove education ${idx + 1}`}
                          className="rounded p-[5px] text-[#6b7280] hover:bg-[#fef2f2] hover:text-[#dc2626] cursor-pointer"
                        >
                          <Trash2 className="h-[15px] w-[15px]" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-3">
                      <div>
                        <label className={labelBaseClass}>Level / Degree *</label>
                        <input
                          type="text"
                          value={item.level}
                          onBlur={() => {
                            markTouched(`edu:${item.id}:level`);
                            clearInputWarning(`edu:${item.id}:level`);
                          }}
                          onChange={(e) =>
                            handleWordOnlyChange(
                              `edu:${item.id}:level`,
                              e.target.value,
                              (cleaned) => updateEducation(item.id, { level: cleaned })
                            )
                          }
                          placeholder="e.g. Post Graduation, Graduation, Tenth"
                          className={levelErr ? inputErrorClass : inputBaseClass}
                        />
                        <FieldErrorText message={levelErr} />
                      </div>
                      <div>
                        <label className={labelBaseClass}>Institution / University</label>
                        <input
                          type="text"
                          value={item.institution}
                          onBlur={() => clearInputWarning(`edu:${item.id}:institution`)}
                          onChange={(e) =>
                            handleWordOnlyChange(
                              `edu:${item.id}:institution`,
                              e.target.value,
                              (cleaned) => updateEducation(item.id, { institution: cleaned })
                            )
                          }
                          placeholder="e.g. Lovely Professional University (LPU)"
                          className={instErr ? inputErrorClass : inputBaseClass}
                        />
                        <FieldErrorText message={instErr} />
                      </div>
                      <div>
                        <label className={labelBaseClass}>Course / Specialization</label>
                        <input
                          type="text"
                          value={item.fieldOfStudy}
                          onBlur={() => clearInputWarning(`edu:${item.id}:fieldOfStudy`)}
                          onChange={(e) =>
                            handleWordOnlyChange(
                              `edu:${item.id}:fieldOfStudy`,
                              e.target.value,
                              (cleaned) => updateEducation(item.id, { fieldOfStudy: cleaned })
                            )
                          }
                          placeholder="e.g. Computer Applications"
                          className={courseErr ? inputErrorClass : inputBaseClass}
                        />
                        <FieldErrorText message={courseErr} />
                      </div>
                    </div>

                    <div className="mt-[14px] grid grid-cols-1 gap-[14px] sm:grid-cols-3">
                      <div>
                        <label className={labelBaseClass}>Education Status</label>
                        <select
                          value={isPursuing ? 'Pursuing' : 'Passed Out (Graduated)'}
                          onChange={(e) => {
                            const nextStatus = e.target.value;
                            updateEducation(item.id, {
                              status: nextStatus,
                              endDate: nextStatus === 'Pursuing' ? '' : item.endDate,
                              yearOfPassing:
                                nextStatus === 'Pursuing' ? item.yearOfPassing : '',
                            });
                          }}
                          className={inputBaseClass}
                        >
                          <option value="Passed Out (Graduated)">Passed Out (Graduated)</option>
                          <option value="Pursuing">Pursuing</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelBaseClass}>Start Date *</label>
                        <input
                          type="date"
                          value={item.startDate}
                          onBlur={() => markTouched(`edu:${item.id}:startDate`)}
                          onChange={(e) =>
                            updateEducation(item.id, { startDate: e.target.value })
                          }
                          className={startErr ? inputErrorClass : inputBaseClass}
                        />
                        <FieldErrorText message={startErr} />
                      </div>
                      {isPursuing ? (
                        <div>
                          <label className={labelBaseClass}>Expected Year of Passing *</label>
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={4}
                            value={item.yearOfPassing}
                            onBlur={() => {
                              markTouched(`edu:${item.id}:yearOfPassing`);
                              clearInputWarning(`edu:${item.id}:yearOfPassing`);
                            }}
                            onChange={(e) =>
                              handleDigitsOnlyChange(
                                `edu:${item.id}:yearOfPassing`,
                                e.target.value,
                                4,
                                (cleaned) => updateEducation(item.id, { yearOfPassing: cleaned })
                              )
                            }
                            placeholder="e.g. 2027"
                            className={yearErr ? inputErrorClass : inputBaseClass}
                          />
                          <FieldErrorText message={yearErr} />
                        </div>
                      ) : (
                        <div>
                          <label className={labelBaseClass}>End Date *</label>
                          <input
                            type="date"
                            value={item.endDate}
                            min={item.startDate || undefined}
                            onBlur={() => markTouched(`edu:${item.id}:endDate`)}
                            onChange={(e) => updateEducation(item.id, { endDate: e.target.value })}
                            className={endErr ? inputErrorClass : inputBaseClass}
                          />
                          <FieldErrorText message={endErr} />
                        </div>
                      )}
                    </div>
                  </div>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setEducations((prev) => [...prev, createBlankEducation()])}
                  className="inline-flex items-center gap-[6px] rounded-[6px] border border-[#0078b4] bg-white px-[14px] py-[7px] text-[13px] font-medium text-[#0078b4] hover:bg-[#eff8ff] transition-colors cursor-pointer"
                >
                  <Plus className="h-[15px] w-[15px]" />
                  Add Education
                </button>
              </div>
            </div>

            {/* 5. Key Skills */}
            <div
              ref={(el) => {
                sectionRefs.current.skills = el;
              }}
              className={sectionContainerClass('skills')}
            >
              <SectionHeader
                icon={<KeySkillsSectionIcon className="h-[22px] w-[22px] text-[#0078b4] shrink-0" />}
                title="Key Skills"
                error={validation.sectionErrors.skills}
              />

              <div className="mt-[16px]">
                <label className={labelBaseClass}>
                  Add Skills * (press Enter or separate with commas)
                </label>
                <div className="flex max-w-[680px] gap-[8px]">
                  <input
                    type="text"
                    value={skillDraft}
                    onBlur={() => {
                      if (keySkills.length === 0 && !skillDraft.trim()) {
                        markTouched('keySkills');
                      }
                    }}
                    onChange={(e) => setSkillDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addDraftSkills();
                      }
                    }}
                    placeholder="e.g. API Documentation, Scrum, JIRA"
                    className={validation.fieldErrors['keySkills'] ? inputErrorClass : inputBaseClass}
                  />
                  <button
                    type="button"
                    onClick={addDraftSkills}
                    className="rounded-[6px] border border-[#0078b4] bg-white px-[14px] py-[7px] text-[13px] font-medium text-[#0078b4] hover:bg-[#eff8ff] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Add
                  </button>
                </div>
                <FieldErrorText message={validation.fieldErrors['keySkills']} />

                {keySkills.length > 0 && (
                  <div className="mt-[14px] flex flex-wrap gap-[8px]">
                    {keySkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-[6px] rounded-[6px] border border-[#d1d5db] bg-[#f9fafb] px-[11px] py-[6px] text-[12.5px] text-[#374151]"
                      >
                        <span>{skill}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const next = keySkills.filter((s) => s !== skill);
                            setKeySkills(next);
                            if (next.length === 0) markTouched('keySkills');
                          }}
                          aria-label={`Remove ${skill}`}
                          className="text-[#9ca3af] hover:text-[#dc2626] transition-colors cursor-pointer"
                        >
                          <X className="h-[13px] w-[13px]" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 6. Job Preferences */}
            <div
              ref={(el) => {
                sectionRefs.current.preferences = el;
              }}
              className={sectionContainerClass('preferences')}
            >
              <SectionHeader
                icon={<ExperienceSectionIcon className="h-[22px] w-[22px] text-[#0078b4] shrink-0" />}
                title="Job Preferences"
                error={validation.sectionErrors.preferences}
              />

              <div className="mt-[16px]">
                <label className={labelBaseClass}>
                  Preferred Locations * (press Enter or separate with commas)
                </label>
                <div className="flex max-w-[680px] gap-[8px]">
                  <input
                    type="text"
                    value={locationDraft}
                    onBlur={() => {
                      clearInputWarning('preferredLocations');
                      if (preferredLocations.length === 0 && !locationDraft.trim()) {
                        markTouched('preferredLocations');
                      }
                    }}
                    onChange={(e) =>
                      handleWordOnlyChange('preferredLocations', e.target.value, (cleaned) =>
                        setLocationDraft(cleaned)
                      )
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addDraftLocations();
                      }
                    }}
                    placeholder="e.g. Bangalore, Delhi, Pune"
                    className={
                      validation.fieldErrors['preferredLocations'] ||
                      inputWarnings['preferredLocations']
                        ? inputErrorClass
                        : inputBaseClass
                    }
                  />
                  <button
                    type="button"
                    onClick={addDraftLocations}
                    className="rounded-[6px] border border-[#0078b4] bg-white px-[14px] py-[7px] text-[13px] font-medium text-[#0078b4] hover:bg-[#eff8ff] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Add
                  </button>
                </div>
                <FieldErrorText
                  message={
                    validation.fieldErrors['preferredLocations'] ||
                    inputWarnings['preferredLocations']
                  }
                />

                {preferredLocations.length > 0 && (
                  <div className="mt-[12px] flex flex-wrap gap-[8px]">
                    {preferredLocations.map((loc) => (
                      <span
                        key={loc}
                        className="inline-flex items-center gap-[6px] rounded-[6px] border border-[#d1d5db] bg-[#f9fafb] px-[11px] py-[6px] text-[12.5px] text-[#374151]"
                      >
                        <span>{loc}</span>
                        <button
                          type="button"
                          onClick={() => removeLocation(loc)}
                          aria-label={`Remove ${loc}`}
                          className="text-[#9ca3af] hover:text-[#dc2626] transition-colors cursor-pointer"
                        >
                          <X className="h-[13px] w-[13px]" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-[18px]">
                  <label className={labelBaseClass}>Employment Type</label>
                  <div className="flex flex-wrap gap-[8px]">
                    {EMPLOYMENT_OPTIONS.map((option) => {
                      const active = employmentTypes.includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => toggleEmploymentType(option)}
                          className={`rounded-[6px] border px-[12px] py-[6px] text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'border-[#0078b4] bg-[#eff8ff] text-[#0078b4]'
                              : 'border-[#d1d5db] bg-white text-[#4b5563] hover:border-[#9ca3af]'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* 7. CTC */}
            <div
              ref={(el) => {
                sectionRefs.current.ctc = el;
              }}
              className={sectionContainerClass('ctc')}
            >
              <SectionHeader
                icon={<CoinsStackIcon className="h-[22px] w-[22px] text-[#0078b4] shrink-0" />}
                title="CTC"
                error={validation.sectionErrors.ctc}
              />

              <div className="mt-[16px] grid max-w-[680px] grid-cols-1 gap-[16px] sm:grid-cols-2">
                <div>
                  <label className={labelBaseClass}>Current CTC (LPA)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={currentCtc}
                    onBlur={() => clearInputWarning('ctc:current')}
                    onChange={(e) =>
                      handleDecimalOnlyChange('ctc:current', e.target.value, (cleaned) =>
                        setCurrentCtc(cleaned)
                      )
                    }
                    placeholder="e.g. 6.5"
                    className={
                      validation.fieldErrors['ctc:current'] || inputWarnings['ctc:current']
                        ? inputErrorClass
                        : inputBaseClass
                    }
                  />
                  <FieldErrorText
                    message={
                      validation.fieldErrors['ctc:current'] || inputWarnings['ctc:current']
                    }
                  />
                </div>
                <div>
                  <label className={labelBaseClass}>Expected CTC (LPA)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={expectedCtc}
                    onBlur={() => clearInputWarning('ctc:expected')}
                    onChange={(e) =>
                      handleDecimalOnlyChange('ctc:expected', e.target.value, (cleaned) =>
                        setExpectedCtc(cleaned)
                      )
                    }
                    placeholder="e.g. 9.0"
                    className={
                      validation.fieldErrors['ctc:expected'] || inputWarnings['ctc:expected']
                        ? inputErrorClass
                        : inputBaseClass
                    }
                  />
                  <FieldErrorText
                    message={
                      validation.fieldErrors['ctc:expected'] || inputWarnings['ctc:expected']
                    }
                  />
                </div>
              </div>
            </div>

            {/* 8. Projects */}
            <div
              ref={(el) => {
                sectionRefs.current.projects = el;
              }}
              className={sectionContainerClass('projects')}
            >
              <SectionHeader
                icon={<ExperienceSectionIcon className="h-[22px] w-[22px] text-[#0078b4] shrink-0" />}
                title="Projects"
                error={validation.sectionErrors.projects}
              />

              <div className="mt-[16px] space-y-[14px]">
                {projects.map((item, idx) => {
                  const titleErr =
                    validation.fieldErrors[`proj:${item.id}:title`] ||
                    inputWarnings[`proj:${item.id}:title`];
                  const descErr = validation.fieldErrors[`proj:${item.id}:description`];
                  const hasProjCardErr = validation.cardErrors.has(item.id);
                  return (
                  <div
                    key={item.id}
                    className={`rounded-[8px] border p-[18px] transition-colors ${
                      hasProjCardErr
                        ? 'border-[#fca5a5] bg-[#fef2f2]/45'
                        : 'border-[#e5e7eb] bg-[#f9fafb]'
                    }`}
                  >
                    <div className="mb-[12px] flex items-center justify-between">
                      <span className="text-[12.5px] font-semibold text-[#374151]">
                        Project {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => setProjects((prev) => prev.filter((p) => p.id !== item.id))}
                        aria-label={`Remove project ${idx + 1}`}
                        className="rounded p-[5px] text-[#6b7280] hover:bg-[#fef2f2] hover:text-[#dc2626] cursor-pointer"
                      >
                        <Trash2 className="h-[15px] w-[15px]" />
                      </button>
                    </div>

                    <div className="space-y-[12px]">
                      <div>
                        <label className={labelBaseClass}>Title *</label>
                        <input
                          type="text"
                          value={item.title}
                          onBlur={() => {
                            markTouched(`proj:${item.id}:title`);
                            clearInputWarning(`proj:${item.id}:title`);
                          }}
                          onChange={(e) =>
                            handleWordOnlyChange(
                              `proj:${item.id}:title`,
                              e.target.value,
                              (cleaned) =>
                                setProjects((prev) =>
                                  prev.map((p) =>
                                    p.id === item.id ? { ...p, title: cleaned } : p
                                  )
                                )
                            )
                          }
                          placeholder="e.g. AI-Powered HR Analytics & Intelligent Reporting Platform"
                          className={titleErr ? inputErrorClass : inputBaseClass}
                        />
                        <FieldErrorText message={titleErr} />
                      </div>

                      <div>
                        <label className={labelBaseClass}>Description *</label>
                        <textarea
                          rows={3}
                          value={item.description}
                          onBlur={() => markTouched(`proj:${item.id}:description`)}
                          onChange={(e) =>
                            setProjects((prev) =>
                              prev.map((p) =>
                                p.id === item.id ? { ...p, description: e.target.value } : p
                              )
                            )
                          }
                          placeholder="Describe project objectives, technologies used, and outcomes..."
                          className={descErr ? inputErrorClass : inputBaseClass}
                        />
                        <FieldErrorText message={descErr} />
                      </div>
                    </div>
                  </div>
                  );
                })}

                <button
                  type="button"
                  onClick={() =>
                    setProjects((prev) => [
                      ...prev,
                      { id: generateId(), title: '', description: '' },
                    ])
                  }
                  className="inline-flex items-center gap-[6px] rounded-[6px] border border-[#0078b4] bg-white px-[14px] py-[7px] text-[13px] font-medium text-[#0078b4] hover:bg-[#eff8ff] cursor-pointer"
                >
                  <Plus className="h-[15px] w-[15px]" />
                  Add Project
                </button>
              </div>
            </div>

            {/* 9. Achievements */}
            <div
              ref={(el) => {
                sectionRefs.current.achievements = el;
              }}
              className={sectionContainerClass('achievements')}
            >
              <SectionHeader
                icon={<ExperienceSectionIcon className="h-[22px] w-[22px] text-[#0078b4] shrink-0" />}
                title="Achievements"
                error={validation.sectionErrors.achievements}
              />

              <div className="mt-[16px] space-y-[12px]">
                {achievements.map((item, idx) => {
                  const achErr = validation.fieldErrors[`ach:${item.id}:text`];
                  return (
                  <div
                    key={item.id}
                    className={`flex items-start gap-[10px] rounded-[8px] border p-[14px] transition-colors ${
                      achErr
                        ? 'border-[#fca5a5] bg-[#fef2f2]/45'
                        : 'border-[#e5e7eb] bg-[#f9fafb]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <label className={labelBaseClass}>Achievement {idx + 1} *</label>
                      <textarea
                        rows={2}
                        value={item.text}
                        onBlur={() => markTouched(`ach:${item.id}:text`)}
                        onChange={(e) =>
                          setAchievements((prev) =>
                            prev.map((a) =>
                              a.id === item.id ? { ...a, text: e.target.value } : a
                            )
                          )
                        }
                        placeholder="e.g. Improved reporting efficiency by 40% through AI-powered automation workflows."
                        className={achErr ? inputErrorClass : inputBaseClass}
                      />
                      <FieldErrorText message={achErr} />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setAchievements((prev) => prev.filter((a) => a.id !== item.id))
                      }
                      aria-label={`Remove achievement ${idx + 1}`}
                      className="mt-[22px] rounded p-[6px] text-[#6b7280] hover:bg-[#fef2f2] hover:text-[#dc2626] cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-[15px] w-[15px]" />
                    </button>
                  </div>
                  );
                })}

                <button
                  type="button"
                  onClick={() =>
                    setAchievements((prev) => [...prev, { id: generateId(), text: '' }])
                  }
                  className="inline-flex items-center gap-[6px] rounded-[6px] border border-[#0078b4] bg-white px-[14px] py-[7px] text-[13px] font-medium text-[#0078b4] hover:bg-[#eff8ff] cursor-pointer"
                >
                  <Plus className="h-[15px] w-[15px]" />
                  Add Achievement
                </button>
              </div>
            </div>

            {/* 10. Certification */}
            <div
              ref={(el) => {
                sectionRefs.current.certifications = el;
              }}
              className={sectionContainerClass('certifications')}
            >
              <SectionHeader
                icon={<CertificationSectionIcon className="h-[22px] w-[22px] text-[#0078b4] shrink-0" />}
                title="Certification"
                error={validation.sectionErrors.certifications}
              />

              <div className="mt-[16px] space-y-[12px]">
                {certifications.map((item, idx) => {
                  const certErr = validation.fieldErrors[`cert:${item.id}:text`];
                  return (
                  <div
                    key={item.id}
                    className={`flex items-start gap-[10px] rounded-[8px] border p-[14px] transition-colors ${
                      certErr
                        ? 'border-[#fca5a5] bg-[#fef2f2]/45'
                        : 'border-[#e5e7eb] bg-[#f9fafb]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <label className={labelBaseClass}>Certification {idx + 1} *</label>
                      <textarea
                        rows={2}
                        value={item.text}
                        onBlur={() => markTouched(`cert:${item.id}:text`)}
                        onChange={(e) =>
                          setCertifications((prev) =>
                            prev.map((c) =>
                              c.id === item.id ? { ...c, text: e.target.value } : c
                            )
                          )
                        }
                        placeholder="e.g. Certified Scrum Product Owner (CSPO) — Scrum Alliance"
                        className={certErr ? inputErrorClass : inputBaseClass}
                      />
                      <FieldErrorText message={certErr} />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setCertifications((prev) => prev.filter((c) => c.id !== item.id))
                      }
                      aria-label={`Remove certification ${idx + 1}`}
                      className="mt-[22px] rounded p-[6px] text-[#6b7280] hover:bg-[#fef2f2] hover:text-[#dc2626] cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-[15px] w-[15px]" />
                    </button>
                  </div>
                  );
                })}

                <button
                  type="button"
                  onClick={() =>
                    setCertifications((prev) => [...prev, { id: generateId(), text: '' }])
                  }
                  className="inline-flex items-center gap-[6px] rounded-[6px] border border-[#0078b4] bg-white px-[14px] py-[7px] text-[13px] font-medium text-[#0078b4] hover:bg-[#eff8ff] cursor-pointer"
                >
                  <Plus className="h-[15px] w-[15px]" />
                  Add Certification
                </button>
              </div>
            </div>

            {/* 11. Resume */}
            <div className="py-[28px] border-b border-[#e5e7eb]">
              <div className="flex items-center justify-between gap-[12px]">
                <div className="flex items-center gap-[8px]">
                  <FileText className="h-[20px] w-[20px] text-[#0078b4] shrink-0" aria-hidden="true" />
                  <h2 className="text-[16.5px] font-semibold text-[#1f2937]">Resume</h2>
                </div>

                <label className="inline-flex items-center gap-[6px] rounded-[6px] border border-[#0078b4] bg-white px-[12px] py-[6px] text-[12.5px] font-medium text-[#0078b4] hover:bg-[#eff8ff] transition-colors cursor-pointer whitespace-nowrap shrink-0">
                  <Upload className="h-[14px] w-[14px]" aria-hidden="true" />
                  <span>{resume ? 'Replace Resume' : 'Upload Resume'}</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleResumeUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              {resume ? (
                <div className="mt-[16px] flex items-center justify-between rounded-[8px] border border-[#e5e7eb] bg-[#f9fafb] px-[18px] py-[14px]">
                  <div className="flex items-center gap-[12px] min-w-0">
                    <FileText
                      className="h-[22px] w-[22px] text-[#0078b4] shrink-0"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-semibold text-[#111827]">
                        {resume.fileName}
                      </p>
                      <p className="text-[12px] text-[#6b7280] tabular-nums">
                        {resume.fileSize} · Uploaded {resume.uploadedAt}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setResume(null)}
                    aria-label="Remove uploaded resume"
                    className="rounded p-[6px] text-[#6b7280] hover:bg-[#fef2f2] hover:text-[#dc2626] transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-[15px] w-[15px]" />
                  </button>
                </div>
              ) : (
                <p className="mt-[12px] text-[13px] text-[#6b7280]">No resume uploaded.</p>
              )}
            </div>

            {/* Bottom Save All Bar */}
            <div className="pt-[24px] flex flex-wrap items-center justify-end gap-[12px]">
              <button
                type="button"
                onClick={onCancel}
                className="rounded-[6px] border border-[#d1d5db] bg-white px-[18px] py-[8px] text-[13.5px] font-medium text-[#374151] hover:bg-[#f9fafb] transition-colors cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveAll}
                className="inline-flex items-center gap-[6px] rounded-[6px] bg-[#0078b4] px-[22px] py-[8px] text-[13.5px] font-semibold text-white hover:bg-[#006699] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Check className="h-[15px] w-[15px]" aria-hidden="true" />
                <span>Save All Changes</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
