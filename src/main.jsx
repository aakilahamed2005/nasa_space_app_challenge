// Development-only preview of the actual HTML loader; production always boots.
const previewLoader = import.meta.env.DEV && new URLSearchParams(window.location.search).get('preview') === 'loader';
// Loading the app and its CSS asynchronously keeps the inline loader paintable.
if (previewLoader) {
  document.dispatchEvent(new Event('offworld:ready'));
} else {
  import('./bootstrap.jsx').then(({mountApp}) => mountApp()).catch(() => {
    document.dispatchEvent(new Event('offworld:load-error'));
  });
}
