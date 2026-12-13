// Applies the saved colour theme before the first paint so a chosen theme never flashes.
// Kept as an external file so the production Content-Security-Policy can stay free of 'unsafe-inline'.
try {
  var prefs = JSON.parse(localStorage.getItem('patchlight:v1:prefs') || '{}')
  if (prefs.theme === 'light' || prefs.theme === 'dark') document.documentElement.dataset.theme = prefs.theme
} catch {
  /* storage unavailable: the app falls back to the system theme */
}
