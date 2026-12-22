import React from 'react';

interface VoxShieldMarkProps {
  className?: string;
  tone?: 'dark' | 'light';
}

/**
 * Geometric acoustic aperture mark:
 * concentric phase arcs intersected by a single Optical Verdigris calibration axis.
 */
export const VoxShieldMark: React.FC<VoxShieldMarkProps> = ({
  className = 'w-7 h-7',
  tone = 'dark'
}) => {
  const strokeMain = tone === 'light' ? '#ECF2F1' : '#0D211F';
  const strokeAccent = tone === 'light' ? '#2DD4BF' : '#0B7A6B';

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="16" cy="16" r="13.5" stroke={strokeMain} strokeWidth="1.5" />
      <path
        d="M9.5 21.2A8.5 8.5 0 0 1 9.5 10.8"
        stroke={strokeMain}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M22.5 10.8A8.5 8.5 0 0 1 22.5 21.2"
        stroke={strokeMain}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M12.2 18.7A4.6 4.6 0 0 1 12.2 13.3"
        stroke={strokeMain}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M19.8 13.3A4.6 4.6 0 0 1 19.8 18.7"
        stroke={strokeMain}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <line
        x1="16"
        y1="4.5"
        x2="16"
        y2="27.5"
        stroke={strokeAccent}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
};
