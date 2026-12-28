const paths={
  search:'<circle cx="10.5" cy="10.5" r="7.25"/><path d="m16 16 5.2 5.2"/>',
  book:'<path d="M12 6c-3-2-6-2.6-10-2v15c4-.6 7 0 10 2 3-2 6-2.6 10-2V4c-4-.6-7 0-10 2v15"/>',
  pen:'<path d="M13 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-8M17 3l4 4m-1-5 2 2a1.5 1.5 0 0 1 0 2L12 16l-5 1 1-5L18 2a1.5 1.5 0 0 1 2 0Z"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 11h18m-14 4h2m3 0h2"/>',
  pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0"/><circle cx="12" cy="10" r="2.6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  chart:'<path d="M12 3a9 9 0 1 0 9 9h-9V3Z"/><path d="M15 2v7h7a8 8 0 0 0-7-7"/>',
  target:'<circle cx="11" cy="13" r="9"/><circle cx="11" cy="13" r="5"/><path d="m11 13 8-8m-2 2V4l4-3v3h3l-4 3h-3"/>',
  star:'<path d="m12 2 3 6.4 7 1-5 4.9 1.2 7L12 18l-6.2 3.3 1.2-7-5-4.9 7-1Z"/>',
  tick:'<path d="m4 12 5 5L20 6"/>',
  cross:'<path d="m6 6 12 12m0-12L6 18"/>',
  chevron:'<path d="m9 6 6 6-6 6"/>',
  flag:'<path d="M5 21V4c5-5 9 4 15-1v11c-6 5-10-4-15 1"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.1"/>',
  save:'<path d="M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-5-7 5Z"/>',
  notes:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M3 7h4m-4 5h4m-4 5h4m4-9h5m-5 4h5"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"/>',
  bulb:'<path d="M9 18h6m-5 3h4M9 15c0-3-4-3-4-8a7 7 0 0 1 14 0c0 5-4 5-4 8Z"/>'
};
const icon=(name,size=19)=>`<svg class="ico" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
const arts=[
 '<path d="M9 51h67M13 55V9" opacity=".5"/><path d="M13 51Q41-20 72 51" stroke-dasharray="3 4" stroke-width="2.4"/><path d="m13 51 17-33m-9 4 9-4 2 10M28 51q0-10-9-12"/><circle cx="44" cy="15.7" r="5.5" fill="currentColor"/><circle cx="13" cy="51" r="2.7" fill="currentColor"/>',
 '<g transform="rotate(-18 42 32)"><path d="M3 22h12M1 29h10m-6 7h7m43 5h16m-11 6h18M9 15h24l-6-4m6 4-6 4"/><circle cx="28" cy="32" r="12" fill="currentColor" fill-opacity=".2"/><circle cx="56" cy="31" r="14" fill="currentColor" fill-opacity=".08"/><path d="M20 31q1-6 7-7m19 7q1-8 9-10m6 1 4 5M45 14l3-7m-9 7-3-6"/></g>',
 '<g transform="rotate(19 42 32)"><path d="M42 3v57" stroke-dasharray="4 3"/><path d="M14 28v9a28 10 0 0 0 56 0v-9" fill="currentColor" fill-opacity=".2"/><ellipse cx="42" cy="28" rx="28" ry="10" fill="currentColor" fill-opacity=".09"/><ellipse cx="42" cy="28" rx="5" ry="2"/><path d="M42 28 66 23M22 15a20 7 0 1 1 38 1l-5-5m5 5 7-2M42 8v19"/></g>',
 '<g transform="rotate(-30 42 32)"><ellipse cx="42" cy="32" rx="38" ry="10"/><circle cx="42" cy="32" r="20" fill="currentColor" fill-opacity=".11"/><path d="M23 32h38M46 13q-16 17-5 38M35 14q-15 16-3 33M50 14q15 17 1 35M26 20q15 6 32 0M25 43q15-6 34 0"/><circle cx="74" cy="37" r="3" fill="currentColor"/></g>',
 '<path d="m16 18 34-8 18 10v28l-34 7-18-10Zm0 0 18 10 34-8M34 28v27M50 10v27L16 45m34-8 18 11" opacity=".6"/><g fill="currentColor"><circle cx="27" cy="31" r="3"/><circle cx="41" cy="19" r="3"/><circle cx="56" cy="30" r="3"/><circle cx="47" cy="45" r="3"/><circle cx="60" cy="40" r="2.5"/></g><path d="m27 31 5-8m24 7 6-5M47 45l-5-8"/>',
 '<path d="M13 7v47h60"/><path d="M22 15q8 9 31 12l12 20q-20-1-33-7Z" fill="currentColor" fill-opacity=".15"/><path d="m37 25 5-1-3-4m16 24-6 1 4 4M23 15v39m30-27v27" stroke-dasharray="3 3"/>',
 '<path d="M10 32h64M25 32C28-9 56-9 59 32M25 32q17-32 34 0M25 32q17 32 34 0M25 32c3 41 31 41 34 0"/><circle cx="24" cy="32" r="9" fill="white"/><circle cx="60" cy="32" r="9" fill="white"/><path d="M20 32h8m-4-4v8m32-4h8"/>'
];
const art=n=>`<span class="art a${n}"><svg viewBox="0 0 84 64" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${arts[n-1]}</svg></span>`;
