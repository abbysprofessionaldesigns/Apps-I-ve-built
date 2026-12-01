import React from 'react';

interface TracksIllustrationProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export default function TracksIllustration({ className = '', size = 'md' }: TracksIllustrationProps) {
  // Determine dimensions based on size prop
  const dims = {
    sm: { width: 36, height: 36 },
    md: { width: 120, height: 80 },
    lg: { width: 400, height: 250 },
    xl: { width: 800, height: 450 }
  }[size];

  if (size === 'sm') {
    // A simplified, highly polished small train icon for the header logo
    return (
      <svg 
        width={dims.width} 
        height={dims.height} 
        viewBox="0 0 48 48" 
        fill="none" 
        className={`${className} overflow-visible`}
      >
        {/* Tracks */}
        <path d="M 4 44 L 44 44" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
        <path d="M 8 44 L 8 41" stroke="#D97706" strokeWidth="1.5" />
        <path d="M 16 44 L 16 41" stroke="#D97706" strokeWidth="1.5" />
        <path d="M 24 44 L 24 41" stroke="#D97706" strokeWidth="1.5" />
        <path d="M 32 44 L 32 41" stroke="#D97706" strokeWidth="1.5" />
        <path d="M 40 44 L 40 41" stroke="#D97706" strokeWidth="1.5" />
        <path d="M 6 41 C 18 41, 30 41, 42 41" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
        
        {/* Green Locomotive Body */}
        <rect x="12" y="22" width="22" height="14" rx="2" fill="#059669" />
        <rect x="26" y="14" width="10" height="14" rx="1.5" fill="#047857" />
        
        {/* Roof */}
        <path d="M 24 14 L 38 14" stroke="#064E3B" strokeWidth="2.5" strokeLinecap="round" />
        
        {/* Chimney */}
        <rect x="15" y="14" width="4" height="9" fill="#1F2937" />
        <path d="M 14 14 L 20 14" stroke="#111827" strokeWidth="2" />
        
        {/* Puff of smoke */}
        <circle cx="17" cy="9" r="3" fill="#E2E8F0" />
        <circle cx="21" cy="7" r="4.5" fill="#F1F5F9" />
        
        {/* Cab Window */}
        <rect x="29" y="17" width="5" height="6" rx="1" fill="#BAE6FD" />
        
        {/* Wheels */}
        <circle cx="16" cy="38" r="4" fill="#1F2937" stroke="#F59E0B" strokeWidth="1" />
        <circle cx="25" cy="38" r="4" fill="#1F2937" stroke="#F59E0B" strokeWidth="1" />
        <circle cx="34" cy="38" r="4" fill="#1F2937" stroke="#F59E0B" strokeWidth="1" />
        <circle cx="16" cy="38" r="1.5" fill="#FFF" />
        <circle cx="25" cy="38" r="1.5" fill="#FFF" />
        <circle cx="34" cy="38" r="1.5" fill="#FFF" />
        
        {/* Front Cowcatcher */}
        <path d="M 12 36 L 4 39 L 12 39 Z" fill="#DC2626" />
        
        {/* Golden Bell / Accent */}
        <circle cx="23" cy="20" r="1.5" fill="#F59E0B" />
      </svg>
    );
  }

