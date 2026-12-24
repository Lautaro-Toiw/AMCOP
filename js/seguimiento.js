// "Segui tu reparacion": en la computadora se abre en una ventana chica dentro de esta pagina.
// En el celular, o si este archivo no carga, el boton sigue siendo un enlace comun que abre la
// pagina de seguimiento en otra pestaña.
(function () {
  var link = document.querySelector('.header-track');
  if (!link || !window.matchMedia || !window.URL) return;

  // Con mouse y con lugar para la ventana: una computadora
  var desktop = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 700px)');
  var origin = new URL(link.href).origin;
  var panel = null;
  var frame = null;

  function open() {
    panel = document.createElement('section');
    panel.className = 'track-window';
    panel.id = 'ventana-seguimiento';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-labelledby', 'ventana-seguimiento-titulo');
    panel.innerHTML =
      '<div class="track-window-bar">' +
      '<h2 id="ventana-seguimiento-titulo">Seguí tu reparación</h2>' +
      '<button type="button" class="track-window-close" aria-label="Cerrar">' +
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" ' +
      'stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
      '</button></div>' +
      '<div class="track-window-body"><p class="track-window-loading">Cargando… Si no aparece, ' +
      '<a target="_blank" rel="noopener">abrilo en otra pestaña</a>.</p></div>';
    panel.querySelector('.track-window-loading a').href = link.href;
    panel.querySelector('.track-window-close').addEventListener('click', close);

    // Queda escondido hasta que la pagina de seguimiento avisa cuanto mide: si no se pudo cargar,
    // se sigue viendo el enlace para abrirla aparte
    frame = document.createElement('iframe');
    frame.title = 'Seguí tu reparación';
    frame.src = link.href + '?ventana=1';
    panel.querySelector('.track-window-body').appendChild(frame);

    document.body.appendChild(panel);
    link.setAttribute('aria-expanded', 'true');
    panel.querySelector('.track-window-close').focus();
  }

  function close() {
    if (!panel) return;
    panel.remove();
    panel = frame = null;
    link.setAttribute('aria-expanded', 'false');
    link.focus();
  }

  link.addEventListener('click', function (event) {
    // Ctrl, Shift o Cmd + clic: el visitante pidio otra pestaña
    if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
    if (panel) {
      event.preventDefault();
      close();
    } else if (desktop.matches) {
      event.preventDefault();
      open();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') close();
  });

  window.addEventListener('message', function (event) {
    if (!frame || event.origin !== origin || event.source !== frame.contentWindow) return;
    var message = event.data || {};
    if (message.type === 'seguimiento:cerrar') close();
    if (message.type === 'seguimiento:alto' && message.height > 0) {
      frame.style.height = message.height + 'px';
      panel.classList.add('is-ready');
    }
  });
})();
