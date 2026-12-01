import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Check, ChevronDown, Plus, Star, Trash2, X } from 'lucide-react';
import {
  DESIGNATION_OPTIONS,
  EducationItem,
  ExperienceItem,
  ExperienceLevel,
  NOTICE_PERIOD_OPTIONS,
  NoticePeriodValue,
  calculateDurationLabel,
  formatDisplayDate,
  formatNoticePeriod,
  generateId,
} from '../types/candidate';

const inputBaseClass =
  'w-full rounded-[6px] border border-[#d1d5db] bg-white px-[12px] py-[8px] text-[13.5px] text-[#111827] placeholder:text-[#9ca3af] focus:border-[#0078b4] focus:outline-none focus:ring-2 focus:ring-[#0078b4]/15 transition-colors';

const labelBaseClass = 'block text-[12px] font-medium text-[#4b5563] mb-[5px]';

interface EditorActionsProps {
  onSave: () => void;
  onCancel: () => void;
  saveLabel?: string;
}

export const EditorActions: React.FC<EditorActionsProps> = ({
  onSave,
  onCancel,
  saveLabel = 'Save',
}) => (
  <div className="mt-[20px] flex items-center justify-end gap-[10px]">
    <button
      type="button"
      onClick={onCancel}
      className="rounded-[6px] border border-[#d1d5db] bg-white px-[16px] py-[7px] text-[13px] font-medium text-[#374151] hover:bg-[#f9fafb] transition-colors cursor-pointer whitespace-nowrap shrink-0"
    >
      Cancel
    </button>
    <button
      type="button"
      onClick={onSave}
      className="rounded-[6px] bg-[#0078b4] px-[18px] py-[7px] text-[13px] font-medium text-white hover:bg-[#006699] transition-colors cursor-pointer whitespace-nowrap shrink-0"
    >
      {saveLabel}
    </button>
  </div>
);

/* ---------------- Reusable Designation & Notice Period Dropdowns ---------------- */
interface DesignationDropdownProps {
  value: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  onBlur?: () => void;
}

