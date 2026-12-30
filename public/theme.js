// Applies the visitor's light/dark choice before the page is drawn, so it
// doesn't flash dark first. It is a separate file because the site's
// security policy doesn't allow scripts written inside the page itself.
try {
  if (localStorage.getItem('theme') === 'light') document.documentElement.dataset.theme = 'light';
} catch (e) {
  // Storage blocked (private browsing etc.): the site simply stays dark
}
