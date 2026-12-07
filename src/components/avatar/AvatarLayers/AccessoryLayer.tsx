import React from 'react';
import { AccessoryId } from '../avatarOptions';

interface Props {
  accessory: AccessoryId;
}

export const AccessoryLayer: React.FC<Props> = ({ accessory }) => {
  switch (accessory) {
    case 'regularGlasses':
      return (
        <g fill="none" stroke="#2D3158" strokeWidth="2.6">
          <rect x="83" y="99" width="31" height="19" rx="5" fill="#FFFFFF" fillOpacity="0.24" />
          <rect x="126" y="99" width="31" height="19" rx="5" fill="#FFFFFF" fillOpacity="0.24" />
          <path d="M114 107 Q120 104 126 107" />
          <line x1="76" y1="106" x2="83" y2="106" />
          <line x1="157" y1="106" x2="164" y2="106" />
        </g>
      );
    case 'roundGlasses':
      return (
        <g fill="none" stroke="#3E2720" strokeWidth="2.3">
          <circle cx="99" cy="108" r="14" fill="#FFFFFF" fillOpacity="0.15" />
          <circle cx="141" cy="108" r="14" fill="#FFFFFF" fillOpacity="0.15" />
          <path d="M113 107 Q120 103 127 107" />
          <line x1="76" y1="106" x2="85" y2="107" />
          <line x1="155" y1="107" x2="164" y2="106" />
        </g>
      );
    case 'sunglasses':
      return (
        <g>
          <rect x="82" y="98" width="33" height="20" rx="6" fill="#17152F" stroke="#17152F" strokeWidth="2" />
          <rect x="125" y="98" width="33" height="20" rx="6" fill="#17152F" stroke="#17152F" strokeWidth="2" />
          <path d="M115 104 L125 104" stroke="#17152F" strokeWidth="2.8" />
          <line x1="87" y1="102" x2="96" y2="112" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
          <line x1="130" y1="102" x2="139" y2="112" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
        </g>
      );
    case 'earrings':
      return (
        <g fill="#E9A23B" stroke="#17152F" strokeWidth="1.5">
          <circle cx="71" cy="126" r="4" />
          <circle cx="169" cy="126" r="4" />
        </g>
      );
    case 'cap':
      return (
        <g>
          <path
            d="M72 80 C74 52, 95 40, 120 40 C145 40, 166 52, 168 80 Z"
            fill="#5146E5"
            stroke="#17152F"
            strokeWidth="2.4"
          />
          {/* Cap brim */}
          <path
            d="M70 80 Q120 68 176 82 Q140 88 70 80 Z"
            fill="#3B32B8"
            stroke="#17152F"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="120" cy="41" r="3" fill="#3B32B8" stroke="#17152F" strokeWidth="1.5" />
        </g>
      );
    case 'headphones':
      return (
        <g>
          <path
            d="M68 106 C68 58, 92 40, 120 40 C148 40, 172 58, 172 106"
            fill="none"
            stroke="#17152F"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M68 106 C68 58, 92 40, 120 40 C148 40, 172 58, 172 106"
            fill="none"
            stroke="#5146E5"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <rect x="59" y="96" width="14" height="32" rx="7" fill="#17152F" stroke="#FFFFFF" strokeWidth="1.5" />
          <rect x="167" y="96" width="14" height="32" rx="7" fill="#17152F" stroke="#FFFFFF" strokeWidth="1.5" />
        </g>
      );
    case 'headsetMic':
      return (
        <g>
          <path
            d="M69 104 C69 58, 93 42, 120 42 C147 42, 171 58, 171 104"
            fill="none"
            stroke="#334155"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <rect x="61" y="98" width="12" height="28" rx="6" fill="#17152F" stroke="#5146E5" strokeWidth="1.8" />
          <rect x="167" y="98" width="12" height="28" rx="6" fill="#17152F" stroke="#5146E5" strokeWidth="1.8" />
          {/* Boom mic arm */}
          <path d="M68 122 Q78 139 105 140" fill="none" stroke="#17152F" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="103" y="137" width="8" height="5" rx="2.5" fill="#5146E5" stroke="#17152F" strokeWidth="1.3" />
        </g>
      );
    default:
      return null;
  }
};
