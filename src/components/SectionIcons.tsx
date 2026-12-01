import React from 'react';

interface IconProps {
  className?: string;
}

export const HomeOutlineIcon: React.FC<IconProps> = ({ className = 'w-[18px] h-[18px]' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.65"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M3 10.5L12 3l9 7.5" />
    <path d="M5.5 8.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V8.5" />
    <path d="M9.5 21v-6.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V21" />
  </svg>
);

export const LocationPinIcon: React.FC<IconProps> = ({ className = 'w-[16px] h-[16px]' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0Z" />
    <circle cx="12" cy="10" r="2.75" />
  </svg>
);

export const MailOutlineIcon: React.FC<IconProps> = ({ className = 'w-[16px] h-[16px]' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3.5 7 8.5 6 8.5-6" />
  </svg>
);

export const PhoneOutlineIcon: React.FC<IconProps> = ({ className = 'w-[16px] h-[16px]' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" />
  </svg>
);

export const VerifiedCheckIcon: React.FC<IconProps> = ({ className = 'w-[15px] h-[15px]' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-label="Verified"
  >
    <circle cx="12" cy="12" r="9.5" />
    <path d="m8.5 12.2 2.3 2.3 4.8-5" />
  </svg>
);

export const AboutSectionIcon: React.FC<IconProps> = ({ className = 'w-[22px] h-[22px]' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.65"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {/* Person silhouette */}
    <circle cx="9.5" cy="7.5" r="3.2" />
    <path d="M3.5 19.5c0-3.2 2.7-5.5 6-5.5 1.3 0 2.5.4 3.5 1" />
    {/* Info circle badge */}
    <circle cx="17.5" cy="17" r="3.5" />
    <path d="M17.5 16.5v2" />
    <circle cx="17.5" cy="15" r="0.3" fill="currentColor" />
  </svg>
);

export const ExperienceSectionIcon: React.FC<IconProps> = ({ className = 'w-[22px] h-[22px]' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.65"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M8.5 7V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2" />
    <path d="M9 7v13" />
    <path d="M15 7v13" />
  </svg>
);

export const EducationSectionIcon: React.FC<IconProps> = ({ className = 'w-[22px] h-[22px]' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.65"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M3 9.5L12 4l9 5.5H3Z" />
    <path d="M5.5 9.5v8" />
    <path d="M9.8 9.5v8" />
    <path d="M14.2 9.5v8" />
    <path d="M18.5 9.5v8" />
    <path d="M3.5 17.5h17" />
    <path d="M2.5 20.5h19" />
  </svg>
);

export const KeySkillsSectionIcon: React.FC<IconProps> = ({ className = 'w-[22px] h-[22px]' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.65"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {/* Star */}
    <path d="M10.5 7.2 12.4 11l4.2.6-3 3 .7 4.2-3.8-2-3.8 2 .7-4.2-3-3 4.2-.6 1.9-3.8Z" />
    {/* Sparkle rays above star */}
    <path d="M13 3.5l-.6 2" />
    <path d="M16.8 4.2l-1.5 1.8" />
    <path d="M19.5 7l-2 .8" />
  </svg>
);

export const CoinsStackIcon: React.FC<IconProps> = ({ className = 'w-[22px] h-[22px]' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.65"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {/* Left stacked coins */}
    <ellipse cx="9" cy="6.5" rx="5.5" ry="2.2" />
    <path d="M3.5 6.5v3.5c0 1.2 2.46 2.2 5.5 2.2s5.5-1 5.5-2.2V6.5" />
    <path d="M3.5 10v3.5c0 1.2 2.46 2.2 5.5 2.2s5.5-1 5.5-2.2V10" />
    <path d="M3.5 13.5V17c0 1.2 2.46 2.2 5.5 2.2.8 0 1.56-.07 2.25-.2" />
    {/* Right coin badge */}
    <circle cx="16.5" cy="15.5" r="4.5" />
    <path d="M16.5 13.5v4" />
    <path d="M15 15h3" />
  </svg>
);

export const CertificationSectionIcon: React.FC<IconProps> = ({ className = 'w-[22px] h-[22px]' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.65"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {/* Certificate outline */}
    <path d="M12.5 17H4.5a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 4.5 4h12A1.5 1.5 0 0 1 18 5.5v4" />
    <path d="M6.5 8h8" />
    <path d="M6.5 11.5h5.5" />
    {/* Small trophy at bottom-right */}
    <path d="M15.5 12.5h5v2.2a2.5 2.5 0 0 1-5 0v-2.2Z" />
    <path d="M18 17.2V20" />
    <path d="M16 20h4" />
  </svg>
);