  // Large illustrative SVG
  return (
    <svg 
      width="100%" 
      height="100%" 
      viewBox="0 0 800 450" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} overflow-hidden rounded-3xl select-none`}
    >
      {/* Sky Background */}
      <rect width="800" height="450" fill="url(#skyGradient)" />
      
      {/* Distant Mountains / Hills */}
      <path d="M-50 320 C 100 240, 250 280, 450 200 C 600 140, 750 180, 850 150 L 850 450 L -50 450 Z" fill="url(#hillFarGradient)" />
      <path d="M-50 350 C 150 290, 300 320, 500 240 C 650 180, 750 220, 850 200 L 850 450 L -50 450 Z" fill="url(#hillMidGradient)" />
      <path d="M-50 380 C 200 320, 350 350, 550 300 C 700 260, 800 280, 850 260 L 850 450 L -50 450 Z" fill="url(#hillCloseGradient)" />

      {/* Clouds in sky */}
      <g opacity="0.85">
        <path d="M 120 80 Q 140 60 165 70 Q 190 55 210 75 Q 230 70 240 90 L 110 90 Z" fill="#FFFFFF" />
        <path d="M 450 60 Q 470 40 495 50 Q 520 35 540 55 Q 560 50 570 70 L 440 70 Z" fill="#FFFFFF" />
        <path d="M 620 100 Q 635 85 655 92 Q 675 80 690 95 Q 705 92 712 108 L 610 108 Z" fill="#FFFFFF" opacity="0.6" />
      </g>

      {/* Distant Water Tower "Successville" */}
      <g transform="translate(620, 160)">
        {/* Water Tower Structure */}
        <line x1="-15" y1="40" x2="-10" y2="100" stroke="#475569" strokeWidth="2" />
        <line x1="15" y1="40" x2="10" y2="100" stroke="#475569" strokeWidth="2" />
        <line x1="0" y1="40" x2="0" y2="100" stroke="#475569" strokeWidth="1.5" />
        <line x1="-13" y1="70" x2="13" y2="70" stroke="#475569" strokeWidth="1" />
        <line x1="-11" y1="90" x2="11" y2="90" stroke="#475569" strokeWidth="1" />
        {/* Tower Tank */}
        <rect x="-20" y="10" width="40" height="30" rx="3" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
        <path d="M -20 10 Q 0 -5 20 10 Z" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
        {/* Label */}
        <text x="0" y="24" fill="#1E293B" fontSize="6" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle" letterSpacing="0.2">Successville</text>
      </g>

      {/* Red Barn on the Hill */}
      <g transform="translate(380, 240)">
        {/* Barn Base */}
        <rect x="-30" y="0" width="60" height="40" fill="#DC2626" stroke="#991B1B" strokeWidth="1.5" />
        {/* Barn Roof */}
        <path d="M -35 0 L 0 -22 L 35 0 Z" fill="#FEF2F2" stroke="#991B1B" strokeWidth="1.5" />
        {/* Barn Door */}
        <rect x="-12" y="12" width="24" height="28" fill="#FFF" stroke="#991B1B" strokeWidth="1" />
        <line x1="-12" y1="12" x2="12" y2="40" stroke="#991B1B" strokeWidth="1" />
        <line x1="12" y1="12" x2="-12" y2="40" stroke="#991B1B" strokeWidth="1" />
        {/* Silo */}
        <rect x="-42" y="-10" width="12" height="50" rx="2" fill="#94A3B8" stroke="#475569" strokeWidth="1" />
        <path d="M -42 -10 Q -36 -18 -30 -10 Z" fill="#64748B" stroke="#475569" strokeWidth="1" />
      </g>

      {/* Happy People Waving in Background */}
      <g transform="translate(560, 280)">
        {/* Person 1 */}
        <circle cx="-15" cy="-10" r="5" fill="#FDBA74" />
        <path d="M -15 -5 L -15 15 M -15 0 L -25 -10 M -15 0 L -5 5 M -15 15 L -20 30 M -15 15 L -10 30" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
        {/* Person 2 (Child) */}
        <circle cx="5" cy="2" r="4" fill="#FDBA74" />
        <path d="M 5 6 L 5 20 M 5 10 L -2 0 M 5 10 L 12 0 M 5 20 L 1 30 M 5 20 L 9 30" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
        {/* Person 3 */}
        <circle cx="25" cy="-15" r="5" fill="#FDBA74" />
        <path d="M 25 -10 L 25 10 M 25 -5 L 15 -15 M 25 -5 L 35 -15 M 25 10 L 20 25 M 25 10 L 30 25" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Train Tracks curving from bottom-left up to center-right */}
      <g>
        {/* Wooden Sleepers */}
        <line x1="20" y1="440" x2="160" y2="420" stroke="#78350F" strokeWidth="10" strokeLinecap="round" />
        <line x1="80" y1="410" x2="210" y2="390" stroke="#78350F" strokeWidth="9" strokeLinecap="round" />
        <line x1="140" y1="380" x2="260" y2="363" stroke="#78350F" strokeWidth="8" strokeLinecap="round" />
        <line x1="200" y1="355" x2="310" y2="340" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
        <line x1="260" y1="333" x2="360" y2="320" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
        <line x1="315" y1="315" x2="405" y2="303" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
        <line x1="365" y1="300" x2="445" y2="290" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />

        {/* Steel Rails */}
        <path d="M 50 445 C 160 415, 270 365, 395 305" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
        <path d="M 120 425 C 220 395, 310 350, 420 295" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
        <path d="M 50 443 C 160 413, 270 363, 395 303" stroke="#F1F5F9" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
        <path d="M 120 423 C 220 393, 310 348, 420 293" stroke="#F1F5F9" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
      </g>

      {/* Rustic Wooden Sign "Successville" */}
      <g transform="translate(140, 290)">
        {/* Support Post */}
        <rect x="-6" y="20" width="12" height="90" fill="#78350F" stroke="#451A03" strokeWidth="2" />
        {/* Sign Board */}
        <g transform="rotate(-3)">
          <rect x="-80" y="-20" width="160" height="46" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="3" />
          <rect x="-74" y="-14" width="148" height="34" rx="2" fill="#F59E0B" opacity="0.15" />
          {/* Text */}
          <text x="0" y="10" fill="#451A03" fontSize="20" fontWeight="900" fontFamily="sans-serif" textAnchor="middle" letterSpacing="1">Successville</text>
        </g>
      </g>

      {/* Steam train moving forward (Green Locomotive) */}
      <g transform="translate(280, 160)">
        {/* Puff of smoke coming from Chimney */}
        <g opacity="0.9" transform="translate(45, -20)">
          <circle cx="-10" cy="-30" r="15" fill="#E2E8F0" />
          <circle cx="15" cy="-45" r="22" fill="#F1F5F9" />
          <circle cx="45" cy="-60" r="30" fill="#FFFFFF" />
          <circle cx="85" cy="-75" r="38" fill="#FFFFFF" opacity="0.7" />
        </g>

        {/* Cowcatcher / Guard (Red) */}
        <path d="M 10 110 L -15 125 L 20 125 Z" fill="#DC2626" stroke="#991B1B" strokeWidth="2" />
        
        {/* Boiler (Green Cylinder) */}
        <rect x="20" y="55" width="120" height="55" rx="6" fill="#047857" stroke="#064E3B" strokeWidth="3" />
        {/* Highlights */}
        <rect x="25" y="58" width="110" height="10" rx="2" fill="#34D399" opacity="0.25" />
        {/* Boiler Bands (Gold) */}
        <rect x="45" y="53" width="6" height="59" fill="#F59E0B" />
        <rect x="85" y="53" width="6" height="59" fill="#F59E0B" />
        <rect x="125" y="53" width="6" height="59" fill="#F59E0B" />

        {/* Front Grill Box */}
        <rect x="5" y="65" width="16" height="42" fill="#1F2937" stroke="#111827" strokeWidth="2" />

        {/* Gold Bell */}
        <path d="M 105 55 L 105 45 L 115 45 L 115 55 Z" fill="#D97706" />
        <circle cx="110" cy="42" r="4" fill="#F59E0B" />

        {/* Chimney / Funnel */}
        <rect x="35" y="20" width="15" height="38" fill="#1F2937" stroke="#111827" strokeWidth="2.5" />
        <ellipse cx="42.5" cy="20" rx="9.5" ry="3" fill="#DC2626" stroke="#111827" strokeWidth="2" />

        {/* Cab (Green Box on right) */}
        <rect x="135" y="25" width="75" height="85" rx="5" fill="#047857" stroke="#064E3B" strokeWidth="3" />
        {/* Cab Roof */}
        <path d="M 125 25 L 215 25" stroke="#064E3B" strokeWidth="6" strokeLinecap="round" />

        {/* Window with Conductor Girl */}
        <rect x="150" y="40" width="35" height="38" rx="4" fill="#BAE6FD" stroke="#064E3B" strokeWidth="2" />

        {/* Conductor Girl Drawing inside Cab Window */}
        <g transform="translate(152, 42)">
          {/* Hair */}
          <circle cx="15" cy="20" r="10" fill="#78350F" />
          <path d="M 5 22 Q -3 27 -2 33" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
          <path d="M 25 22 Q 33 27 32 33" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
          {/* Face */}
          <circle cx="15" cy="18" r="8" fill="#FFEDD5" />
          {/* Eyes & Smile */}
          <circle cx="13" cy="17" r="1" fill="#1E293B" />
          <circle cx="17" cy="17" r="1" fill="#1E293B" />
          <path d="M 13 21 Q 15 24 17 21" stroke="#1E293B" strokeWidth="1" strokeLinecap="round" />
          {/* Blue striped Conductor Hat */}
          <path d="M 7 13 C 7 5, 23 5, 23 13 Z" fill="#2563EB" />
          <line x1="11" y1="6" x2="11" y2="13" stroke="#FFFFFF" strokeWidth="1" />
          <line x1="15" y1="5" x2="15" y2="13" stroke="#FFFFFF" strokeWidth="1" />
          <line x1="19" y1="6" x2="19" y2="13" stroke="#FFFFFF" strokeWidth="1" />
          <path d="M 5 13 L 25 13" stroke="#1D4ED8" strokeWidth="2" strokeLinecap="round" />
          {/* "I CAN" text on Hat */}
          <rect x="10" y="8" width="10" height="4" rx="0.5" fill="#FFFFFF" />
          <text x="15" y="11" fill="#1E3A8A" fontSize="3" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle">I CAN</text>
          {/* Body / Shirt */}
          <path d="M 8 26 C 8 26, 10 35, 22 35 C 22 35, 22 26, 22 26 Z" fill="#3B82F6" />
          <path d="M 10 26 L 10 35" stroke="#FFFFFF" strokeWidth="0.5" />
          <path d="M 14 26 L 14 35" stroke="#FFFFFF" strokeWidth="0.5" />
          <path d="M 18 26 L 18 35" stroke="#FFFFFF" strokeWidth="0.5" />
          {/* Waving Hand */}
          <circle cx="5" cy="24" r="3" fill="#FFEDD5" />
          <line x1="9" y1="28" x2="5" y2="24" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" />
        </g>

        {/* Wheels (Black with Gold centers & Red connecting rods) */}
        <g>
          {/* Wheel 1 */}
          <circle cx="45" cy="115" r="15" fill="#1F2937" stroke="#4B5563" strokeWidth="3" />
          <circle cx="45" cy="115" r="5" fill="#F59E0B" />
          {/* Wheel 2 */}
          <circle cx="85" cy="115" r="15" fill="#1F2937" stroke="#4B5563" strokeWidth="3" />
          <circle cx="85" cy="115" r="5" fill="#F59E0B" />
          {/* Wheel 3 */}
          <circle cx="125" cy="115" r="15" fill="#1F2937" stroke="#4B5563" strokeWidth="3" />
          <circle cx="125" cy="115" r="5" fill="#F59E0B" />
          {/* Cab Wheel */}
          <circle cx="175" cy="115" r="15" fill="#1F2937" stroke="#4B5563" strokeWidth="3" />
          <circle cx="175" cy="115" r="5" fill="#F59E0B" />
          
          {/* Connecting Steel Rod */}
          <line x1="45" y1="115" x2="125" y2="115" stroke="#DC2626" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="45" y1="115" x2="125" y2="115" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round" />
        </g>

        {/* Number 1218 on cab */}
        <text x="172" y="98" fill="#FEF08A" fontSize="11" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle">1218</text>
      </g>

      {/* Foreground Bush Overlay for depth */}
      <path d="M-20 450 C 40 400, 100 420, 160 450 Z" fill="#047857" opacity="0.9" />
      <path d="M 680 450 C 720 410, 780 410, 820 450 Z" fill="#047857" opacity="0.9" />

      {/* Color Gradients Definitions */}
      <defs>
        <linearGradient id="skyGradient" x1="400" y1="0" x2="400" y2="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="50%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#F0F9FF" />
        </linearGradient>
        <linearGradient id="hillFarGradient" x1="400" y1="150" x2="400" y2="450" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A7F3D0" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
        <linearGradient id="hillMidGradient" x1="400" y1="200" x2="400" y2="450" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id="hillCloseGradient" x1="400" y1="260" x2="400" y2="450" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>
    </svg>
  );
}
