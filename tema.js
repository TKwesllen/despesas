// Aplica o tema (claro/escuro/automático) antes de desenhar a página, para não piscar.
(function () {
  try {
    var t = localStorage.getItem("tema");
    if (t === "claro" || t === "escuro") document.documentElement.dataset.tema = t;
  } catch (e) {}
})();
