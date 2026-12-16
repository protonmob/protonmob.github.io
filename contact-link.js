// The exported site's own contact page was an unedited template and is drawn by
// its router: open ours instead. Capture phase runs before Framer's handler.
window.addEventListener("click", function (event) {
  var link = event.target.closest && event.target.closest('a[href$="/contact"]');
  if (!link) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  window.location.href = "/contact/";
}, true);
