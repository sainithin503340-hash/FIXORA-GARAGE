import { C } from "../data/theme";

export default function CarArt() {
  return (
    <svg className="w-full h-auto" viewBox="0 0 400 220" fill="none">
      <defs>
        <linearGradient id="carBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={C.amberB} />
          <stop offset="100%" stopColor={C.amberA} />
        </linearGradient>
        <radialGradient id="carGlow" cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor={C.amberA} stopOpacity="0.35" />
          <stop offset="100%" stopColor={C.amberA} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="200" cy="150" rx="190" ry="90" fill="url(#carGlow)" />
      <ellipse cx="200" cy="185" rx="150" ry="12" fill="black" opacity="0.35" />
      <path
        d="M45,168 L45,150 C45,133 60,122 78,120 L118,116
           C130,90 150,70 178,68 L252,68
           C278,70 296,88 308,112 L338,120
           C355,123 368,133 368,150 L368,168 Z"
        fill="url(#carBody)"
      />
      <path d="M124,114 L155,74 L245,74 L288,110 L268,118 L140,118 Z" fill={C.bg} opacity="0.85" />
      <path d="M160,80 L192,80 L178,112 L138,112 Z" fill="white" opacity="0.12" />
      <rect x="205" y="118" width="3" height="46" fill={C.bg} opacity="0.5" />
      <circle cx="112" cy="168" r="34" fill="#15171B" />
      <circle cx="112" cy="168" r="15" fill={C.surfaceAlt} />
      <circle cx="112" cy="168" r="5" fill={C.amberB} />
      <circle cx="300" cy="168" r="34" fill="#15171B" />
      <circle cx="300" cy="168" r="15" fill={C.surfaceAlt} />
      <circle cx="300" cy="168" r="5" fill={C.amberB} />
      <ellipse cx="358" cy="132" rx="7" ry="10" fill="#FFE9B0" />
      <rect x="60" y="140" width="18" height="6" rx="3" fill={C.bg} opacity="0.4" />
    </svg>
  );
}
