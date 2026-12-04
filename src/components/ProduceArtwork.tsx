import type { ArtworkKey } from '../types';

interface ProduceArtworkProps {
  artwork: ArtworkKey;
  className?: string;
}

export function ProduceArtwork({ artwork, className = 'w-full h-full' }: ProduceArtworkProps) {
  switch (artwork) {
    case 'tomato':
      return (
        <svg viewBox="0 0 240 180" className={className} role="img" aria-label="Vine-ripened red tomatoes illustration">
          <defs>
            <radialGradient id="tomGrad" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#F87171" />
              <stop offset="48%" stopColor="#DC2626" />
              <stop offset="100%" stopColor="#991B1B" />
            </radialGradient>
            <radialGradient id="tomGrad2" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="55%" stopColor="#B91C1C" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </radialGradient>
          </defs>
          <rect width="240" height="180" fill="#F4F1EA" />
          <ellipse cx="122" cy="146" rx="68" ry="12" fill="#E2DDD2" />
          <circle cx="92" cy="100" r="42" fill="url(#tomGrad2)" />
          <ellipse cx="78" cy="83" rx="11" ry="6" transform="rotate(-24 78 83)" fill="#FECACA" opacity="0.55" />
          <circle cx="144" cy="104" r="46" fill="url(#tomGrad)" />
          <ellipse cx="128" cy="84" rx="13" ry="7" transform="rotate(-22 128 84)" fill="#FEE2E2" opacity="0.6" />
          <path d="M144 58 C144 45 152 38 164 36" stroke="#166534" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <path d="M144 58 L131 49 L140 60 L127 65 L143 63 L156 69 L149 59 L161 52 Z" fill="#15803D" />
          <path d="M92 59 L82 51 L89 61 L78 65 L91 63 L102 68 L97 59 L106 53 Z" fill="#166534" />
        </svg>
      );
    case 'spinach':
      return (
        <svg viewBox="0 0 240 180" className={className} role="img" aria-label="Organic baby spinach leaves illustration">
          <defs>
            <linearGradient id="spLeaf1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22C55E" />
              <stop offset="100%" stopColor="#14532D" />
            </linearGradient>
            <linearGradient id="spLeaf2" x1="0%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor="#4ADE80" />
              <stop offset="100%" stopColor="#166534" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="#EFF4EE" />
          <ellipse cx="120" cy="148" rx="64" ry="11" fill="#DCE5DA" />
          <path d="M105 138 C64 115 58 64 96 42 C125 60 128 110 105 138 Z" fill="url(#spLeaf1)" />
          <path d="M103 134 C94 102 91 75 96 48" stroke="#86EFAC" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.7" />
          <path d="M134 136 C176 116 184 66 146 40 C116 62 114 108 134 136 Z" fill="url(#spLeaf1)" />
          <path d="M135 132 C143 100 147 72 145 46" stroke="#86EFAC" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.7" />
          <path d="M120 140 C86 110 88 52 120 28 C152 52 154 110 120 140 Z" fill="url(#spLeaf2)" />
          <path d="M120 146 L120 38" stroke="#DCFCE7" strokeWidth="2.8" strokeLinecap="round" opacity="0.75" />
          <path d="M120 98 L104 82 M120 76 L136 62 M120 116 L135 102" stroke="#DCFCE7" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
    case 'broccoli':
      return (
        <svg viewBox="0 0 240 180" className={className} role="img" aria-label="Fresh green broccoli florets illustration">
          <rect width="240" height="180" fill="#EFF4EE" />
          <ellipse cx="120" cy="150" rx="56" ry="10" fill="#D9E2D7" />
          <path d="M106 96 L98 144 C98 148 110 151 120 151 C130 151 142 148 142 144 L134 96 Z" fill="#65A30D" />
          <path d="M114 102 L111 144" stroke="#BEF264" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
          <circle cx="88" cy="84" r="28" fill="#15803D" />
          <circle cx="152" cy="84" r="28" fill="#166534" />
          <circle cx="120" cy="64" r="34" fill="#15803D" />
          <circle cx="102" cy="68" r="22" fill="#22C55E" />
          <circle cx="138" cy="70" r="21" fill="#16A34A" />
          <circle cx="120" cy="86" r="24" fill="#22C55E" />
          <circle cx="96" cy="61" r="5" fill="#86EFAC" opacity="0.55" />
          <circle cx="124" cy="48" r="6" fill="#86EFAC" opacity="0.55" />
          <circle cx="144" cy="66" r="5" fill="#86EFAC" opacity="0.45" />
        </svg>
      );
    case 'carrot':
      return (
        <svg viewBox="0 0 240 180" className={className} role="img" aria-label="Sweet red carrots illustration">
          <defs>
            <linearGradient id="carGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FB923C" />
              <stop offset="60%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#9A3412" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="#F5F2EB" />
          <ellipse cx="120" cy="148" rx="68" ry="10" fill="#E4DDD0" />
          <g transform="rotate(-18 120 100)">
            <path d="M168 62 C188 46 200 50 198 60 M168 62 C190 60 202 72 190 78 M168 62 C182 34 196 36 188 48" stroke="#15803D" strokeWidth="5" strokeLinecap="round" fill="none" />
            <path d="M58 118 C54 114 55 107 62 104 L160 50 C172 45 180 56 176 68 L166 78 L66 122 C61 124 60 120 58 118 Z" fill="url(#carGrad)" />
            <path d="M138 66 L146 78 M112 80 L118 92 M88 94 L93 104" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
          </g>
          <g transform="rotate(-4 128 114)">
            <path d="M174 88 C192 78 202 84 198 92 M174 88 C194 92 202 102 192 105" stroke="#166534" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <path d="M74 134 C70 130 71 124 78 122 L168 78 C178 74 185 84 181 95 L79 138 Z" fill="url(#carGrad)" />
          </g>
        </svg>
      );
    case 'onion':
      return (
        <svg viewBox="0 0 240 180" className={className} role="img" aria-label="Lasalgaon red onions illustration">
          <defs>
            <radialGradient id="oniGrad" cx="35%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#EC4899" />
              <stop offset="55%" stopColor="#9D174D" />
              <stop offset="100%" stopColor="#500724" />
            </radialGradient>
          </defs>
          <rect width="240" height="180" fill="#F5F0F2" />
          <ellipse cx="120" cy="148" rx="64" ry="10" fill="#E3D7DC" />
          <path d="M96 68 C70 76 64 114 82 134 C94 146 116 144 124 130 C134 112 126 78 106 68 L104 54 L98 54 Z" fill="#831843" />
          <path d="M134 54 C102 68 96 114 116 138 C132 152 158 150 170 134 C186 112 176 70 144 54 L141 36 L136 36 Z" fill="url(#oniGrad)" />
          <path d="M138 56 C126 84 126 116 138 144 M140 56 C154 84 156 116 144 144" stroke="#FBCFE8" strokeWidth="1.8" fill="none" opacity="0.4" />
        </svg>
      );
    case 'mango':
      return (
        <svg viewBox="0 0 240 180" className={className} role="img" aria-label="Ratnagiri Alphonso mangoes illustration">
          <defs>
            <linearGradient id="manGrad" x1="15%" y1="10%" x2="85%" y2="95%">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="55%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="#FAF5E9" />
          <ellipse cx="122" cy="148" rx="66" ry="11" fill="#E8DEC7" />
          <path d="M132 42 C154 28 176 34 184 52 C164 56 146 54 132 42 Z" fill="#15803D" />
          <path d="M126 44 C156 44 176 74 166 112 C158 140 124 150 96 142 C72 135 66 108 78 82 C88 58 106 44 126 44 Z" fill="url(#manGrad)" />
          <ellipse cx="104" cy="76" rx="14" ry="8" transform="rotate(-32 104 76)" fill="#FEF9C3" opacity="0.6" />
          <path d="M124 44 L128 32" stroke="#713F12" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'pomegranate':
      return (
        <svg viewBox="0 0 240 180" className={className} role="img" aria-label="Bhagwa pomegranates illustration">
          <defs>
            <radialGradient id="pomGrad" cx="35%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="55%" stopColor="#BE123C" />
              <stop offset="100%" stopColor="#881337" />
            </radialGradient>
          </defs>
          <rect width="240" height="180" fill="#F7F0F1" />
          <ellipse cx="120" cy="148" rx="60" ry="10" fill="#E4D6D9" />
          <path d="M108 46 L112 32 L120 40 L128 32 L132 46 Z" fill="#9F1239" />
          <circle cx="120" cy="98" r="48" fill="url(#pomGrad)" />
          <ellipse cx="102" cy="78" rx="13" ry="7" transform="rotate(-28 102 78)" fill="#FFE4E6" opacity="0.5" />
          <circle cx="152" cy="118" r="24" fill="#FFF1F2" stroke="#BE123C" strokeWidth="4" />
          <circle cx="146" cy="112" r="4.5" fill="#E11D48" />
          <circle cx="156" cy="111" r="4.5" fill="#BE123C" />
          <circle cx="148" cy="123" r="4.5" fill="#9F1239" />
          <circle cx="159" cy="122" r="4.5" fill="#E11D48" />
          <circle cx="152" cy="117" r="4" fill="#FB7185" />
        </svg>
      );
    case 'banana':
      return (
        <svg viewBox="0 0 240 180" className={className} role="img" aria-label="Jalgaon Yelakki bananas illustration">
          <rect width="240" height="180" fill="#FAF7EB" />
          <ellipse cx="122" cy="148" rx="64" ry="10" fill="#E7E0C9" />
          <path d="M74 114 C96 144 150 142 174 96 C182 82 176 62 166 54 C162 84 128 118 74 114 Z" fill="#EAB308" />
          <path d="M62 96 C88 134 146 132 170 82 C176 68 170 50 160 44 C156 74 120 108 62 96 Z" fill="#FACC15" />
          <path d="M160 44 L170 36 L176 42 L166 52 Z" fill="#713F12" />
          <path d="M98 106 C126 112 152 96 164 68" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.7" />
        </svg>
      );
    case 'moong_dal':
      return (
        <svg viewBox="0 0 240 180" className={className} role="img" aria-label="Unpolished green moong dal bowl illustration">
          <rect width="240" height="180" fill="#F1F4EE" />
          <ellipse cx="120" cy="146" rx="64" ry="11" fill="#DCE2D7" />
          <path d="M62 94 C62 134 86 146 120 146 C154 146 178 134 178 94 Z" fill="#16422A" />
          <ellipse cx="120" cy="94" rx="58" ry="18" fill="#1E5637" />
          <ellipse cx="120" cy="92" rx="50" ry="14" fill="#65A30D" />
          {[
            [92, 92], [104, 86], [116, 94], [128, 86], [140, 92], [150, 96],
            [98, 98], [112, 84], [124, 96], [136, 84], [146, 88], [108, 96], [132, 95],
          ].map(([cx, cy], idx) => (
            <ellipse key={idx} cx={cx} cy={cy} rx="6" ry="3.8" fill={idx % 2 === 0 ? '#4D7C0F' : '#84CC16'} />
          ))}
        </svg>
      );
    case 'basmati':
      return (
        <svg viewBox="0 0 240 180" className={className} role="img" aria-label="Indrayani heritage rice grain bowl illustration">
          <rect width="240" height="180" fill="#F4F3EE" />
          <ellipse cx="120" cy="146" rx="64" ry="10" fill="#DFDDD2" />
          <path d="M62 96 C62 134 86 146 120 146 C154 146 178 134 178 96 Z" fill="#78350F" />
          <ellipse cx="120" cy="96" rx="58" ry="18" fill="#92400E" />
          <path d="M74 94 C86 64 154 64 166 94 C150 106 90 106 74 94 Z" fill="#FFFBEB" />
          {[
            [96, 86, 20], [112, 80, -14], [128, 82, 24], [142, 88, -18],
            [106, 92, -8], [122, 90, 12], [136, 94, -22], [118, 74, 8],
          ].map(([x, y, rot], idx) => (
            <ellipse key={idx} cx={x} cy={y} rx="7" ry="2.2" transform={`rotate(${rot} ${x} ${y})`} fill="#E7E5E4" />
          ))}
        </svg>
      );
    case 'quinoa':
      return (
        <svg viewBox="0 0 240 180" className={className} role="img" aria-label="Organic white quinoa bowl illustration">
          <rect width="240" height="180" fill="#F5F3EE" />
          <ellipse cx="120" cy="146" rx="64" ry="10" fill="#E0DDD3" />
          <path d="M64 96 C64 134 88 146 120 146 C152 146 176 134 176 96 Z" fill="#374151" />
          <ellipse cx="120" cy="96" rx="56" ry="17" fill="#4B5563" />
          <path d="M76 94 C90 66 150 66 164 94 C146 106 94 106 76 94 Z" fill="#FDE68A" />
          {[
            [96, 88], [106, 82], [116, 78], [128, 82], [140, 88],
            [102, 94], [114, 90], [126, 92], [138, 94], [122, 84],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="3.4" fill={idx % 2 === 0 ? '#D97706' : '#FEF3C7'} />
          ))}
        </svg>
      );
    case 'turmeric':
      return (
        <svg viewBox="0 0 240 180" className={className} role="img" aria-label="Sangli high-curcumin turmeric powder illustration">
          <rect width="240" height="180" fill="#FAF4E6" />
          <ellipse cx="120" cy="146" rx="66" ry="11" fill="#E8DCC2" />
          <path d="M64 102 C64 134 88 146 120 146 C152 146 176 134 176 102 Z" fill="#292524" />
          <path d="M74 102 L120 56 L166 102 C148 114 92 114 74 102 Z" fill="#D97706" />
          <path d="M88 102 L120 66 L152 102 Z" fill="#F59E0B" />
          <ellipse cx="174" cy="130" rx="22" ry="8" transform="rotate(-15 174 130)" fill="#B45309" />
          <ellipse cx="174" cy="130" rx="18" ry="5" transform="rotate(-15 174 130)" fill="#F59E0B" />
        </svg>
      );
    case 'ginger':
      return (
        <svg viewBox="0 0 240 180" className={className} role="img" aria-label="Fresh Satara ginger root illustration">
          <rect width="240" height="180" fill="#F5F2EA" />
          <ellipse cx="120" cy="148" rx="64" ry="10" fill="#E1D9C8" />
          <path d="M72 116 C64 102 74 86 90 88 C94 72 110 64 122 76 C132 58 156 58 160 76 C176 74 184 92 172 106 C178 122 162 136 144 130 C130 140 104 140 94 128 C82 132 74 124 72 116 Z" fill="#D6A96E" />
          <path d="M90 100 C108 98 124 104 142 98 M102 118 C118 116 134 118 152 112" stroke="#9A6B36" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.65" />
          <circle cx="166" cy="96" r="9" fill="#FEF3C7" stroke="#B48349" strokeWidth="2" />
        </svg>
      );
    case 'a2_milk':
      return (
        <svg viewBox="0 0 240 180" className={className} role="img" aria-label="Gir cow A2 glass milk bottle illustration">
          <rect width="240" height="180" fill="#EFF3F1" />
          <ellipse cx="120" cy="150" rx="52" ry="9" fill="#D5DFDA" />
          <path d="M104 38 L136 38 L136 56 L152 80 L152 142 C152 147 146 150 138 150 L102 150 C94 150 88 147 88 142 L88 80 L104 56 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
          <rect x="102" y="28" width="36" height="12" rx="3" fill="#16422A" />
          <rect x="92" y="94" width="56" height="32" rx="4" fill="#16422A" />
          <text x="120" y="114" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">A2 GIR</text>
          <path d="M98 68 L98 136" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 'paneer':
      return (
        <svg viewBox="0 0 240 180" className={className} role="img" aria-label="Artisanal farm malai paneer cubes illustration">
          <rect width="240" height="180" fill="#F2F4F0" />
          <ellipse cx="120" cy="148" rx="66" ry="10" fill="#DCE1D8" />
          <polygon points="74,98 122,78 168,98 120,118" fill="#FFFDF7" stroke="#E5E0D5" strokeWidth="2" />
          <polygon points="74,98 120,118 120,146 74,126" fill="#F3EFE4" stroke="#E5E0D5" strokeWidth="2" />
          <polygon points="168,98 120,118 120,146 168,126" fill="#EAE4D5" stroke="#E5E0D5" strokeWidth="2" />
          <polygon points="108,64 142,50 174,64 140,78" fill="#FFFFFF" stroke="#E5E0D5" strokeWidth="2" />
          <polygon points="108,64 140,78 140,100 108,86" fill="#F7F4EB" stroke="#E5E0D5" strokeWidth="2" />
          <polygon points="174,64 140,78 140,100 174,86" fill="#EBE5D8" stroke="#E5E0D5" strokeWidth="2" />
          <path d="M88 76 C94 64 108 62 114 70 C104 78 94 78 88 76 Z" fill="#15803D" />
        </svg>
      );
    case 'almonds':
      return (
        <svg viewBox="0 0 240 180" className={className} role="img" aria-label="Kashmir Mamra raw almonds illustration">
          <rect width="240" height="180" fill="#F5F1EB" />
          <ellipse cx="120" cy="148" rx="64" ry="10" fill="#E3D9CA" />
          <g transform="rotate(-24 96 104)">
            <path d="M96 66 C116 84 118 120 96 138 C74 120 76 84 96 66 Z" fill="#92400E" />
            <path d="M96 76 C106 90 106 116 96 130" stroke="#D97706" strokeWidth="2" fill="none" opacity="0.55" />
          </g>
          <g transform="rotate(20 144 104)">
            <path d="M144 64 C166 84 166 122 144 140 C122 122 122 84 144 64 Z" fill="#B45309" />
            <path d="M144 74 C154 90 154 116 144 132 M138 82 C142 98 142 114 138 126" stroke="#F59E0B" strokeWidth="2" fill="none" opacity="0.5" />
          </g>
          <g transform="rotate(2 120 110)">
            <path d="M120 74 C138 92 138 124 120 142 C102 124 102 92 120 74 Z" fill="#78350F" />
          </g>
        </svg>
      );
  }
}
