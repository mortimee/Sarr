import React from 'react';
import { IconCustomization } from '../types';

export const DEFAULT_ICON_CUSTOMIZATION: IconCustomization = {
  hueRotate: 0,
  saturation: 100,
  brightness: 100,
  flipHorizontal: false,
  rotation: 0,
  shape: 'squircle',
  badgeText: '',
  badgeColor: '#1976D2',
  badgePosition: 'bottom-right',
};

interface OpenClonerLogoProps {
  size?: number;
  className?: string;
}

/** Clean geometric overlapping dual-layer icon inspired by classic cloning utilities */
export const OpenClonerLogo: React.FC<OpenClonerLogoProps> = ({ size = 36, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="6" y="10" width="26" height="26" rx="7" fill="rgba(255,255,255,0.28)" />
    <rect x="16" y="12" width="26" height="26" rx="7" fill="#FFFFFF" />
    <path
      d="M29 19.5V30.5M23.5 25H34.5"
      stroke="#1976D2"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
  </svg>
);

export const AppGlyphSvg: React.FC<{
  iconKey: string;
  size?: number;
  svgRef?: React.Ref<SVGSVGElement>;
}> = ({ iconKey, size = 28, svgRef }) => {
  const commonProps = {
    ref: svgRef,
    width: size,
    height: size,
    viewBox: '0 0 32 32',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    'aria-hidden': true as const,
  };

  switch (iconKey) {
    case 'device-service':
      return (
        <svg {...commonProps}>
          <circle cx="16" cy="16" r="10.5" stroke="#FFFFFF" strokeWidth="1.8" strokeDasharray="3 2.2" opacity="0.8" />
          <path
            d="M16 8.2L17.9 9.8L20.3 9.4L21.1 11.7L23.3 12.7L22.9 15.1L24.4 17L22.9 18.9L23.3 21.3L21.1 22.3L20.3 24.6L17.9 24.2L16 25.8L14.1 24.2L11.7 24.6L10.9 22.3L8.7 21.3L9.1 18.9L7.6 17L9.1 15.1L8.7 12.7L10.9 11.7L11.7 9.4L14.1 9.8L16 8.2Z"
            fill="rgba(255,255,255,0.22)"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <rect x="12.5" y="13.5" width="7" height="7" rx="1.6" fill="#FFFFFF" />
          <rect x="14.4" y="15.4" width="3.2" height="3.2" rx="0.6" fill="#1565C0" />
        </svg>
      );

    case 'system-updater':
      return (
        <svg {...commonProps}>
          <circle cx="16" cy="16" r="9.5" stroke="#FFFFFF" strokeWidth="2.2" opacity="0.4" />
          <path
            d="M16 7.5A8.5 8.5 0 0 1 24.5 16M16 21V11.5M12 15.5L16 11.5L20 15.5"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'whatsapp':
      return (
        <svg {...commonProps}>
          <path
            d="M16 6.5C10.75 6.5 6.5 10.6 6.5 15.65C6.5 17.5 7.08 19.22 8.07 20.66L6.8 25.3L11.63 24.06C12.94 24.75 14.43 25.13 16 25.13C21.25 25.13 25.5 21.03 25.5 15.98C25.5 10.93 21.25 6.5 16 6.5Z"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M12.7 12.2C13 11.8 13.6 11.9 13.9 12.4L14.6 13.6C14.8 14 14.7 14.5 14.3 14.8L13.8 15.2C14.4 16.4 15.4 17.4 16.6 18L17.1 17.5C17.4 17.1 17.9 17 18.3 17.2L19.5 17.9C20 18.2 20.1 18.8 19.7 19.2C19.1 19.8 18.2 20.1 17.4 19.9C14.7 19.1 12.6 17 11.9 14.4C11.7 13.6 12 12.8 12.7 12.2Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'telegram':
      return (
        <svg {...commonProps}>
          <path
            d="M25.2 8.3L6.8 15.4C5.9 15.75 5.95 17.03 6.87 17.32L11.4 18.75L21.5 12.3L14.1 19.6L19.9 23.85C20.7 24.43 21.84 24 22.05 23.03L25.8 9.6C26 8.75 25.95 8 25.2 8.3Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'instagram':
      return (
        <svg {...commonProps}>
          <rect x="7" y="7" width="18" height="18" rx="5.2" stroke="#FFFFFF" strokeWidth="2.3" />
          <circle cx="16" cy="16" r="4.3" stroke="#FFFFFF" strokeWidth="2.3" />
          <circle cx="21.4" cy="10.7" r="1.35" fill="#FFFFFF" />
        </svg>
      );

    case 'spotify':
      return (
        <svg {...commonProps}>
          <path
            d="M8.5 12.2C13.6 10.6 19.6 11 24 13.4M9.6 16.4C13.9 15.1 18.7 15.4 22.4 17.4M10.8 20.4C14.2 19.4 17.8 19.6 20.8 21.2"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'discord':
      return (
        <svg {...commonProps}>
          <path
            d="M9.6 10.4C11.4 9.5 13.4 9.1 15.9 9.1C18.4 9.1 20.6 9.5 22.4 10.4L24.5 18.8C23.1 20.2 21.2 21.1 19.4 21.5L18.4 19.8C16.8 20.2 15.2 20.2 13.6 19.8L12.6 21.5C10.8 21.1 8.9 20.2 7.5 18.8L9.6 10.4Z"
            fill="#FFFFFF"
          />
          <circle cx="13" cy="15.3" r="1.6" fill="#3C45A5" />
          <circle cx="19" cy="15.3" r="1.6" fill="#3C45A5" />
        </svg>
      );

    case 'reddit':
      return (
        <svg {...commonProps}>
          <ellipse cx="16" cy="18.2" rx="8.2" ry="5.6" fill="#FFFFFF" />
          <circle cx="7.4" cy="15.5" r="2.1" fill="#FFFFFF" />
          <circle cx="24.6" cy="15.5" r="2.1" fill="#FFFFFF" />
          <path d="M16 12.6L17.4 8.2L21.5 9.2" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="22.8" cy="9.4" r="1.6" fill="#FFFFFF" />
          <circle cx="13" cy="17.5" r="1.3" fill="#FF4500" />
          <circle cx="19" cy="17.5" r="1.3" fill="#FF4500" />
          <path d="M13 20.6C14.8 21.8 17.2 21.8 19 20.6" stroke="#FF4500" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'youtube':
      return (
        <svg {...commonProps}>
          <rect x="6" y="9.5" width="20" height="13" rx="4" fill="#FFFFFF" />
          <path d="M13.8 12.9L19.6 16L13.8 19.1V12.9Z" fill="#D50000" />
        </svg>
      );

    case 'chrome':
      return (
        <svg {...commonProps}>
          <circle cx="16" cy="16" r="9.2" stroke="#FFFFFF" strokeWidth="2.3" />
          <circle cx="16" cy="16" r="4" fill="#FFFFFF" />
          <path d="M16 12H24.6M12.5 18L8.2 10.6M19.5 18L15.2 25.1" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );

    case 'maps':
      return (
        <svg {...commonProps}>
          <path
            d="M16 6.5C11.9 6.5 8.6 9.8 8.6 13.9C8.6 19.4 16 25.8 16 25.8C16 25.8 23.4 19.4 23.4 13.9C23.4 9.8 20.1 6.5 16 6.5Z"
            fill="#FFFFFF"
          />
          <circle cx="16" cy="13.8" r="3.1" fill="#1E8E3E" />
        </svg>
      );

    case 'gmail':
      return (
        <svg {...commonProps}>
          <rect x="6" y="9" width="20" height="14" rx="2.6" stroke="#FFFFFF" strokeWidth="2.2" />
          <path d="M7.5 10.5L16 16.8L24.5 10.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'signal':
      return (
        <svg {...commonProps}>
          <circle cx="16" cy="16" r="9.5" stroke="#FFFFFF" strokeWidth="1.9" strokeDasharray="3.2 2.4" />
          <path
            d="M16 9.5C12.2 9.5 9.2 12.4 9.2 16C9.2 17.5 9.7 18.9 10.6 20L9.8 22.8L12.7 22C13.7 22.5 14.8 22.7 16 22.7C19.8 22.7 22.8 19.7 22.8 16C22.8 12.4 19.8 9.5 16 9.5Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'slack':
      return (
        <svg {...commonProps}>
          <path d="M12.5 9V23M19.5 9V23M9 12.5H23M9 19.5H23" stroke="#FFFFFF" strokeWidth="2.9" strokeLinecap="round" />
        </svg>
      );

    case 'tiktok':
      return (
        <svg {...commonProps}>
          <path
            d="M18.2 7.5V19.2C18.2 21.5 16.4 23.3 14.1 23.3C11.9 23.3 10.1 21.5 10.1 19.3C10.1 17 11.9 15.2 14.2 15.2"
            stroke="#FFFFFF"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path d="M18.2 7.8C18.9 10.6 20.9 12.5 23.6 12.8" stroke="#26C6DA" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'notes':
      return (
        <svg {...commonProps}>
          <rect x="8" y="6.5" width="16" height="19" rx="2.5" fill="#FFFFFF" />
          <path d="M11.5 12H20.5M11.5 16H20.5M11.5 20H17" stroke="#F57F17" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'calculator':
      return (
        <svg {...commonProps}>
          <rect x="8" y="6.5" width="16" height="19" rx="2.6" stroke="#FFFFFF" strokeWidth="2.1" />
          <rect x="11" y="9.5" width="10" height="4" rx="1" fill="#FFFFFF" />
          <circle cx="12.2" cy="17.2" r="1.3" fill="#FFFFFF" />
          <circle cx="16" cy="17.2" r="1.3" fill="#FFFFFF" />
          <circle cx="19.8" cy="17.2" r="1.3" fill="#FFFFFF" />
          <circle cx="12.2" cy="21.4" r="1.3" fill="#FFFFFF" />
          <circle cx="16" cy="21.4" r="1.3" fill="#FFFFFF" />
          <circle cx="19.8" cy="21.4" r="1.3" fill="#FFFFFF" />
        </svg>
      );

    default:
      return (
        <svg {...commonProps}>
          <rect x="8" y="8" width="16" height="16" rx="4" stroke="#FFFFFF" strokeWidth="2.2" />
          <path d="M16 12V20M12 16H20" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
  }
};

interface AppIconProps {
  iconKey: string;
  primaryColor: string;
  secondaryColor: string;
  size?: number;
  customization?: IconCustomization;
  svgRef?: React.Ref<SVGSVGElement>;
  className?: string;
}

export const AppIcon: React.FC<AppIconProps> = ({
  iconKey,
  primaryColor,
  secondaryColor,
  size = 44,
  customization,
  svgRef,
  className = '',
}) => {
  const c = customization || DEFAULT_ICON_CUSTOMIZATION;

  const shapeClass =
    c.shape === 'circle'
      ? 'rounded-full'
      : c.shape === 'squircle'
      ? 'rounded-[24%]'
      : 'rounded-[16%]';

  const badgePosClass =
    c.badgePosition === 'top-right'
      ? '-top-1 -right-1'
      : c.badgePosition === 'bottom-left'
      ? '-bottom-1 -left-1'
      : c.badgePosition === 'top-left'
      ? '-top-1 -left-1'
      : '-bottom-1 -right-1';

  const filterValue = `hue-rotate(${c.hueRotate}deg) saturate(${c.saturation}%) brightness(${c.brightness}%)`;
  const transformValue = `rotate(${c.rotation}deg) scaleX(${c.flipHorizontal ? -1 : 1})`;
  const glyphSize = Math.round(size * 0.64);
  const badgeText = c.badgeText.trim().slice(0, 5).toUpperCase();
  const badgeSize = Math.max(18, Math.round(size * 0.42));

  return (
    <div
      className={`relative shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <div
        className={`w-full h-full flex items-center justify-center overflow-hidden shadow-sm transition-transform duration-150 ${shapeClass}`}
        style={{
          background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
          filter: filterValue,
          transform: transformValue,
        }}
      >
        <AppGlyphSvg iconKey={iconKey} size={glyphSize} svgRef={svgRef} />
      </div>
      {badgeText && (
        <span
          className={`absolute flex items-center justify-center rounded-full border-2 border-white dark:border-[#1E1E1E] text-white font-bold shadow-sm leading-none tracking-tight ${badgePosClass}`}
          style={{
            backgroundColor: c.badgeColor,
            minWidth: badgeSize,
            height: badgeSize,
            paddingLeft: badgeText.length > 1 ? 4 : 0,
            paddingRight: badgeText.length > 1 ? 4 : 0,
            fontSize: Math.max(9, Math.round(size * (badgeText.length > 2 ? 0.17 : 0.22))),
          }}
        >
          {badgeText}
        </span>
      )}
    </div>
  );
};
