import React from 'react';

interface CadDiagramProps {
  projectNum: string;
  title?: string;
  variant?: 'hero' | 'card';
}

export const CadDiagram: React.FC<CadDiagramProps> = ({
  projectNum,
  title = 'CUSTOM STRUCTURAL DOSSIER',
  variant = 'card',
}) => {
  if (variant === 'hero') {
    return (
      <svg className="w-full h-full cad-svg" viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg">
        <line stroke="#8C96A5" strokeWidth="1.5" x1="40" x2="560" y1="275" y2="275" />
        <rect fill="#1E3250" height="18" stroke="#FFFFFF" strokeWidth="1.5" width="36" x="92" y="266" />
        <rect fill="#1E3250" height="18" stroke="#FFFFFF" strokeWidth="1.5" width="36" x="472" y="266" />
        <rect fill="#FFFFFF" height="198" width="8" x="106" y="68" />
        <rect fill="#FFFFFF" height="158" width="8" x="486" y="108" />
        <line stroke="#FFFFFF" strokeWidth="2" x1="90" x2="512" y1="54" y2="98" />
        <line stroke="#999999" strokeWidth="1.5" x1="110" x2="490" y1="68" y2="108" />
        <polyline
          fill="none"
          points="110,84 110,68 173,90 173,75 236,96 236,81 300,102 300,88 363,109 363,95 426,115 426,101 490,122 490,108"
          stroke="#FFFFFF"
          strokeWidth="1.2"
        />
      </svg>
    );
  }

  switch (projectNum) {
    case '11':
      return (
        <svg viewBox="0 0 600 320" className="w-full h-full cad-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="600" height="320" fill="#0C0E12" />
          <line x1="40" y1="275" x2="560" y2="275" stroke="#475569" strokeWidth="1.5" />
          <rect x="92" y="266" width="36" height="18" fill="#1E293B" stroke="#FFFFFF" strokeWidth="1.5" />
          <rect x="472" y="266" width="36" height="18" fill="#1E293B" stroke="#FFFFFF" strokeWidth="1.5" />
          <rect x="106" y="68" width="8" height="198" fill="#FFFFFF" />
          <rect x="486" y="108" width="8" height="158" fill="#FFFFFF" />
          <line x1="90" y1="54" x2="512" y2="98" stroke="#FFFFFF" strokeWidth="3" />
          <line x1="110" y1="68" x2="490" y2="108" stroke="#94A3B8" strokeWidth="2" />
          <line x1="110" y1="84" x2="490" y2="122" stroke="#94A3B8" strokeWidth="2" />
          <polyline
            points="110,84 110,68 173,90 173,75 236,96 236,81 300,102 300,88 363,109 363,95 426,115 426,101 490,122 490,108"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="1.4"
          />
          <text x="180" y="42" fill="#FFFFFF" fontFamily="JetBrains Mono" fontSize="11" fontWeight="600">
            6° MONO-SLOPE GALVALUME ROOF
          </text>
          <text x="230" y="295" fill="#94A3B8" fontFamily="JetBrains Mono" fontSize="11">
            SPAN: 32&apos;-9&quot; C/C
          </text>
        </svg>
      );
    case '10':
      return (
        <svg viewBox="0 0 600 320" className="w-full h-full cad-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="600" height="320" fill="#0C0E12" />
          <rect x="60" y="36" width="120" height="252" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
          <line x1="184" y1="36" x2="184" y2="288" stroke="#94A3B8" strokeWidth="2" />
          <line x1="360" y1="36" x2="360" y2="288" stroke="#94A3B8" strokeWidth="2" />
          <g stroke="#FFFFFF" strokeWidth="2.5">
            <line x1="180" y1="48" x2="365" y2="48" />
            <line x1="180" y1="102" x2="365" y2="102" />
            <line x1="180" y1="156" x2="365" y2="156" />
            <line x1="180" y1="210" x2="365" y2="210" />
            <line x1="180" y1="258" x2="365" y2="258" />
          </g>
          <polyline
            points="365,48 455,75 365,102 455,129 365,156 455,183 365,210 455,234 365,258 435,274 385,288"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="2.2"
          />
          <text x="180" y="24" fill="#FFFFFF" fontFamily="JetBrains Mono" fontSize="11" fontWeight="600">
            2×ISMC 150 COLS · 5 LEVELS
          </text>
        </svg>
      );
    case '09':
      return (
        <svg viewBox="0 0 600 320" className="w-full h-full cad-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="600" height="320" fill="#0C0E12" />
          <rect x="85" y="42" width="225" height="236" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2.5" />
          <line x1="85" y1="100" x2="225" y2="100" stroke="#64748B" strokeWidth="1.5" />
          <line x1="85" y1="168" x2="210" y2="168" stroke="#64748B" strokeWidth="1.5" />
          <line x1="210" y1="100" x2="210" y2="278" stroke="#64748B" strokeWidth="1.5" />
          <rect
            x="85"
            y="248"
            width="125"
            height="30"
            fill="#FFFFFF"
            fillOpacity="0.15"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          <text x="115" y="225" fill="#FFFFFF" fontFamily="JetBrains Mono" fontSize="10">
            LIVING 20&apos;-9&quot;×13&apos;-6&quot;
          </text>
          <text x="350" y="160" fill="#FFFFFF" fontFamily="JetBrains Mono" fontSize="12" fontWeight="600">
            VASTU PLANNING · G+1
          </text>
        </svg>
      );
    case '08':
      return (
        <svg viewBox="0 0 600 320" className="w-full h-full cad-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="600" height="320" fill="#0C0E12" />
          <rect x="125" y="76" width="320" height="198" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2.5" />
          <line x1="125" y1="125" x2="445" y2="125" stroke="#FFFFFF" strokeWidth="1.8" />
          <line x1="125" y1="175" x2="445" y2="175" stroke="#FFFFFF" strokeWidth="1.8" />
          <line x1="125" y1="225" x2="445" y2="225" stroke="#FFFFFF" strokeWidth="1.8" />
          <polygon points="125,76 125,52 285,36 445,52 445,76" fill="none" stroke="#FFFFFF" strokeWidth="2" />
          <text x="180" y="155" fill="#E2E8F0" fontFamily="JetBrains Mono" fontSize="11">
            2F: MAJOR OT &amp; PICU
          </text>
          <text x="180" y="255" fill="#94A3B8" fontFamily="JetBrains Mono" fontSize="11">
            GF: OPD &amp; TRIAGE
          </text>
        </svg>
      );
    case '07':
      return (
        <svg viewBox="0 0 600 320" className="w-full h-full cad-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="600" height="320" fill="#0C0E12" />
          <rect x="155" y="42" width="165" height="196" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2" />
          <polyline points="135,75 135,185 155,185" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
          <polyline points="237,65 237,225 295,225" fill="none" stroke="#CBD5E1" strokeWidth="4" />
          <rect x="125" y="248" width="60" height="30" fill="#334155" />
          <text x="130" y="268" fill="#FFF" fontFamily="JetBrains Mono" fontSize="8">
            ASSEMBLY
          </text>
          <text x="350" y="100" fill="#FFFFFF" fontFamily="JetBrains Mono" fontSize="11">
            FIRE HYDRANT RING
          </text>
          <text x="350" y="130" fill="#94A3B8" fontFamily="JetBrains Mono" fontSize="11">
            EGRESS CORRIDOR
          </text>
        </svg>
      );
    case '06':
      return (
        <svg viewBox="0 0 600 320" className="w-full h-full cad-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="600" height="320" fill="#0C0E12" />
          <rect x="65" y="65" width="230" height="175" fill="none" stroke="#475569" strokeDasharray="6 4" />
          <path d="M95 105 C95 92, 165 92, 165 105 V195 H95 Z" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M195 105 C195 92, 265 92, 265 105 V195 H195 Z" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2" />
          <polyline points="165,180 345,180 345,135 480,135" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
          <text x="108" y="152" fill="#FFF" fontFamily="JetBrains Mono" fontSize="10">
            ETHANOL
          </text>
          <text x="215" y="152" fill="#FFF" fontFamily="JetBrains Mono" fontSize="10">
            HSD
          </text>
          <text x="350" y="180" fill="#94A3B8" fontFamily="JetBrains Mono" fontSize="11">
            ROSOV VALVE &amp; PUMP
          </text>
        </svg>
      );
    case '05':
      return (
        <svg viewBox="0 0 600 320" className="w-full h-full cad-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="600" height="320" fill="#0C0E12" />
          <line x1="70" y1="82" x2="530" y2="82" stroke="#FFFFFF" strokeWidth="4" />
          <rect x="65" y="145" width="100" height="58" rx="4" fill="#1E293B" stroke="#FFFFFF" />
          <rect x="185" y="145" width="100" height="58" rx="4" fill="#1E293B" stroke="#FFFFFF" />
          <rect x="315" y="145" width="100" height="58" rx="4" fill="#1E293B" stroke="#FFFFFF" />
          <rect x="435" y="145" width="100" height="58" rx="4" fill="#1E293B" stroke="#94A3B8" />
          <text x="75" y="70" fill="#FFF" fontFamily="JetBrains Mono" fontSize="10">
            PCC BUSBAR: 415V · 1250A TPN
          </text>
          <text x="75" y="180" fill="#CBD5E1" fontFamily="JetBrains Mono" fontSize="9">
            PROCESS DBs
          </text>
          <text x="195" y="180" fill="#CBD5E1" fontFamily="JetBrains Mono" fontSize="9">
            MPDB 179kW
          </text>
        </svg>
      );
    case '04':
      return (
        <svg viewBox="0 0 600 320" className="w-full h-full cad-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="600" height="320" fill="#0C0E12" />
          <rect x="75" y="28" width="450" height="264" rx="6" fill="#1E293B" stroke="#FFFFFF" />
          <rect x="195" y="95" width="255" height="115" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          <ellipse cx="122" cy="110" rx="38" ry="18" fill="#F8FAFC" />
          <text x="93" y="113" fill="#0A0A0A" fontFamily="JetBrains Mono" fontSize="8" fontWeight="700">
            YOU ARE HERE
          </text>
          <rect x="215" y="42" width="84" height="18" fill="#475569" />
          <text x="223" y="54" fill="#FFF" fontFamily="JetBrains Mono" fontSize="8">
            EMERGENCY EXIT
          </text>
        </svg>
      );
    case '03':
      return (
        <svg viewBox="0 0 600 320" className="w-full h-full cad-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="600" height="320" fill="#0C0E12" />
          <polyline points="50,95 140,78 210,66 300,76 410,94 550,118" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
          <polyline
            points="55,275 110,275 155,205 235,245 265,200 395,188 495,252 555,245"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="2.2"
          />
          <text x="50" y="34" fill="#FFFFFF" fontFamily="JetBrains Mono" fontSize="10">
            ROAD R6 PROFILE (0–175m)
          </text>
          <text x="50" y="166" fill="#94A3B8" fontFamily="JetBrains Mono" fontSize="10">
            33 kV MONOPOLE ALIGNMENT (AP 1–7)
          </text>
        </svg>
      );
    case '02':
      return (
        <svg viewBox="0 0 600 320" className="w-full h-full cad-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="600" height="320" fill="#0C0E12" />
          <rect x="130" y="218" width="95" height="50" fill="#1E293B" stroke="#FFFFFF" strokeWidth="1.8" />
          <rect x="130" y="168" width="72" height="50" fill="#1E293B" stroke="#FFFFFF" strokeWidth="1.8" />
          <rect x="130" y="122" width="42" height="46" fill="#334155" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="415" y="68" width="40" height="90" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2" />
          <text x="55" y="34" fill="#FFFFFF" fontFamily="JetBrains Mono" fontSize="10">
            STEPPED SSM &amp; PLINTH BEAM
          </text>
          <text x="335" y="34" fill="#94A3B8" fontFamily="JetBrains Mono" fontSize="10">
            SHS 100×100 COLUMN BASE
          </text>
        </svg>
      );
    case '01':
      return (
        <svg viewBox="0 0 600 320" className="w-full h-full cad-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="600" height="320" fill="#0C0E12" />
          <polygon points="70,115 142,72 215,115" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
          <polygon points="205,115 277,64 350,115" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
          <rect x="395" y="92" width="135" height="167" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2" />
          <text x="95" y="284" fill="#CBD5E1" fontFamily="JetBrains Mono" fontSize="10">
            M.S. TRUSS SHEDS (TO 146m)
          </text>
          <text x="395" y="284" fill="#94A3B8" fontFamily="JetBrains Mono" fontSize="10">
            30 BLOCKS · 5 A0 SHEETS
          </text>
        </svg>
      );
    default: {
      const safeLabel = title.toUpperCase().slice(0, 34);
      return (
        <svg viewBox="0 0 600 320" className="w-full h-full cad-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="600" height="320" fill="#0C0E12" />
          <rect x="44" y="34" width="512" height="252" fill="none" stroke="#334155" strokeWidth="1.2" strokeDasharray="6 4" />
          <line x1="44" y1="160" x2="556" y2="160" stroke="#1E293B" strokeWidth="1" />
          <line x1="300" y1="34" x2="300" y2="286" stroke="#1E293B" strokeWidth="1" />
          <rect x="135" y="96" width="330" height="128" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2" />
          <polyline points="135,96 300,56 465,96" fill="none" stroke="#CBD5E1" strokeWidth="2" />
          <text x="300" y="152" textAnchor="middle" fill="#FFFFFF" fontFamily="JetBrains Mono" fontSize="13" fontWeight="600">
            DOSSIER #{projectNum}
          </text>
          <text x="300" y="176" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono" fontSize="10">
            {safeLabel}
          </text>
        </svg>
      );
    }
  }
};
