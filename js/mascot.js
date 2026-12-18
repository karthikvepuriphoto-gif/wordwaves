// Tiki the sea turtle, WordWaves' guide. Drawn as SVG so it stays sharp on iPad.
// mood: 'happy' | 'cheer' | 'sad' | 'think' | 'wave'
export function tiki(mood = 'happy', outfit = null, size = 120) {
  const arm = {
    happy: ['M30 92 q-16 4 -22 16', 'M110 92 q16 4 22 16'],
    cheer: ['M32 84 q-14 -14 -16 -32', 'M108 84 q14 -14 16 -32'],
    wave: ['M30 92 q-16 4 -22 16', 'M108 84 q14 -14 16 -32'],
    sad: ['M32 96 q-12 8 -14 20', 'M108 96 q12 8 14 20'],
    think: ['M30 92 q-16 4 -22 16', 'M108 92 q4 -16 -16 -30'],
  }[mood] || [];
  const mouth = {
    happy: '<path d="M60 58 q10 9 20 0" stroke="#173b2c" stroke-width="3" fill="none" stroke-linecap="round"/>',
    cheer: '<path d="M58 56 q12 16 24 0 z" fill="#173b2c"/><path d="M63 60 q7 6 14 0" fill="#ff8fa3"/>',
    wave: '<path d="M60 58 q10 9 20 0" stroke="#173b2c" stroke-width="3" fill="none" stroke-linecap="round"/>',
    sad: '<path d="M61 63 q9 -7 18 0" stroke="#173b2c" stroke-width="3" fill="none" stroke-linecap="round"/>',
    think: '<path d="M62 60 h16" stroke="#173b2c" stroke-width="3" stroke-linecap="round"/>',
  }[mood] || '';
  const eyes = mood === 'cheer'
    ? '<path d="M50 42 q6 -7 12 0" stroke="#173b2c" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M78 42 q6 -7 12 0" stroke="#173b2c" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
    : `<ellipse cx="56" cy="42" rx="8" ry="9.5" fill="#fff"/><ellipse cx="84" cy="42" rx="8" ry="9.5" fill="#fff"/>
       <circle cx="${mood === 'think' ? 58 : 57}" cy="${mood === 'sad' ? 45 : 43}" r="4.6" fill="#173b2c"/><circle cx="${mood === 'think' ? 86 : 85}" cy="${mood === 'sad' ? 45 : 43}" r="4.6" fill="#173b2c"/>
       <circle cx="58.5" cy="41" r="1.6" fill="#fff"/><circle cx="86.5" cy="41" r="1.6" fill="#fff"/>`;
  const brows = mood === 'sad' ? '<path d="M48 31 l12 4 M92 31 l-12 4" stroke="#173b2c" stroke-width="2.5" stroke-linecap="round"/>' : '';
  const tear = mood === 'sad' ? '<path d="M48 52 q-3 6 0 8 q3 -2 0 -8z" fill="#6cc6ff"/>' : '';
  const hats = {
    hat_party: '<path d="M70 -4 L56 22 L84 22 Z" fill="#ff6b9a"/><circle cx="70" cy="-5" r="5" fill="#ffd43b"/><path d="M60 15 h20 M63 8 h14" stroke="#fff" stroke-width="3"/>',
    hat_pirate: '<path d="M38 22 q32 -30 64 0 q-32 -8 -64 0z" fill="#212529"/><circle cx="70" cy="12" r="4" fill="#fff"/><path d="M66 9 l8 6 M74 9 l-8 6" stroke="#212529" stroke-width="1.5"/>',
    crown: '<path d="M48 22 l4 -18 l10 12 l8 -16 l8 16 l10 -12 l4 18 z" fill="#fcc419" stroke="#e67700" stroke-width="2"/><circle cx="70" cy="10" r="3" fill="#fa5252"/>',
    glasses: '<g><rect x="44" y="34" width="22" height="16" rx="6" fill="#212529"/><rect x="74" y="34" width="22" height="16" rx="6" fill="#212529"/><path d="M66 40 h8" stroke="#212529" stroke-width="3"/><path d="M48 38 l6 0" stroke="#868e96" stroke-width="2"/></g>',
    scuba: '<g><rect x="42" y="31" width="56" height="22" rx="10" fill="#4dabf7" fill-opacity=".55" stroke="#1864ab" stroke-width="3"/><path d="M98 40 q12 0 12 -24" stroke="#fd7e14" stroke-width="5" fill="none" stroke-linecap="round"/></g>',
  };
  const hat = outfit && hats[outfit] ? hats[outfit] : '';
  const over = outfit === 'glasses' || outfit === 'scuba' ? hat : '';
  const top = outfit && !over ? hat : '';
  return `<svg class="tiki tiki-${mood}" viewBox="-6 -14 152 160" width="${size}" height="${size}" role="img" aria-label="Tiki the turtle">
    <ellipse cx="70" cy="140" rx="40" ry="6" fill="#000" opacity=".08"/>
    <path class="arm" d="${arm[0]}" stroke="#7fd39b" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path class="arm arm-r" d="${arm[1]}" stroke="#7fd39b" stroke-width="13" fill="none" stroke-linecap="round"/>
    <ellipse cx="50" cy="132" rx="12" ry="8" fill="#7fd39b"/><ellipse cx="90" cy="132" rx="12" ry="8" fill="#7fd39b"/>
    <ellipse cx="70" cy="100" rx="42" ry="36" fill="#1f9e6a"/>
    <ellipse cx="70" cy="104" rx="30" ry="26" fill="#ffe8a3"/>
    <path d="M70 80 v48 M46 96 h48 M48 114 h44" stroke="#f2cf6b" stroke-width="3"/>
    <path d="M30 88 q8 -18 22 -20 M110 88 q-8 -18 -22 -20" stroke="#167a51" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="70" cy="44" r="34" fill="#8fe0aa"/>
    <circle cx="46" cy="54" r="6" fill="#ff9eb1" opacity=".6"/><circle cx="94" cy="54" r="6" fill="#ff9eb1" opacity=".6"/>
    ${top}${eyes}${brows}${tear}${mouth}${over}
  </svg>`;
}
