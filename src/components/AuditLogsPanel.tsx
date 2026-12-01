import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Clock, History, User } from 'lucide-react';
import { AuditLogEntry, EDITOR_PRESETS } from '../types/candidate';

interface EditorSelectorProps {
  value: string;
  onChange: (editor: string) => void;
  compact?: boolean;
}

export const EditorSelector: React.FC<EditorSelectorProps> = ({
  value,
  onChange,
  compact = false,
}) => {
  const isPreset = (EDITOR_PRESETS as readonly string[]).includes(value);
  const [customMode, setCustomMode] = useState(!isPreset);
  const [customDraft, setCustomDraft] = useState(isPreset ? '' : value);

  const handleSelectChange = (next: string) => {
    if (next === '__custom__') {
      setCustomMode(true);
      setCustomDraft(value);
    } else {
      setCustomMode(false);
      onChange(next);
    }
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-[6px]">
      <span className="inline-flex items-center gap-[4px] text-[12px] font-medium text-[#4b5563]">
        <User className="h-[13px] w-[13px] text-[#0078b4]" aria-hidden="true" />
        <span>Editing as:</span>
      </span>

      {customMode ? (
        <div className="inline-flex items-center gap-[4px]">
          <input
            type="text"
            value={customDraft}
            onChange={(e) => {
              setCustomDraft(e.target.value);
              if (e.target.value.trim()) {
                onChange(e.target.value.trim());
              }
            }}
            placeholder="Enter editor name"
            aria-label="Custom editor name"
            className={`rounded-[6px] border border-[#d1d5db] bg-white px-[9px] text-[#111827] focus:border-[#0078b4] focus:outline-none ${
              compact ? 'py-[4px] text-[12px] w-[150px]' : 'py-[5px] text-[12.5px] w-[185px]'
            }`}
          />
          <button
            type="button"
            onClick={() => {
              setCustomMode(false);
              if (!customDraft.trim()) {
                onChange(EDITOR_PRESETS[0]);
              }
            }}
            className="rounded-[5px] border border-[#d1d5db] bg-white px-[7px] py-[4px] text-[11.5px] text-[#4b5563] hover:text-[#111827] cursor-pointer"
          >
            Presets
          </button>
        </div>
      ) : (
        <select
          value={isPreset ? value : '__custom__'}
          onChange={(e) => handleSelectChange(e.target.value)}
          aria-label="Select editor identity"
          className={`rounded-[6px] border border-[#d1d5db] bg-white px-[9px] text-[#111827] focus:border-[#0078b4] focus:outline-none cursor-pointer ${
            compact ? 'py-[4px] text-[12px] max-w-[195px]' : 'py-[5px] text-[12.5px] max-w-[240px]'
          }`}
        >
          {EDITOR_PRESETS.map((preset) => (
            <option key={preset} value={preset}>
              {preset}
            </option>
          ))}
          <option value="__custom__">Custom name...</option>
        </select>
      )}
    </div>
  );
};

function formatAuditDateTime(iso: string): { date: string; time: string } {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return { date: iso, time: '' };
  }
  return {
    date: parsed.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    time: parsed.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
  };
}

interface AuditLogsPanelProps {
  logs: AuditLogEntry[];
  currentEditor: string;
  onChangeEditor: (editor: string) => void;
}

export const AuditLogsPanel: React.FC<AuditLogsPanelProps> = ({
  logs,
  currentEditor,
  onChangeEditor,
}) => {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div>
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-[14px] pb-[20px] border-b border-[#e5e7eb]">
        <div className="flex items-center gap-[10px]">
          <History className="h-[21px] w-[21px] text-[#0078b4] shrink-0" aria-hidden="true" />
          <div>
            <h2 className="text-[16.5px] font-semibold text-[#1f2937]">Audit Logs</h2>
          </div>
        </div>

        <EditorSelector value={currentEditor} onChange={onChangeEditor} />
      </div>

      {/* Logs Content */}
      {logs.length === 0 ? (
        <div className="mt-[22px] rounded-[8px] border border-dashed border-[#d1d5db] bg-[#f9fafb] px-[20px] py-[32px] text-center">
          <p className="text-[14px] font-medium text-[#374151]">No audit logs recorded yet</p>
          <p className="mt-[4px] text-[12.5px] text-[#6b7280]">
            Changes saved through Full Edit will appear here with date, time, and editor.
          </p>
        </div>
      ) : (
        <div className="mt-[20px] space-y-[10px]">
          {logs.map((entry) => {
            const { date, time } = formatAuditDateTime(entry.editedAt);
            const isExpanded = expandedIds.has(entry.id);
            return (
              <div
                key={entry.id}
                className="overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-white"
              >
                {/* Collapsed / Expandable Summary Bar (Date, Time & Actor only) */}
                <button
                  type="button"
                  onClick={() => toggleExpand(entry.id)}
                  aria-expanded={isExpanded}
                  className={`flex w-full flex-wrap items-center justify-between gap-[10px] bg-[#f8fafc] px-[16px] py-[12px] text-left hover:bg-[#f1f5f9] transition-colors cursor-pointer ${
                    isExpanded ? 'border-b border-[#e5e7eb]' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-x-[20px] gap-y-[6px] text-[12.5px]">
                    <span className="inline-flex items-center gap-[6px] font-semibold text-[#111827] tabular-nums">
                      <Clock className="h-[14px] w-[14px] text-[#0078b4]" aria-hidden="true" />
                      <span>{date}</span>
                      {time && <span className="font-normal text-[#4b5563]">at {time}</span>}
                    </span>

                    <span className="inline-flex items-center gap-[6px] text-[#374151]">
                      <User className="h-[14px] w-[14px] text-[#6b7280]" aria-hidden="true" />
                      <span className="text-[#6b7280]">Edited by:</span>
                      <span className="font-semibold text-[#111827]">{entry.editedBy}</span>
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-[4px] text-[12px] font-medium text-[#0078b4] shrink-0">
                    <span>{isExpanded ? 'Hide changes' : 'View changes'}</span>
                    {isExpanded ? (
                      <ChevronDown className="h-[15px] w-[15px]" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-[15px] w-[15px]" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {/* Expanded Field Changes Table */}
                {isExpanded && (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-[13px]">
                      <thead>
                        <tr className="border-b border-[#e5e7eb] bg-[#ffffff] text-[11.5px] font-semibold uppercase tracking-[0.03em] text-[#6b7280]">
                          <th className="w-[22%] px-[16px] py-[9px]">Field</th>
                          <th className="w-[39%] px-[16px] py-[9px]">Previous Info</th>
                          <th className="w-[39%] px-[16px] py-[9px]">New Info</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f1f5f9]">
                        {entry.changes.map((change, idx) => (
                          <tr key={`${entry.id}-${change.field}-${idx}`} className="align-top">
                            <td className="px-[16px] py-[11px] font-semibold text-[#1f2937]">
                              {change.field}
                            </td>
                            <td className="px-[16px] py-[11px]">
                              <div className="rounded-[5px] border border-[#fee2e2] bg-[#fef2f2]/70 px-[10px] py-[6px] text-[12.5px] leading-[1.5] text-[#7f1d1d] whitespace-pre-line break-words">
                                {change.previousValue}
                              </div>
                            </td>
                            <td className="px-[16px] py-[11px]">
                              <div className="rounded-[5px] border border-[#bbf7d0] bg-[#f0fdf4]/80 px-[10px] py-[6px] text-[12.5px] leading-[1.5] text-[#14532d] whitespace-pre-line break-words">
                                {change.newValue}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
