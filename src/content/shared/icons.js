/**
 * SVG icons carried over from reference/emberwick-prototype.html.
 *
 * @param {string} name
 * @returns {string}
 */
export function icon(name) {
  const common = 'viewBox="0 0 40 40" class="ico" aria-hidden="true"';
  const icons = {
    loaf: `<svg ${common}><ellipse cx="20" cy="22" rx="14" ry="10" fill="#d9a15a" stroke="#6a3e16" stroke-width="2"/><path d="M10 20c4-6 16-6 20 0" fill="none" stroke="#6a3e16" stroke-width="2"/></svg>`,
    strong: `<svg ${common}><rect x="8" y="16" width="24" height="10" rx="3" fill="#c98412" stroke="#2a2118" stroke-width="2"/><circle cx="10" cy="21" r="5" fill="#e24b3b" stroke="#2a2118" stroke-width="2"/><circle cx="30" cy="21" r="5" fill="#e24b3b" stroke="#2a2118" stroke-width="2"/></svg>`,
    quick: `<svg ${common}><path d="M8 24 L22 8 L18 20 H32 L16 34 L20 22 Z" fill="#f0c43a" stroke="#2a2118" stroke-width="2"/></svg>`,
    clever: `<svg ${common}><circle cx="20" cy="18" r="10" fill="#f6ead2" stroke="#2a2118" stroke-width="2"/><rect x="16" y="28" width="8" height="5" fill="#c9a36a" stroke="#2a2118" stroke-width="2"/></svg>`,
    kind: `<svg ${common}><path d="M20 32 C8 22 10 10 20 16 C30 10 32 22 20 32Z" fill="#e24b3b" stroke="#2a2118" stroke-width="2"/></svg>`,
    sun: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="8" fill="#f0b429" stroke="#2a2118" stroke-width="2"/><g stroke="#c98412" stroke-width="2"><path d="M20 4v6M20 30v6M4 20h6M30 20h6M8 8l4 4M28 28l4 4M32 8l-4 4M12 28l-4 4"/></g></svg>',
    moon: '<svg viewBox="0 0 40 40"><path d="M24 6a14 14 0 1 0 8 24 12 12 0 1 1-8-24z" fill="#d9e4ff" stroke="#2a2118" stroke-width="2"/></svg>',
    star: '<svg viewBox="0 0 40 40"><path d="M20 4l4 10h11l-9 7 3 11-9-6-9 6 3-11-9-7h11z" fill="#f0c43a" stroke="#2a2118" stroke-width="2"/></svg>',
    leaf: '<svg viewBox="0 0 40 40"><path d="M8 30 C10 10 30 8 32 10 C30 28 16 34 8 30Z" fill="#3fa35a" stroke="#2a2118" stroke-width="2"/></svg>',
    wave: '<svg viewBox="0 0 40 40"><path d="M4 22c6-8 10 8 16 0s10 8 16 0" fill="none" stroke="#3d6ad6" stroke-width="3"/></svg>',
  };
  return icons[name] || icons.kind;
}
