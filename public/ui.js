// Tiny progressive enhancement: the mobile drawer. Everything else works
// without JavaScript because language is resolved on the server.
(function () {
  var shell = document.querySelector('[data-shell]');
  if (!shell) return;
  function setOpen(open) {
    shell.classList.toggle('drawer-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    var scrim = shell.querySelector('[data-drawer-close]');
    if (scrim && scrim.classList.contains('drawer-scrim')) scrim.hidden = !open;
  }
  document.addEventListener('click', function (event) {
    if (event.target.closest('[data-drawer-open]')) { setOpen(true); return; }
    if (event.target.closest('[data-drawer-close]')) { setOpen(false); return; }
    if (event.target.closest('.nav-item')) setOpen(false);
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') setOpen(false);
  });
})();
