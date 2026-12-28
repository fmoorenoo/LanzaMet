// The home page is prerendered with the island first, as a new visitor sees
// it. Someone who has already chosen a place gets it on top: this says so
// before the first paint (src/styles/_base.scss hides the island), so the page doesn't
// turn over when the app starts. A file, not an inline script, because the
// Content-Security-Policy forbids those (public/_headers).
try {
  if (localStorage.getItem('lm.selected') || localStorage.getItem('qth.selected')) {
    document.documentElement.setAttribute('data-saved-zone', '');
  }
} catch {
  // Storage blocked: nothing saved to show.
}
