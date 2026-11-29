// Runs before the page is painted, so that someone who chose dark never sees a light flash. The rest is in src/theme.ts.
try {
  if (localStorage.getItem('theme') === 'dark') document.documentElement.dataset.theme = 'dark'
} catch {
  // Storage is refused: the page starts light.
}
