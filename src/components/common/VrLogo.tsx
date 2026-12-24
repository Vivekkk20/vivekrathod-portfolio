import React from 'react';

interface VrLogoProps {
  className?: string;
  dataVrLogo?: boolean;
  style?: React.CSSProperties;
}

export const VrLogo: React.FC<VrLogoProps> = ({ className = 'st-logo', dataVrLogo, style }) => (
  <svg
    className={className}
    data-vr-logo={dataVrLogo ? 'true' : undefined}
    style={style}
    viewBox="-190 -190 380 380"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <g className="st-rim">
      <path strokeWidth="7" d="M0 -137L119 -68.5V68.5L0 137 -119 68.5V-68.5Z" />
      <path strokeWidth="3" d="M0 -121L105 -60.5V60.5L0 121 -105 60.5V-60.5Z" />
      <path transform="rotate(0)" strokeWidth="4" d="M-22 -137L0 -150 22 -137M0 -150V-166" />
      <path transform="rotate(60)" strokeWidth="4" d="M-22 -137L0 -150 22 -137M0 -150V-166" />
      <path transform="rotate(120)" strokeWidth="4" d="M-22 -137L0 -150 22 -137M0 -150V-166" />
      <path transform="rotate(180)" strokeWidth="4" d="M-22 -137L0 -150 22 -137M0 -150V-166" />
      <path transform="rotate(240)" strokeWidth="4" d="M-22 -137L0 -150 22 -137M0 -150V-166" />
      <path transform="rotate(300)" strokeWidth="4" d="M-22 -137L0 -150 22 -137M0 -150V-166" />
    </g>
    <path strokeWidth="15" d="M-83 -40L-43 43 2 -40H53C92 -40 92 6 54 6H14L-5 43M44 6L78 43" />
  </svg>
);
