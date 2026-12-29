/* Things from the shore, drawn as small ink sketches on a 64 grid. */
(function () {
  const I = {
    button: '<circle cx="32" cy="32" r="21"/><circle cx="32" cy="32" r="17.5"/><path d="M32 21v22M27 26h10M22 36c2 6 6 8 10 8s8-2 10-8M22 36l-1 4M42 36l1 4"/><circle cx="32" cy="19.500" r="2.200"/>',
    tin: '<path d="M16 24h32v28H16zM14 18h36v6H14zM22 18c0-4 20-4 20 0"/><path d="M24 33h16M24 38h16M27 43h10"/>',
    boat: '<path d="M8 38h48L46 51H18zM20 38l12-22 12 22M32 16v22M8 38l12 0M44 38h12"/>',
    house: '<path d="M10 10h44v44H10zM14 14h36v32H14z"/><path d="M22 42V29l10-8 10 8v13zM30 42v-7h5v7M25 32h3M37 32h3M17 42V24M17 24c-3-1-3-5 0-6 3 1 3 5 0 6"/>',
    candle: '<path d="M24 34c0-3 16-3 16 0v15H24zM18 49h28c0 5-28 5-28 0zM32 32v-5M32 27c-5-4 0-9 0-13 4 5 5 9 0 13zM40 36c3 1 3 6 2 9"/>',
    buttons: '<ellipse cx="32" cy="23" rx="20" ry="7"/><path d="M12 23v22c0 9 40 9 40 0V23"/><circle cx="25" cy="22" r="3"/><circle cx="34" cy="24" r="3"/><circle cx="41" cy="21" r="2.500"/><path d="M44 33c3 0 4 5 1 6"/>',
    tide: '<path d="M18 10h28v44H18zM22 10v44M27 18h14M27 24h14M27 30c2-3 5-3 7 0s5 3 7 0M27 36h9M27 41h14M27 46h7"/>',
    spoon: '<path d="M22 12c-7 2-9 13-3 18 5 4 12 1 13-6 1-8-4-14-10-12zM29 30l17 22M27 31l15 22c2 2 5 0 4-2"/>',
    scarf: '<path d="M18 14c8 7 20 7 28 0l3 8c-10 8-24 8-34 0zM36 27l4 25H30l-2-24M30 47h10M32 52v4M35 52v4M38 52v4M29 34h9M29 40h10"/>',
    key: '<path d="M10 46h44v6H10zM18 46v-8h8v8M22 38l26-7M44 32v8M41 40h6v6h-6z"/><ellipse cx="49" cy="28" rx="7" ry="3"/><path d="M22 38v-5"/>',
    orange: '<circle cx="32" cy="35" r="18"/><path d="M32 17c0-3 1-5 3-7M35 12c5-3 10-1 12 2-4 3-9 2-12-2M24 28h.1M22 37h.1M30 45h.1M41 42h.1M43 32h.1M35 27h.1M33 37h.1"/>',
    children: '<path d="M10 10h44v44H10zM14 14h36v32H14z"/><path d="M14 39h36M18 39v7M30 39v7M44 39v7"/><circle cx="26" cy="23" r="3"/><path d="M26 26v8M26 34l-3 5M26 34l3 5M22 30h8"/><circle cx="39" cy="29" r="3"/><path d="M38 32l-3 7h7zM44 38l3-1M47 39l3-1"/>',
    watch: '<circle cx="32" cy="37" r="18"/><circle cx="32" cy="37" r="14.500"/><path d="M29 19v-5h6v5"/><circle cx="32" cy="11" r="3.500"/><path d="M32 25v3M32 46v3M20 37h3M41 37h3"/><circle cx="32" cy="37" r="1.200"/>',
    forms: '<path d="M14 18h34v34H14zM17 18v-4h34v34h-3M20 25h22M20 32h22M20 39h22M20 46h12"/>',
    wire: '<path d="M9 18h46v28H9zM24 18v28M40 18v28M13 26h7M13 31h7M28 26h8M28 31h8M28 36h5M44 26h7M44 31h5"/>',
    spectacles: '<circle cx="20" cy="35" r="10"/><circle cx="44" cy="35" r="10"/><path d="M30 34c1-2 3-2 4 0M10 33l-4-9M54 33l4-9M15 31l4-4M39 31l4-4"/>',
    seeds: '<path d="M20 16h24l4 36H16zM20 16l12 9 12-9M16 52l10-16M48 52L38 36"/><circle cx="28" cy="43" r="2"/><circle cx="34" cy="46" r="2"/><circle cx="35" cy="39" r="2"/>',
    knight: '<path d="M20 52h26M22 52c0-6 3-8 4-12h15c1 4 3 6 3 12M26 40c0-8 8-9 7-15-4 4-8 5-12 5-3 0-4-4-2-6l9-10 1-5 4 4c10 2 13 14 8 27M29 20h.1"/>',
    page: '<path d="M16 8h26l8 8v40H16zM42 8v8h8M22 22h20M22 28h22M22 34h18M22 40h21M34 48c3-3 4 2 6 0s3 0 5-1"/>',
    ironkey: '<circle cx="20" cy="22" r="10"/><circle cx="20" cy="22" r="5.500"/><path d="M27 29l24 24M43 45l5-5 4 4-5 5M37 39l4-4"/>',
    badge: '<path d="M32 8l5 7 8-2 1 8 8 3-4 8 4 8-8 3-1 8-8-2-5 7-5-7-8 2-1-8-8-3 4-8-4-8 8-3 1-8 8 2z"/><path d="M29 44l1-17h4l1 17zM28 27h8M30 27v-4h4v4M22 23l5 2M42 23l-5 2"/>',
    feather: '<path d="M12 54C22 40 30 30 44 16M44 16c6-6 9-6 9-6s1 9-5 17c-7 9-17 13-26 13M44 16C32 17 22 27 21 41M27 35l1-9M33 29l1-8M32 34l10-1M38 26l10-2"/>',
    notice: '<path d="M14 9h36v46H14zM20 16h24M24 21h16M20 29h24M20 34h24M20 39h15"/><circle cx="42" cy="47" r="4"/><circle cx="32" cy="11.500" r="1"/>',
    jam: '<path d="M18 22h28v28c0 5-28 5-28 0zM16 15h32v7H16zM16 15c4-5 28-5 32 0M23 30h18v13H23z"/><path d="M32 33c4 0 4 6 0 8-4-2-4-8 0-8z"/>',
    harmonica: '<path d="M8 25h48v15H8zM8 31h48M14 31v9M20 31v9M26 31v9M32 31v9M38 31v9M44 31v9M50 31v9M12 25v-3h40v3"/>',
    envelope: '<path d="M8 17h48v31H8zM8 17l24 18 24-18"/><path d="M43 37h8v7h-8zM14 39h14M14 43h10"/>',
    cup: '<path d="M14 24h28v14c0 13-28 13-28 0zM42 27c10-2 10 14-1 13M20 53h16M21 17c-2-3 2-4 0-7M28 17c-2-3 2-4 0-7M35 17c-2-3 2-4 0-7M14 31h28"/>',
    ticket: '<path d="M10 20h36c0 4 0 4 3 5-3 2-3 3 0 5-3 2-3 3 0 5-3 1-3 5-3 8H10zM16 26h20M16 31h14M16 37h22M41 20v23"/>',
    suitcase: '<path d="M9 23h46v29H9zM25 23v-7h14v7M17 23v29M47 23v29M9 30h46"/><path d="M29 28h6v5h-6zM22 40l8-2 2 6-8 2z"/>'
  };
  LH.icon = k => I[k] ? `<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>` : '';
  LH.iconKeys = Object.keys(I);
})();
