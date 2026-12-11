// ==================== DUOLINGO-STYLE ANIMATED SVG GREEN OWL MASCOT ====================
window.DuoMascot = {
  render(mood = 'idle', size = 110, accessories = []) {
    const acc = new Set(accessories || []);
    const animCls =
      mood === 'jump' ? 'mascot-jump' :
      mood === 'shock' ? 'mascot-shock' :
      mood === 'happy' ? 'mascot-happy' : 'mascot-idle';

    // Eye shapes by mood
    let eyesSvg = '';
    if (mood === 'happy' || mood === 'jump') {
      eyesSvg = `
        <path d="M35 55 Q43 45 51 55" fill="none" stroke="#1F2937" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M69 55 Q77 45 85 55" fill="none" stroke="#1F2937" stroke-width="4.5" stroke-linecap="round"/>
      `;
    } else if (mood === 'shock') {
      eyesSvg = `
        <circle cx="43" cy="54" r="6" fill="#1F2937"/>
        <circle cx="77" cy="54" r="6" fill="#1F2937"/>
        <circle cx="45" cy="52" r="2.2" fill="#FFFFFF"/>
        <circle cx="79" cy="52" r="2.2" fill="#FFFFFF"/>
      `;
    } else if (mood === 'sleep') {
      eyesSvg = `
        <path d="M35 56 Q43 62 51 56" fill="none" stroke="#1F2937" stroke-width="4" stroke-linecap="round"/>
        <path d="M69 56 Q77 62 85 56" fill="none" stroke="#1F2937" stroke-width="4" stroke-linecap="round"/>
        <text x="92" y="34" font-size="14" font-weight="900" fill="#1CB0F6">Z</text>
        <text x="102" y="23" font-size="11" font-weight="900" fill="#1CB0F6">z</text>
      `;
    } else {
      eyesSvg = `
        <circle cx="43" cy="54" r="8.5" fill="#1F2937"/>
        <circle cx="77" cy="54" r="8.5" fill="#1F2937"/>
        <circle cx="46" cy="51" r="3" fill="#FFFFFF"/>
        <circle cx="80" cy="51" r="3" fill="#FFFFFF"/>
      `;
    }

    // Accessories
    const crownSvg = acc.has('crown') ? `
      <path d="M40 24 L45 9 L60 19 L75 9 L80 24 Z" fill="#FFC800" stroke="#E5A400" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="45" cy="9" r="3" fill="#FF4B4B"/>
      <circle cx="60" cy="14" r="3" fill="#1CB0F6"/>
      <circle cx="75" cy="9" r="3" fill="#FF4B4B"/>
    ` : '';

    const gradCapSvg = acc.has('grad-cap') ? `
      <polygon points="60,5 94,18 60,30 26,18" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>
      <path d="M40 23 L40 31 Q60 37 80 31 L80 23" fill="#334155"/>
      <line x1="90" y1="19" x2="95" y2="34" stroke="#FFC800" stroke-width="3" stroke-linecap="round"/>
      <circle cx="95" cy="35" r="3.5" fill="#FFC800"/>
    ` : '';

    const sunglassesSvg = acc.has('sunglasses') ? `
      <rect x="27" y="44" width="30" height="19" rx="6" fill="#0F172A" fill-opacity="0.88" stroke="#FFC800" stroke-width="2.5"/>
      <rect x="63" y="44" width="30" height="19" rx="6" fill="#0F172A" fill-opacity="0.88" stroke="#FFC800" stroke-width="2.5"/>
      <line x1="57" y1="52" x2="63" y2="52" stroke="#FFC800" stroke-width="3"/>
      <line x1="33" y1="49" x2="40" y2="56" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="69" y1="49" x2="76" y2="56" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="2.5" stroke-linecap="round"/>
    ` : '';

    const scarfSvg = acc.has('scarf') ? `
      <path d="M29 82 Q60 95 91 82 L88 94 Q60 106 32 94 Z" fill="#FF4B4B" stroke="#D92D20" stroke-width="2"/>
      <path d="M72 91 L82 110 L92 106 L84 88 Z" fill="#FF4B4B" stroke="#D92D20" stroke-width="2"/>
      <line x1="40" y1="88" x2="80" y2="88" stroke="#FFC800" stroke-width="2.5" stroke-dasharray="5 5"/>
    ` : '';

    const wingLeft = mood === 'jump' || mood === 'happy'
      ? 'M22 72 Q4 52 14 40 Q26 48 27 68 Z'
      : 'M24 68 Q10 78 16 95 Q27 92 28 76 Z';
    const wingRight = mood === 'jump' || mood === 'happy'
      ? 'M98 72 Q116 52 106 40 Q94 48 93 68 Z'
      : 'M96 68 Q110 78 104 95 Q93 92 92 76 Z';

    return `
      <svg class="duo-mascot ${animCls}" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">
        <!-- Feet -->
        <ellipse cx="45" cy="108" rx="10" ry="6" fill="#FF9600"/>
        <ellipse cx="75" cy="108" rx="10" ry="6" fill="#FF9600"/>
        <!-- Wings -->
        <path d="${wingLeft}" fill="#46A302"/>
        <path d="${wingRight}" fill="#46A302"/>
        <!-- Body -->
        <rect x="22" y="24" width="76" height="84" rx="38" fill="#58CC02"/>
        <!-- Ear tufts -->
        <path d="M27 36 L20 20 L40 27 Z" fill="#58CC02"/>
        <path d="M93 36 L100 20 L80 27 Z" fill="#58CC02"/>
        <!-- Belly feathers -->
        <ellipse cx="60" cy="84" rx="25" ry="18" fill="#89E219"/>
        <path d="M47 80 Q52 86 57 80 M63 80 Q68 86 73 80 M55 90 Q60 96 65 90" fill="none" stroke="#58CC02" stroke-width="3" stroke-linecap="round"/>
        <!-- Eye masks -->
        <circle cx="43" cy="54" r="18" fill="#89E219"/>
        <circle cx="77" cy="54" r="18" fill="#89E219"/>
        <circle cx="43" cy="54" r="14.5" fill="#FFFFFF"/>
        <circle cx="77" cy="54" r="14.5" fill="#FFFFFF"/>
        ${eyesSvg}
        <!-- Cheeks -->
        <ellipse cx="29" cy="66" rx="5.5" ry="3.2" fill="#FF86D0" opacity="0.55"/>
        <ellipse cx="91" cy="66" rx="5.5" ry="3.2" fill="#FF86D0" opacity="0.55"/>
        <!-- Beak -->
        <path d="M52 63 Q60 58 68 63 L60 75 Z" fill="#FFC800" stroke="#E5A400" stroke-width="1.5" stroke-linejoin="round"/>
        ${scarfSvg}
        ${sunglassesSvg}
        ${crownSvg}
        ${gradCapSvg}
      </svg>
    `;
  },

  phrases: {
    correct: [
      'Đỉnh của chóp luôn!',
      'Chính xác tuyệt đối!',
      'Quá mượt, giữ phong độ nhé!',
      '10 điểm không có nhưng!',
      'Nhanh như chớp, chuẩn không cần chỉnh!'
    ],
    wrong: [
      'Hơi tiếc một chút, xem kỹ lời giải nhé!',
      'Không sao đâu, cuối bài mình phục thù câu này!',
      'Sai một lần nhớ mãi tới ngày thi!'
    ],
    combo: [
      'Chuỗi trả lời đúng cực cháy!',
      'Phong độ thi đại học 9+ đây rồi!',
      'Không ai cản nổi em yêu lúc này!'
    ]
  },

  randomPhrase(type) {
    const arr = this.phrases[type] || this.phrases.correct;
    return arr[Math.floor(Math.random() * arr.length)];
  }
};
