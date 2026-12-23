import type { ReactNode } from 'react';

// Small, original diagrams of each project's actual workflow or output.
// All share the same artboard and palette so they read as a collection.
const mint = '#8ee0c5';
const peach = '#f6b896';
const lilac = '#bca9f5';
const ink = '#27364a';
const paper = '#e8e8f2';

const artwork: Record<string, ReactNode> = {
  'ui-refinement-skill': <>
    <rect x="8" y="11" width="60" height="49" rx="4" fill={ink} stroke={lilac} />
    <path d="M8 20H68" stroke={lilac} />
    <circle cx="14" cy="16" r="1.8" fill={peach} />
    <path d="M15 28H44M15 34H36" stroke={paper} strokeWidth="3.5" />
    <rect x="15" y="43" width="26" height="8" rx="2" fill={peach} />
    <rect x="48" y="27" width="13" height="25" rx="2" fill={mint} opacity=".7" />
    <path d="M44 31L76 17M38 47L76 39" stroke={peach} strokeDasharray="2 2" />
    <rect x="75" y="8" width="28" height="56" rx="4" fill="#37425a" stroke={peach} />
    {[19, 33, 47].map(y => <g key={y}><path d={`M80 ${y}l3 3 5 -6`} stroke={mint} strokeWidth="2" fill="none" /><path d={`M91 ${y}h7`} stroke={paper} strokeWidth="2" /></g>)}
  </>,
  capstone: <>
    <rect x="8" y="9" width="94" height="54" rx="5" fill={ink} stroke="#7f9fc9" />
    <path d="M8 21H102" stroke="#7f9fc9" />
    <path d="M16 15h9m-4.5 -4.5v9" stroke={mint} strokeWidth="2" />
    <text x="32" y="17" fontSize="7" fill={paper}>ASSESSMENTS</text>
    {[29, 40, 51].map((y, i) => <g key={y}><rect x="15" y={y} width="7" height="7" rx="1" fill={i === 2 ? peach : mint} /><path d={`M17 ${y + 3}l2 2 3 -4`} stroke={ink} fill="none" /><path d={`M28 ${y + 3}h23`} stroke={paper} strokeWidth="2" /></g>)}
    <rect x="62" y="27" width="33" height="29" rx="2" stroke={lilac} fill="none" />
    <path d="M62 35H95M73 35V56M84 35V56M62 45H95" stroke={lilac} opacity=".7" />
    <rect x="74" y="36" width="9" height="8" rx="1" fill={mint} />
    <rect x="85" y="46" width="9" height="9" rx="1" fill={peach} />
  </>,
  'mcs-crypto': <>
    <rect x="7" y="12" width="96" height="48" rx="5" fill={ink} stroke={lilac} />
    <text x="16" y="27" fontSize="10" fill={paper}>HELLO</text>
    <text x="74" y="27" fontSize="9" fill={mint}>RSA</text>
    <path d="M17 35H93m-6 -5 6 5 -6 5" stroke={peach} strokeWidth="2" fill="none" />
    <text x="15" y="51" fontSize="10" letterSpacing="1.5" fill={lilac}>A8 3F 9C</text>
  </>,
  'density-classification': <>
    <path d="M12 9v49h89" stroke="#8795ad" fill="none" />
    <path d="M13 57C22 56 23 18 36 18S50 57 68 57Z" fill={mint} fillOpacity=".22" stroke={mint} strokeWidth="2" />
    <path d="M40 57C54 56 57 25 71 25S84 56 99 57Z" fill={peach} fillOpacity=".23" stroke={peach} strokeWidth="2" />
    <path d="M55 12V58" stroke={paper} strokeDasharray="3 3" />
    <text x="32" y="14" fill={mint} fontSize="10">0</text><text x="68" y="21" fill={peach} fontSize="10">1</text>
  </>,
  'property-management': <>
    <rect x="8" y="10" width="94" height="52" rx="4" fill={ink} stroke={mint} />
    <rect x="9" y="11" width="92" height="13" rx="3" fill="#357d6b" />
    <text x="15" y="20" fontSize="8" fill={paper}>RENT ROLL</text>
    <path d="M8 35H102M8 48H102M49 24V62M77 24V62" stroke="#62768b" />
    {[30, 42, 55].map((y, i) => <g key={y}><path d={`M15 ${y + 1}v-4l5 -4 5 4v4z`} fill={paper} /><path d={`M30 ${y}h12M55 ${y}h15`} stroke={paper} strokeWidth="2" /><rect x="83" y={y - 4} width="12" height="7" rx="2" fill={i === 1 ? peach : mint} /></g>)}
  </>,
  'mcs-mnist': <>
    <rect x="8" y="12" width="44" height="48" rx="3" fill="#101827" stroke={lilac} />
    {[1, 2, 3, 4, 5, 6, 7].map(i => <path key={i} d={`M${8 + i * 5.5} 12V60M8 ${12 + i * 6}H52`} stroke="#34435a" strokeWidth=".6" />)}
    <path d="M19 22H40L25 50" stroke={paper} strokeWidth="5" strokeLinecap="square" fill="none" />
    <path d="M56 36H66m-4 -4 4 4 -4 4" stroke={peach} fill="none" strokeWidth="2" />
    <rect x="70" y="15" width="32" height="42" rx="4" fill={ink} stroke={mint} />
    <text x="86" y="43" fill={mint} fontSize="29" textAnchor="middle" fontWeight="700">7</text>
  </>,
  'mcs-matching': <>
    <text x="9" y="10" fontSize="7" fill={paper}>RESIDENT</text><text x="73" y="10" fontSize="7" fill={paper}>HOSPITAL</text>
    <path d="M28 23L82 39M28 40L82 57M28 57L82 23" stroke={mint} strokeWidth="2" fill="none" />
    <path d="M28 23L82 23M28 40L82 39" stroke={peach} strokeDasharray="3 3" opacity=".75" />
    {[23, 40, 57].map((y, i) => <g key={y}><circle cx="20" cy={y} r="8" fill={ink} stroke={lilac} /><text x="20" y={y + 3} fontSize="8" textAnchor="middle" fill={paper}>{String.fromCharCode(65 + i)}</text><rect x="82" y={y - 8} width="17" height="16" rx="3" fill={ink} stroke={mint} /><text x="90.5" y={y + 3} fontSize="8" textAnchor="middle" fill={paper}>{i + 1}</text></g>)}
  </>,
  'mcs-lexer': <>
    <rect x="8" y="10" width="94" height="22" rx="4" fill={ink} stroke={mint} />
    <text x="15" y="24" fontSize="10" fontFamily="monospace" fill={paper}><tspan fill={lilac}>if</tspan> x &gt; <tspan fill={peach}>42</tspan></text>
    <path d="M17.5 32V43M42.5 32V43M67.5 32V43M92.5 32V43" stroke="#71849c" strokeDasharray="2 2" />
    {[{ x: 6, label: 'KEY', color: lilac }, { x: 31, label: 'ID', color: mint }, { x: 56, label: 'OP', color: paper }, { x: 81, label: 'NUM', color: peach }].map(({ x, label, color }) => <g key={label}><rect x={x} y="43" width="23" height="17" rx="3" fill={color} /><text x={x + 11.5} y="54" textAnchor="middle" fontSize="7" fontWeight="700" fill={ink}>{label}</text></g>)}
  </>,
  'mcs-sdn': <>
    <rect x="36" y="7" width="38" height="16" rx="3" fill={ink} stroke={lilac} />
    <text x="55" y="17" fontSize="7" fill={paper} textAnchor="middle">RULES</text>
    <path d="M55 23V33M8 37H38M72 37H102M55 49V64" stroke="#8297b9" strokeWidth="2" />
    <rect x="38" y="29" width="34" height="21" rx="4" fill={ink} stroke={paper} />
    <path d="M44 36H66M44 43H66" stroke={mint} strokeWidth="2" />
    <path d="M10 37H33m-5 -4 5 4 -5 4M75 37H99m-5 -4 5 4 -5 4" stroke={mint} strokeWidth="2" fill="none" />
    <path d="M50 57l10 10m0 -10 -10 10" stroke={peach} strokeWidth="2.6" />
  </>,
  'ants-sphere': <>
    <circle cx="55" cy="36" r="30" fill="#243a50" stroke="#86b6d6" />
    <ellipse cx="55" cy="36" rx="16" ry="30" fill="none" stroke="#57778c" />
    <ellipse cx="55" cy="36" rx="30" ry="12" fill="none" stroke="#57778c" />
    <path d="M30 20Q44 42 80 50M66 8Q43 22 44 61" stroke="#57778c" fill="none" />
    <path d="M34 47l12 -8 -6 -10 15 2 7 12 12 -6 -5 -14" stroke={peach} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M45 14l7 9 7 -3 10 10 12 -5" stroke={mint} strokeWidth="2" fill="none" />
    <circle cx="69" cy="23" r="3" fill={peach} /><circle cx="81" cy="25" r="3" fill={mint} />
    <circle cx="12" cy="15" r="1" fill={paper} /><circle cx="96" cy="54" r="1.5" fill={paper} />
  </>,
};

export function MoreProjectVisual({ id, image }: { id: string; image?: string }) {
  return (
    <span className="projects-more-visual" aria-hidden="true">
      {artwork[id] ? (
        <svg viewBox="0 0 110 72" xmlns="http://www.w3.org/2000/svg" fontFamily="system-ui, sans-serif">
          <rect width="110" height="72" fill="#182536" />
          {artwork[id]}
        </svg>
      ) : image ? <img src={image} alt="" loading="lazy" /> : null}
    </span>
  );
}
