import { C } from "../data/theme";

export default function BikeArt() {
  return (
    <svg className="w-full h-auto" viewBox="0 0 400 220" fill="none">
      <defs>
        <linearGradient id="bikeBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={C.teal} />
          <stop offset="100%" stopColor={C.tealDeep} />
        </linearGradient>
        <radialGradient id="bikeGlow" cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor={C.teal} stopOpacity="0.30" />
          <stop offset="100%" stopColor={C.teal} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="200" cy="150" rx="190" ry="90" fill="url(#bikeGlow)" />
      <ellipse cx="200" cy="188" rx="150" ry="12" fill="black" opacity="0.35" />

      <circle cx="305" cy="168" r="42" fill="#15171B" />
      <circle cx="305" cy="168" r="20" fill={C.surfaceAlt} />
      <circle cx="305" cy="168" r="6" fill={C.teal} />
      <circle cx="95" cy="168" r="42" fill="#15171B" />
      <circle cx="95" cy="168" r="20" fill={C.surfaceAlt} />
      <circle cx="95" cy="168" r="6" fill={C.teal} />

      <path d="M95,168 L138,92" stroke="url(#bikeBody)" strokeWidth="9" strokeLinecap="round" />
      <path d="M118,78 L162,74" stroke="url(#bikeBody)" strokeWidth="9" strokeLinecap="round" />
      <path d="M148,96 C168,78 210,78 232,96 C244,104 236,116 218,116 L164,116 C150,116 140,106 148,96 Z" fill="url(#bikeBody)" />
      <path d="M218,100 L272,104 C282,105 286,112 280,116 L222,116 Z" fill="#15171B" />
      <rect x="178" y="120" width="46" height="34" rx="6" fill="#15171B" />
      <circle cx="201" cy="137" r="10" fill={C.surfaceAlt} />
      <path d="M224,132 L305,168" stroke="url(#bikeBody)" strokeWidth="9" strokeLinecap="round" />
      <path d="M164,140 L95,168" stroke="url(#bikeBody)" strokeWidth="9" strokeLinecap="round" />
      <path d="M230,150 L320,158 C328,159 330,166 322,169 L232,166 Z" fill={C.surfaceAlt} />
      <circle cx="112" cy="90" r="9" fill="#FFE9B0" />
    </svg>
  );
}