export const DesignationDropdown: React.FC<DesignationDropdownProps> = ({
  value,
  onChange,
  hasError = false,
  onBlur,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [queryError, setQueryError] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        if (open) {
          onBlur?.();
        }
        setOpen(false);
        setQueryError('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open, onBlur]);

  const filtered = DESIGNATION_OPTIONS.filter((opt) =>
    opt.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          if (open) {
            onBlur?.();
            setQueryError('');
          }
          setOpen((prev) => !prev);
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={hasError}
        className={`${inputBaseClass} ${
          hasError
            ? 'border-[#dc2626] bg-[#fff5f5] focus:border-[#dc2626] focus:ring-[#dc2626]/20'
            : ''
        } flex items-center justify-between gap-[8px] text-left cursor-pointer`}
      >
        <span className={value ? 'text-[#111827] truncate' : 'text-[#9ca3af] truncate'}>
          {value || 'Select designation'}
        </span>
        <ChevronDown
          className={`h-[15px] w-[15px] text-[#6b7280] shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-30 mt-[4px] rounded-[8px] border border-[#d1d5db] bg-white shadow-[0_6px_20px_rgba(0,0,0,0.12)]">
          <div className="border-b border-[#e5e7eb] p-[8px]">
            <input
              type="text"
              value={query}
              onChange={(e) => {
                const raw = e.target.value;
                const cleaned = raw.replace(/\d+/g, '');
                if (raw !== cleaned) {
                  setQueryError('Numbers cannot be added in Designation.');
                } else {
                  setQueryError('');
                }
                setQuery(cleaned);
              }}
              placeholder="Search designation..."
              autoFocus
              className={`w-full rounded-[5px] border px-[10px] py-[6px] text-[13px] text-[#111827] placeholder:text-[#9ca3af] focus:outline-none ${
                queryError
                  ? 'border-[#dc2626] bg-[#fff5f5] focus:border-[#dc2626]'
                  : 'border-[#d1d5db] focus:border-[#0078b4]'
              }`}
            />
            {queryError && (
              <p className="mt-[4px] text-[11px] font-medium text-[#dc2626]">{queryError}</p>
            )}
          </div>
          <ul role="listbox" className="max-h-[210px] overflow-y-auto py-[4px]">
            <li>
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setOpen(false);
                  setQuery('');
                }}
                className="flex w-full items-center justify-between px-[12px] py-[7px] text-left text-[13px] text-[#6b7280] hover:bg-[#f3f4f6] cursor-pointer"
              >
                <span>None (Clear)</span>
              </button>
            </li>
            {filtered.map((opt) => {
              const selected = opt === value;
              return (
                <li key={opt}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onChange(opt);
                      setOpen(false);
                      setQuery('');
                    }}
                    className={`flex w-full items-center justify-between px-[12px] py-[7px] text-left text-[13px] transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#eff8ff] font-semibold text-[#0078b4]'
                        : 'text-[#1f2937] hover:bg-[#f3f4f6]'
                    }`}
                  >
                    <span>{opt}</span>
                    {selected && <Check className="h-[14px] w-[14px] text-[#0078b4]" />}
                  </button>
                </li>
              );
            })}
            {filtered.length === 0 && query.trim() && (
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onChange(query.trim());
                    setOpen(false);
                    setQuery('');
                  }}
                  className="flex w-full items-center gap-[6px] px-[12px] py-[8px] text-left text-[13px] font-medium text-[#0078b4] hover:bg-[#eff8ff] cursor-pointer"
                >
                  <Plus className="h-[14px] w-[14px]" />
                  <span>Use &ldquo;{query.trim()}&rdquo;</span>
                </button>
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

interface NoticePeriodDropdownProps {
  value: NoticePeriodValue;
  onChange: (value: NoticePeriodValue) => void;
}

export const NoticePeriodDropdown: React.FC<NoticePeriodDropdownProps> = ({ value, onChange }) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value as NoticePeriodValue)}
    className={`${inputBaseClass} cursor-pointer`}
  >
    {NOTICE_PERIOD_OPTIONS.map((opt) => (
      <option key={opt} value={opt}>
        {formatNoticePeriod(opt)}
      </option>
    ))}
  </select>
);

/* ---------------- Top Card Meta Editor (Designation & Notice Period only) ---------------- */
interface TopCardMetaEditorProps {
  designation: string;
  noticePeriod: NoticePeriodValue;
  onSave: (updates: { designation: string; noticePeriod: NoticePeriodValue }) => void;
  onCancel: () => void;
}

export const TopCardMetaEditor: React.FC<TopCardMetaEditorProps> = ({
  designation,
  noticePeriod,
  onSave,
  onCancel,
}) => {
  const [desigVal, setDesigVal] = useState(designation);
  const [noticeVal, setNoticeVal] = useState<NoticePeriodValue>(noticePeriod);

  return (
    <div className="mt-[18px] rounded-[8px] border border-[#e5e7eb] bg-[#f9fafb] p-[18px]">
      <div className="grid max-w-[660px] grid-cols-1 gap-[14px] sm:grid-cols-2">
        <div>
          <label className={labelBaseClass}>Designation</label>
          <DesignationDropdown value={desigVal} onChange={setDesigVal} />
        </div>
        <div>
          <label className={labelBaseClass}>Notice Period</label>
          <NoticePeriodDropdown value={noticeVal} onChange={setNoticeVal} />
        </div>
      </div>
      <EditorActions
        onSave={() => onSave({ designation: desigVal, noticePeriod: noticeVal })}
        onCancel={onCancel}
      />
    </div>
  );
};

/* ---------------- About Editor (Source & City are read-only) ---------------- */
interface AboutEditorProps {
  about: string;
  source: string;
  city: string;
  onSave: (about: string) => void;
  onCancel: () => void;
}

export const AboutEditor: React.FC<AboutEditorProps> = ({
  about,
  source,
  city,
  onSave,
  onCancel,
}) => {
  const [aboutVal, setAboutVal] = useState(about);

  return (
    <div className="mt-[16px] rounded-[8px] border border-[#e5e7eb] bg-[#f9fafb] p-[18px]">
      <div>
        <label className={labelBaseClass}>Summary</label>
        <textarea
          rows={3}
          value={aboutVal}
          onChange={(e) => setAboutVal(e.target.value)}
          placeholder="Write a short candidate summary or bio..."
          className={inputBaseClass}
        />
      </div>
      <div className="mt-[14px] flex flex-wrap items-center gap-x-[24px] gap-y-[6px] text-[12px] text-[#6b7280]">
        <span>
          Source: <strong className="font-semibold text-[#111827]">{source}</strong>
        </span>
        <span>
          City: <strong className="font-semibold text-[#111827]">{city}</strong>{' '}
          <span className="text-[11px] text-[#6b7280]">(set via default Preferred Location)</span>
        </span>
      </div>
      <EditorActions onSave={() => onSave(aboutVal.trim())} onCancel={onCancel} />
    </div>
  );
};

/* ---------------- Experience Editor (Fresher vs Experienced + Multiple Durations) ---------------- */
interface ExperienceEditorProps {
  experienceLevel: ExperienceLevel;
  experiences: ExperienceItem[];
  onSave: (updates: { experienceLevel: ExperienceLevel; experiences: ExperienceItem[] }) => void;
  onCancel: () => void;
}

function createBlankExperience(): ExperienceItem {
  return {
    id: generateId(),
    title: '',
    company: '',
    description: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
  };
}

export const ExperienceEditor: React.FC<ExperienceEditorProps> = ({
  experienceLevel,
  experiences,
  onSave,
  onCancel,
}) => {
  const [level, setLevel] = useState<ExperienceLevel>(
    experiences.length > 0 ? 'experienced' : experienceLevel
  );
  const [items, setItems] = useState<ExperienceItem[]>(
    experiences.length > 0 ? experiences : [createBlankExperience()]
  );
  const [error, setError] = useState('');

  const handleLevelChange = (nextLevel: ExperienceLevel) => {
    setError('');
    setLevel(nextLevel);
    if (nextLevel === 'experienced' && items.length === 0) {
      setItems([createBlankExperience()]);
    }
  };

  const updateItem = (id: string, patch: Partial<ExperienceItem>) => {
    setError('');
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const addItem = () => {
    setError('');
    setItems((prev) => [...prev, createBlankExperience()]);
  };

  const removeItem = (id: string) => {
    setError('');
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const handleSave = () => {
    if (level === 'fresher') {
      onSave({ experienceLevel: 'fresher', experiences: [] });
      return;
    }

    const nonEmpty = items.filter(
      (i) => i.title.trim() || i.company.trim() || i.description.trim() || i.startDate
    );

    if (nonEmpty.length === 0) {
      setError('Please add at least one experience entry, or select Fresher.');
      return;
    }

    for (let idx = 0; idx < nonEmpty.length; idx++) {
      const item = nonEmpty[idx];
      if (!item.title.trim() || !item.company.trim()) {
        setError(`Experience #${idx + 1}: Please enter both Job Title and Company Name.`);
        return;
      }
      if (!item.startDate) {
        setError(`Experience #${idx + 1}: Please select a Start Date.`);
        return;
      }
      if (!item.isCurrent && !item.endDate) {
        setError(
          `Experience #${idx + 1}: Select an End Date or mark "Currently working here".`
        );
        return;
      }
      if (!item.isCurrent && item.endDate < item.startDate) {
        setError(`Experience #${idx + 1}: End Date cannot be earlier than Start Date.`);
        return;
      }
    }

    onSave({
      experienceLevel: 'experienced',
      experiences: nonEmpty.map((i) => ({
        ...i,
        title: i.title.trim(),
        company: i.company.trim(),
        description: i.description.trim(),
        endDate: i.isCurrent ? '' : i.endDate,
      })),
    });
  };

  return (
    <div className="mt-[16px] space-y-[16px]">
      {/* Step 1: Fresher vs Experienced Selection */}
      <div className="rounded-[8px] border border-[#e5e7eb] bg-[#f9fafb] p-[16px]">
        <p className="text-[13px] font-semibold text-[#1f2937]">
          Are you a Fresher or Experienced?
        </p>
        <div className="mt-[10px] grid max-w-[540px] grid-cols-1 gap-[10px] sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handleLevelChange('fresher')}
            className={`flex items-start gap-[10px] rounded-[7px] border px-[14px] py-[11px] text-left transition-colors cursor-pointer ${
              level === 'fresher'
                ? 'border-[#0078b4] bg-[#eff8ff]'
                : 'border-[#d1d5db] bg-white hover:border-[#9ca3af]'
            }`}
          >
            <span
              className={`mt-[2px] flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full border ${
                level === 'fresher' ? 'border-[#0078b4] bg-[#0078b4]' : 'border-[#9ca3af]'
              }`}
              aria-hidden="true"
            >
              {level === 'fresher' && <span className="h-[6px] w-[6px] rounded-full bg-white" />}
            </span>
            <div>
              <p
                className={`text-[13.5px] font-semibold ${
                  level === 'fresher' ? 'text-[#0078b4]' : 'text-[#111827]'
                }`}
              >
                Fresher
              </p>
              <p className="text-[11.5px] text-[#6b7280]">No prior work experience</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleLevelChange('experienced')}
            className={`flex items-start gap-[10px] rounded-[7px] border px-[14px] py-[11px] text-left transition-colors cursor-pointer ${
              level === 'experienced'
                ? 'border-[#0078b4] bg-[#eff8ff]'
                : 'border-[#d1d5db] bg-white hover:border-[#9ca3af]'
            }`}
          >
            <span
              className={`mt-[2px] flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full border ${
                level === 'experienced' ? 'border-[#0078b4] bg-[#0078b4]' : 'border-[#9ca3af]'
              }`}
              aria-hidden="true"
            >
              {level === 'experienced' && (
                <span className="h-[6px] w-[6px] rounded-full bg-white" />
              )}
            </span>
            <div>
              <p
                className={`text-[13.5px] font-semibold ${
                  level === 'experienced' ? 'text-[#0078b4]' : 'text-[#111827]'
                }`}
              >
                Experienced
              </p>
              <p className="text-[11.5px] text-[#6b7280]">Add work experience durations</p>
            </div>
          </button>
        </div>
      </div>

      {error && (
        <div
          className="rounded-[6px] border border-[#fecaca] bg-[#fef2f2] px-[12px] py-[9px] text-[12.5px] font-medium text-[#b91c1c]"
          role="alert"
        >
          {error}
        </div>
      )}

      {level === 'fresher' ? (
        <div className="rounded-[8px] border border-[#e5e7eb] bg-[#f9fafb] px-[18px] py-[16px]">
          <p className="text-[13px] text-[#374151]">
            Candidate is marked as <strong className="font-semibold text-[#111827]">Fresher</strong>{' '}
            — no work experience entries are required.
          </p>
          <EditorActions onSave={handleSave} onCancel={onCancel} saveLabel="Save Experience" />
        </div>
      ) : (
        <>
          {items.length === 0 ? (
            <div className="rounded-[8px] border border-dashed border-[#d1d5db] bg-[#f9fafb] p-[20px] text-center">
              <p className="text-[13px] text-[#6b7280]">No experience entries yet.</p>
              <button
                type="button"
                onClick={addItem}
                className="mt-[10px] inline-flex items-center gap-[6px] rounded-[6px] border border-[#0078b4] bg-white px-[14px] py-[7px] text-[13px] font-medium text-[#0078b4] hover:bg-[#eff8ff] transition-colors cursor-pointer"
              >
                <Plus className="h-[15px] w-[15px]" />
                Add Experience Duration
              </button>
            </div>
          ) : (
            <div className="space-y-[16px]">
              {items.map((item, idx) => {
                const liveDuration =
                  item.startDate && !item.isCurrent && item.endDate
                    ? calculateDurationLabel(item.startDate, item.endDate)
                    : '';

                return (
                  <div
                    key={item.id}
                    className="rounded-[8px] border border-[#e5e7eb] bg-[#f9fafb] p-[18px]"
                  >
                    <div className="mb-[14px] flex items-center justify-between">
                      <span className="text-[12.5px] font-semibold text-[#374151]">
                        Experience {idx + 1}
                      </span>
                      <div className="flex items-center gap-[6px]">
                        <button
                          type="button"
                          onClick={() => moveItem(idx, -1)}
                          disabled={idx === 0}
                          title="Move up"
                          aria-label={`Move experience ${idx + 1} up`}
                          className="rounded p-[5px] text-[#6b7280] hover:bg-white hover:text-[#111827] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ArrowUp className="h-[15px] w-[15px]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(idx, 1)}
                          disabled={idx === items.length - 1}
                          title="Move down"
                          aria-label={`Move experience ${idx + 1} down`}
                          className="rounded p-[5px] text-[#6b7280] hover:bg-white hover:text-[#111827] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ArrowDown className="h-[15px] w-[15px]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          title="Remove experience"
                          aria-label={`Remove experience ${idx + 1}`}
                          className="rounded p-[5px] text-[#6b7280] hover:bg-[#fef2f2] hover:text-[#dc2626] transition-colors cursor-pointer"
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
                          onChange={(e) => updateItem(item.id, { title: e.target.value })}
                          placeholder="e.g. Business Analyst & Project Coordinator"
                          className={inputBaseClass}
                        />
                      </div>
                      <div>
                        <label className={labelBaseClass}>Company Name *</label>
                        <input
                          type="text"
                          value={item.company}
                          onChange={(e) => updateItem(item.id, { company: e.target.value })}
                          placeholder="e.g. Netmaxims Technologies"
                          className={inputBaseClass}
                        />
                      </div>
                    </div>

                    {/* Duration Row */}
                    <div className="mt-[14px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-3 items-start">
                      <div>
                        <label className={labelBaseClass}>Start Date *</label>
                        <input
                          type="date"
                          value={item.startDate}
                          onChange={(e) => updateItem(item.id, { startDate: e.target.value })}
                          className={inputBaseClass}
                        />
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
                          onChange={(e) => updateItem(item.id, { endDate: e.target.value })}
                          className={`${inputBaseClass} disabled:bg-[#f3f4f6] disabled:text-[#9ca3af] disabled:cursor-not-allowed`}
                        />
                      </div>
                      <div className="sm:pt-[26px]">
                        <label className="inline-flex items-center gap-[8px] text-[13px] text-[#374151] cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={item.isCurrent}
                            onChange={(e) =>
                              updateItem(item.id, {
                                isCurrent: e.target.checked,
                                endDate: e.target.checked ? '' : item.endDate,
                              })
                            }
                            className="h-[15px] w-[15px] rounded border-[#d1d5db] text-[#0078b4] focus:ring-[#0078b4]"
                          />
                          Currently working here (Present)
                        </label>
                      </div>
                    </div>

                    {/* Live formatted duration preview */}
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
                      <label className={labelBaseClass}>Description / Key Responsibilities</label>
                      <textarea
                        rows={3}
                        value={item.description}
                        onChange={(e) => updateItem(item.id, { description: e.target.value })}
                        placeholder="Describe key responsibilities, deliverables, and impact..."
                        className={inputBaseClass}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-[12px] pt-[4px]">
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-[6px] rounded-[6px] border border-[#0078b4] bg-white px-[14px] py-[7px] text-[13px] font-medium text-[#0078b4] hover:bg-[#eff8ff] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="h-[15px] w-[15px]" />
              Add Another Experience
            </button>

            <div className="flex items-center gap-[10px] ml-auto">
              <button
                type="button"
                onClick={onCancel}
                className="rounded-[6px] border border-[#d1d5db] bg-white px-[16px] py-[7px] text-[13px] font-medium text-[#374151] hover:bg-[#f9fafb] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="rounded-[6px] bg-[#0078b4] px-[18px] py-[7px] text-[13px] font-medium text-white hover:bg-[#006699] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Save Experience
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

/* ---------------- Education Editor ---------------- */
interface EducationEditorProps {
  educations: EducationItem[];
  onSave: (items: EducationItem[]) => void;
  onCancel: () => void;
}

function createBlankEducation(): EducationItem {
  return {
    id: generateId(),
    level: 'Graduation',
    institution: '',
    fieldOfStudy: '',
    status: 'Passed Out (Graduated)',
    yearOfPassing: '',
    startDate: '',
    endDate: '',
    isHighest: false,
  };
}

export const EducationEditor: React.FC<EducationEditorProps> = ({
  educations,
  onSave,
  onCancel,
}) => {
  const [items, setItems] = useState<EducationItem[]>(
    educations.length > 0 ? educations : [createBlankEducation()]
  );
  const [error, setError] = useState('');

  const updateItem = (id: string, patch: Partial<EducationItem>) => {
    setError('');
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const toggleHighestQualification = (id: string) => {
    setError('');
    setItems((prev) =>
      prev.map((item) => ({
        ...item,
        isHighest: item.id === id ? !item.isHighest : false,
      }))
    );
  };

  const addItem = () => {
    setError('');
    setItems((prev) => [...prev, createBlankEducation()]);
  };

  const removeItem = (id: string) => {
    setError('');
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSave = () => {
    const nonEmpty = items.filter(
      (i) => i.level.trim() || i.institution.trim() || i.fieldOfStudy.trim() || i.yearOfPassing.trim()
    );
    for (let idx = 0; idx < nonEmpty.length; idx++) {
      const item = nonEmpty[idx];
      if (!item.level.trim()) {
        setError(`Education #${idx + 1}: Education level / degree is required.`);
        return;
      }
      if (item.startDate && item.endDate && item.endDate < item.startDate) {
        setError(`Education #${idx + 1}: End Date cannot be earlier than Start Date.`);
        return;
      }
    }
    onSave(
      nonEmpty.map((i) => ({
        ...i,
        level: i.level.trim(),
        institution: i.institution.trim(),
        fieldOfStudy: i.fieldOfStudy.trim(),
        status: i.status.trim() || 'Passed Out (Graduated)',
        yearOfPassing: i.yearOfPassing.trim(),
        isHighest: Boolean(i.isHighest),
      }))
    );
  };

  return (
    <div className="mt-[16px] space-y-[16px]">
      {error && (
        <div
          className="rounded-[6px] border border-[#fecaca] bg-[#fef2f2] px-[12px] py-[9px] text-[12.5px] font-medium text-[#b91c1c]"
          role="alert"
        >
          {error}
        </div>
      )}

      {items.map((item, idx) => (
        <div
          key={item.id}
          className={`rounded-[8px] border p-[18px] transition-colors ${
            item.isHighest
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
                onClick={() => removeItem(item.id)}
                aria-label={`Remove education ${idx + 1}`}
                className="rounded p-[5px] text-[#6b7280] hover:bg-[#fef2f2] hover:text-[#dc2626] transition-colors cursor-pointer"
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
                onChange={(e) => updateItem(item.id, { level: e.target.value })}
                placeholder="e.g. Post Graduation, Graduation, Tenth"
                className={inputBaseClass}
              />
            </div>
            <div>
              <label className={labelBaseClass}>Institution / University</label>
              <input
                type="text"
                value={item.institution}
                onChange={(e) => updateItem(item.id, { institution: e.target.value })}
                placeholder="e.g. Lovely Professional University (LPU)"
                className={inputBaseClass}
              />
            </div>
            <div>
              <label className={labelBaseClass}>Course / Specialization</label>
              <input
                type="text"
                value={item.fieldOfStudy}
                onChange={(e) => updateItem(item.id, { fieldOfStudy: e.target.value })}
                placeholder="e.g. Computer Applications"
                className={inputBaseClass}
              />
            </div>
          </div>

          <div className="mt-[14px] grid grid-cols-1 gap-[14px] sm:grid-cols-4">
            <div>
              <label className={labelBaseClass}>Education Status</label>
              <select
                value={item.status}
                onChange={(e) => updateItem(item.id, { status: e.target.value })}
                className={inputBaseClass}
              >
                <option value="Passed Out (Graduated)">Passed Out (Graduated)</option>
                <option value="Pursuing">Pursuing</option>
                <option value="Appearing">Appearing</option>
              </select>
            </div>
            <div>
              <label className={labelBaseClass}>Year of Passing</label>
              <input
                type="text"
                value={item.yearOfPassing}
                onChange={(e) => updateItem(item.id, { yearOfPassing: e.target.value })}
                placeholder="e.g. 2026"
                className={inputBaseClass}
              />
            </div>
            <div>
              <label className={labelBaseClass}>Start Date (Optional)</label>
              <input
                type="date"
                value={item.startDate}
                onChange={(e) => updateItem(item.id, { startDate: e.target.value })}
                className={inputBaseClass}
              />
            </div>
            <div>
              <label className={labelBaseClass}>End Date (Optional)</label>
              <input
                type="date"
                value={item.endDate}
                min={item.startDate || undefined}
                onChange={(e) => updateItem(item.id, { endDate: e.target.value })}
                className={inputBaseClass}
              />
            </div>
          </div>
        </div>
      ))}

      <div className="flex flex-wrap items-center justify-between gap-[12px] pt-[4px]">
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-[6px] rounded-[6px] border border-[#0078b4] bg-white px-[14px] py-[7px] text-[13px] font-medium text-[#0078b4] hover:bg-[#eff8ff] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="h-[15px] w-[15px]" />
          Add Education
        </button>

        <div className="flex items-center gap-[10px] ml-auto">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-[6px] border border-[#d1d5db] bg-white px-[16px] py-[7px] text-[13px] font-medium text-[#374151] hover:bg-[#f9fafb] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-[6px] bg-[#0078b4] px-[18px] py-[7px] text-[13px] font-medium text-white hover:bg-[#006699] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Save Education
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------------- Key Skills Editor ---------------- */
interface SkillsEditorProps {
  skills: string[];
  onSave: (skills: string[]) => void;
  onCancel: () => void;
}

export const SkillsEditor: React.FC<SkillsEditorProps> = ({ skills, onSave, onCancel }) => {
  const [items, setItems] = useState<string[]>(skills);
  const [draft, setDraft] = useState('');

  const addDraftSkills = () => {
    const incoming = draft
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (incoming.length === 0) return;
    setItems((prev) => {
      const existingLower = new Set(prev.map((p) => p.toLowerCase()));
      const additions = incoming.filter((s) => !existingLower.has(s.toLowerCase()));
      return [...prev, ...additions];
    });
    setDraft('');
  };

  const removeSkill = (skill: string) => {
    setItems((prev) => prev.filter((s) => s !== skill));
  };

  return (
    <div className="mt-[16px] rounded-[8px] border border-[#e5e7eb] bg-[#f9fafb] p-[18px]">
      <label className={labelBaseClass}>Add Skills (press Enter or separate with commas)</label>
      <div className="flex gap-[8px]">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addDraftSkills();
            }
          }}
          placeholder="e.g. API Documentation, Scrum, JIRA"
          className={inputBaseClass}
        />
        <button
          type="button"
          onClick={addDraftSkills}
          className="rounded-[6px] border border-[#0078b4] bg-white px-[14px] py-[7px] text-[13px] font-medium text-[#0078b4] hover:bg-[#eff8ff] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Add
        </button>
      </div>

      {items.length > 0 && (
        <div className="mt-[14px] flex flex-wrap gap-[8px]">
          {items.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-[6px] rounded-[6px] border border-[#d1d5db] bg-white px-[11px] py-[6px] text-[12.5px] text-[#374151]"
            >
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => removeSkill(skill)}
                aria-label={`Remove ${skill}`}
                className="text-[#9ca3af] hover:text-[#dc2626] transition-colors cursor-pointer"
              >
                <X className="h-[13px] w-[13px]" />
              </button>
            </span>
          ))}
        </div>
      )}

      <EditorActions
        onSave={() => {
          if (draft.trim()) {
            const incoming = draft
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);
            const existingLower = new Set(items.map((p) => p.toLowerCase()));
            const additions = incoming.filter((s) => !existingLower.has(s.toLowerCase()));
            onSave([...items, ...additions]);
          } else {
            onSave(items);
          }
        }}
        onCancel={onCancel}
      />
    </div>
  );
};

/* ---------------- Job Preferences Editor ---------------- */
interface JobPreferencesEditorProps {
  preferredLocations: string[];
  defaultLocation: string;
  employmentTypes: string[];
  designation: string;
  noticePeriod: NoticePeriodValue;
  onSave: (updates: {
    preferredLocations: string[];
    defaultLocation: string;
    employmentTypes: string[];
    designation: string;
    noticePeriod: NoticePeriodValue;
  }) => void;
  onCancel: () => void;
}

const EMPLOYMENT_OPTIONS = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'];

export const JobPreferencesEditor: React.FC<JobPreferencesEditorProps> = ({
  preferredLocations,
  defaultLocation,
  employmentTypes,
  designation,
  noticePeriod,
  onSave,
  onCancel,
}) => {
  const [locations, setLocations] = useState<string[]>(preferredLocations);
  const [selectedDefault, setSelectedDefault] = useState<string>(() => {
    const match = preferredLocations.find(
      (loc) => loc.toLowerCase() === defaultLocation.toLowerCase()
    );
    return match || preferredLocations[0] || defaultLocation;
  });
  const [locDraft, setLocDraft] = useState('');
  const [types, setTypes] = useState<string[]>(employmentTypes);
  const [desigVal, setDesigVal] = useState(designation);
  const [noticeVal, setNoticeVal] = useState<NoticePeriodValue>(noticePeriod);

  const addLocations = () => {
    const incoming = locDraft
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (incoming.length === 0) return;

    const existingLower = new Set(locations.map((p) => p.toLowerCase()));
    const additions = incoming.filter((s) => !existingLower.has(s.toLowerCase()));
    if (additions.length > 0) {
      const next = [...locations, ...additions];
      setLocations(next);
      if (
        !selectedDefault ||
        !next.some((l) => l.toLowerCase() === selectedDefault.toLowerCase())
      ) {
        setSelectedDefault(next[0]);
      }
    }
    setLocDraft('');
  };

  const removeLocation = (locToRemove: string) => {
    const next = locations.filter((l) => l !== locToRemove);
    setLocations(next);
    if (selectedDefault.toLowerCase() === locToRemove.toLowerCase()) {
      setSelectedDefault(next[0] || defaultLocation);
    }
  };

  const toggleEmploymentType = (option: string) => {
    setTypes((prev) =>
      prev.includes(option) ? prev.filter((t) => t !== option) : [...prev, option]
    );
  };

  return (
    <div className="mt-[16px] rounded-[8px] border border-[#e5e7eb] bg-[#f9fafb] p-[18px]">
      <div className="mb-[18px] grid max-w-[660px] grid-cols-1 gap-[14px] sm:grid-cols-2">
        <div>
          <label className={labelBaseClass}>Designation</label>
          <DesignationDropdown value={desigVal} onChange={setDesigVal} />
        </div>
        <div>
          <label className={labelBaseClass}>Notice Period</label>
          <NoticePeriodDropdown value={noticeVal} onChange={setNoticeVal} />
        </div>
      </div>

      <div>
        <label className={labelBaseClass}>
          Preferred Locations (add multiple and click a location to set as default City)
        </label>
        <div className="flex gap-[8px]">
          <input
            type="text"
            value={locDraft}
            onChange={(e) => setLocDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addLocations();
              }
            }}
            placeholder="e.g. Bangalore, Delhi, Pune"
            className={inputBaseClass}
          />
          <button
            type="button"
            onClick={addLocations}
            className="rounded-[6px] border border-[#0078b4] bg-white px-[14px] py-[7px] text-[13px] font-medium text-[#0078b4] hover:bg-[#eff8ff] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Add
          </button>
        </div>

        {locations.length > 0 && (
          <div className="mt-[12px] flex flex-wrap gap-[8px]">
            {locations.map((loc) => {
              const isDefault = selectedDefault.toLowerCase() === loc.toLowerCase();
              return (
                <div
                  key={loc}
                  className={`inline-flex items-center gap-[6px] rounded-[6px] border px-[10px] py-[6px] text-[12.5px] transition-colors ${
                    isDefault
                      ? 'border-[#0078b4] bg-[#eff8ff] text-[#005f8f]'
                      : 'border-[#d1d5db] bg-white text-[#374151]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedDefault(loc)}
                    title={isDefault ? 'Default city' : `Set ${loc} as default city`}
                    className="inline-flex items-center gap-[5px] cursor-pointer focus-visible:outline-none"
                  >
                    {isDefault ? (
                      <Check className="h-[13px] w-[13px] text-[#0078b4]" aria-hidden="true" />
                    ) : (
                      <Star className="h-[12px] w-[12px] text-[#9ca3af] hover:text-[#0078b4]" aria-hidden="true" />
                    )}
                    <span className={isDefault ? 'font-semibold' : 'font-normal'}>{loc}</span>
                    {isDefault ? (
                      <span className="ml-[2px] text-[11px] font-medium text-[#0078b4]">
                        (Default City)
                      </span>
                    ) : (
                      <span className="ml-[2px] text-[11px] text-[#9ca3af] hover:text-[#0078b4]">
                        Set default
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeLocation(loc)}
                    aria-label={`Remove ${loc}`}
                    className="ml-[2px] text-[#9ca3af] hover:text-[#dc2626] transition-colors cursor-pointer"
                  >
                    <X className="h-[13px] w-[13px]" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-[18px]">
        <label className={labelBaseClass}>Employment Type</label>
        <div className="flex flex-wrap gap-[8px]">
          {EMPLOYMENT_OPTIONS.map((option) => {
            const active = types.includes(option);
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

      <EditorActions
        onSave={() => {
          let finalLocs = locations;
          if (locDraft.trim()) {
            const incoming = locDraft
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);
            const existingLower = new Set(locations.map((p) => p.toLowerCase()));
            finalLocs = [...locations, ...incoming.filter((s) => !existingLower.has(s.toLowerCase()))];
          }
          const validDefault =
            finalLocs.find((l) => l.toLowerCase() === selectedDefault.toLowerCase()) ||
            finalLocs[0] ||
            defaultLocation;
          onSave({
            preferredLocations: finalLocs,
            defaultLocation: validDefault,
            employmentTypes: types,
            designation: desigVal,
            noticePeriod: noticeVal,
          });
        }}
        onCancel={onCancel}
      />
    </div>
  );
};

/* ---------------- CTC Editor ---------------- */
interface CtcEditorProps {
  currentCtc: string;
  expectedCtc: string;
  onSave: (updates: { currentCtc: string; expectedCtc: string }) => void;
  onCancel: () => void;
}

export const CtcEditor: React.FC<CtcEditorProps> = ({
  currentCtc,
  expectedCtc,
  onSave,
  onCancel,
}) => {
  const [curr, setCurr] = useState(currentCtc);
  const [exp, setExp] = useState(expectedCtc);

  return (
    <div className="mt-[16px] rounded-[8px] border border-[#e5e7eb] bg-[#f9fafb] p-[18px]">
      <div className="grid max-w-[600px] grid-cols-1 gap-[14px] sm:grid-cols-2">
        <div>
          <label className={labelBaseClass}>Current CTC</label>
          <input
            type="text"
            value={curr}
            onChange={(e) => setCurr(e.target.value)}
            placeholder="e.g. 6.5 LPA"
            className={inputBaseClass}
          />
        </div>
        <div>
          <label className={labelBaseClass}>Expected CTC</label>
          <input
            type="text"
            value={exp}
            onChange={(e) => setExp(e.target.value)}
            placeholder="e.g. 9.0 LPA"
            className={inputBaseClass}
          />
        </div>
      </div>
      <EditorActions
        onSave={() => onSave({ currentCtc: curr.trim(), expectedCtc: exp.trim() })}
        onCancel={onCancel}
      />
    </div>
  );
};

/* ---------------- Projects Editor ---------------- */
interface ProjectsEditorProps {
  project: string;
  onSave: (project: string) => void;
  onCancel: () => void;
}

export const ProjectsEditor: React.FC<ProjectsEditorProps> = ({
  project,
  onSave,
  onCancel,
}) => {
  const [value, setValue] = useState(project);

  return (
    <div className="mt-[16px] rounded-[8px] border border-[#e5e7eb] bg-[#f9fafb] p-[18px]">
      <label className={labelBaseClass}>Project</label>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Enter project details..."
        className={inputBaseClass}
      />
      <EditorActions onSave={() => onSave(value.trim())} onCancel={onCancel} />
    </div>
  );
};

/* ---------------- Achievements Editor ---------------- */
interface AchievementsEditorProps {
  achievement: string;
  onSave: (achievement: string) => void;
  onCancel: () => void;
}

export const AchievementsEditor: React.FC<AchievementsEditorProps> = ({
  achievement,
  onSave,
  onCancel,
}) => {
  const [value, setValue] = useState(achievement);

  return (
    <div className="mt-[16px] rounded-[8px] border border-[#e5e7eb] bg-[#f9fafb] p-[18px]">
      <label className={labelBaseClass}>Achievement</label>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Enter achievement details..."
        className={inputBaseClass}
      />
      <EditorActions onSave={() => onSave(value.trim())} onCancel={onCancel} />
    </div>
  );
};

/* ---------------- Certifications Editor ---------------- */
interface CertificationsEditorProps {
  certification: string;
  onSave: (certification: string) => void;
  onCancel: () => void;
}

export const CertificationsEditor: React.FC<CertificationsEditorProps> = ({
  certification,
  onSave,
  onCancel,
}) => {
  const [value, setValue] = useState(certification);

  return (
    <div className="mt-[16px] rounded-[8px] border border-[#e5e7eb] bg-[#f9fafb] p-[18px]">
      <label className={labelBaseClass}>Certification</label>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Enter certification details..."
        className={inputBaseClass}
      />
      <EditorActions onSave={() => onSave(value.trim())} onCancel={onCancel} />
    </div>
  );
};
