// Marker and button drawings. `var(--c)` is the marker's own color.
(() => {
  const marker = {
    travel: '<circle cx="24" cy="24" r="16" fill="var(--c)"/><path d="M24 12a12 12 0 1 1-11 7M24 18a6 6 0 1 1-6 6" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M39 5l1.8 4.2L45 11l-4.2 1.8L39 17l-1.8-4.2L33 11l4.2-1.8z" fill="#ffe27a"/>',
    ore: '<path d="M8 34l4-14 10-9 12 4 7 12-4 10-12 4z" fill="var(--c)"/><path d="M22 11l12 4-8 9-14-4z" fill="#fff" opacity=".45"/><path d="M26 24l15 3-4 10-12 4z" fill="#000" opacity=".22"/>',
    wood: '<g><rect x="12" y="12" width="28" height="12" rx="6" fill="var(--c)"/><rect x="7" y="25" width="30" height="13" rx="6.5" fill="var(--c)"/><path d="M16 36h15a5 5 0 0 0 5-3H12a6 6 0 0 0 4 3zM20 22h15a5 5 0 0 0 4-2H17z" fill="#000" opacity=".2"/><circle cx="13.5" cy="31.5" r="6.5" fill="#ffe9c4"/><circle cx="13.5" cy="31.5" r="3" fill="none" stroke="var(--c)" stroke-width="1.8"/><circle cx="18" cy="18" r="6" fill="#ffe9c4"/><circle cx="18" cy="18" r="2.7" fill="none" stroke="var(--c)" stroke-width="1.8"/></g>',
    plant: '<path d="M24 24c0 8-1 12-3 18M23 36c6 1 9-2 11-6-6-1-10 1-11 6z" fill="#3f9b45" stroke="#3f9b45" stroke-width="3" stroke-linecap="round"/><g fill="var(--c)"><circle cx="24" cy="11" r="6.5"/><circle cx="33" cy="17.5" r="6.5"/><circle cx="29.5" cy="27" r="6.5"/><circle cx="18.5" cy="27" r="6.5"/><circle cx="15" cy="17.5" r="6.5"/></g><circle cx="24" cy="20" r="5" fill="#fff3b8"/>',
    crystal: '<path d="M18 40L14 18l9-12 9 12-3 22z" fill="var(--c)"/><path d="M23 6l9 12-3 22h-5z" fill="#000" opacity=".2"/><path d="M14 40L6 28l5-6 7 18zM32 40l3-15 6 4-3 11z" fill="var(--c)"/><path d="M18 18l5-9v28z" fill="#fff" opacity=".45"/>',
    dragon: '<path d="M10 6c1 6 4 9 8 11h12c4-2 7-5 8-11 4 8 3 14-1 18l-4 11-6 7h-6l-6-7-4-11c-4-4-5-10-1-18z" fill="var(--c)"/><path d="M24 17h6c4-2 7-5 8-11 4 8 3 14-1 18l-4 11-6 7h-3z" fill="#000" opacity=".18"/><path d="M14.5 23l7 3-3 3.5zM33.5 23l-7 3 3 3.5z" fill="#fff4b0"/><path d="M21 37h.1M27 37h.1" stroke="#1b1d22" stroke-width="3" stroke-linecap="round"/>',
    region: '<path d="M10 42V7M10 8h26l-6 8 6 8H10" fill="var(--c)" stroke="var(--c)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>',
    pin: '<path d="M24 44C14 32 10 26 10 19a14 14 0 0 1 28 0c0 7-4 13-14 25z" fill="var(--c)"/><circle cx="24" cy="19" r="5.5" fill="#fff"/>'
  };
  const ui = {
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18M10 5.3A10 10 0 0 1 12 5c6 0 10 7 10 7a18 18 0 0 1-3 3.8M6.5 6.8A17 17 0 0 0 2 12s4 7 10 7a10 10 0 0 0 5-1.3"/>',
    chevron: '<path d="M9 6l6 6-6 6"/>',
    pencil: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    fit: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>'
  };
  window.ICONS = {
    marker: name => `<svg class="mi" viewBox="0 0 48 48" aria-hidden="true"><g class="edge">${marker[name] || marker.pin}</g><g>${marker[name] || marker.pin}</g></svg>`,
    ui: name => `<svg class="ui" viewBox="0 0 24 24" aria-hidden="true">${ui[name]}</svg>`
  };
})();
