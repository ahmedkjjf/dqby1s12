import React from 'react';

interface OmeTvLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const OmeTvLogo: React.FC<OmeTvLogoProps> = ({ className = '', size = 'md' }) => {
  const getDimensions = () => {
    switch (size) {
      case 'sm':
        return { width: 48, height: 40, fontSize: 16 };
      case 'lg':
        return { width: 180, height: 140, fontSize: 44 };
      case 'xl':
        return { width: 240, height: 185, fontSize: 58 };
      case 'md':
      default:
        return { width: 120, height: 95, fontSize: 30 };
    }
  };

  const dim = getDimensions();

  return (
    <div className={`inline-flex flex-col items-center select-none ${className}`}>
      <svg
        width={dim.width}
        height={dim.height}
        viewBox="0 0 160 125"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-md"
      >
        {/* Antenna Left */}
        <line
          x1="55"
          y1="25"
          x2="30"
          y2="5"
          stroke="#E65100"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Antenna Right */}
        <line
          x1="85"
          y1="25"
          x2="110"
          y2="5"
          stroke="#E65100"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Antenna Base Cap */}
        <circle cx="70" cy="22" r="5" fill="#BF360C" />

        {/* TV Outer Orange Body */}
        <rect
          x="10"
          y="22"
          width="140"
          height="92"
          rx="22"
          fill="#F15A24"
        />

        {/* TV Feet */}
        <rect x="30" y="112" width="14" height="8" rx="4" fill="#D84315" />
        <rect x="116" y="112" width="14" height="8" rx="4" fill="#D84315" />

        {/* Inner Screen (White Rounded Box) */}
        <rect
          x="22"
          y="32"
          width="100"
          height="72"
          rx="15"
          fill="#FFFFFF"
        />

        {/* TV Knobs / Dials on Right */}
        <circle cx="134" cy="46" r="4.5" fill="#FFFFFF" />
        <circle cx="134" cy="65" r="4.5" fill="#FFFFFF" />
        <line
          x1="130"
          y1="82"
          x2="138"
          y2="82"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line
          x1="130"
          y1="88"
          x2="138"
          y2="88"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* "Ome" Text in Orange */}
        <text
          x="72"
          y="62"
          fill="#F15A24"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize="27"
          textAnchor="middle"
          letterSpacing="-0.5"
        >
          Ome
        </text>

        {/* "TV" Text in Green */}
        <text
          x="72"
          y="93"
          fill="#2BB673"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize="27"
          textAnchor="middle"
          letterSpacing="0"
        >
          TV
        </text>
      </svg>
    </div>
  );
};
