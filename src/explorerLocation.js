export function explorerHref(path, values) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value) query.set(key, value);
  }
  return '#/' + path + (query.size ? '?' + query : '');
}

// Store the current filters in this history entry so Back restores them
// without making visitors step through each filter change.
export function rememberExplorerLocation(hash) {
  window.history.replaceState(window.history.state, '', hash);
}
