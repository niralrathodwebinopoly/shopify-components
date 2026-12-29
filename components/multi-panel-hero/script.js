/* ==========================================================================
   HERO-04 — Collection Index Hero
   Progressive enhancement only: rows are real links and the first plate is
   visible without JS. This script crossfades the preview plate when a row
   is hovered or focused. Multi-instance safe.
   ========================================================================== */

(function () {
  "use strict";

  var instances = document.querySelectorAll("[data-hc-panel]");
  if (!instances.length) return;

  Array.prototype.forEach.call(instances, function (root) {
    if (root.__hcPanelInit) return;
    root.__hcPanelInit = true;

    var rows = root.querySelectorAll("[data-hc-panel-row]");
    var plates = root.querySelectorAll("[data-hc-panel-plate]");
    var caption = root.querySelector("[data-hc-panel-caption]");
    if (!rows.length || !plates.length) return;

    var names = [];
    Array.prototype.forEach.call(rows, function (row) {
      var name = row.querySelector(".hc-panel__name");
      var numeral = row.querySelector(".hc-panel__numeral");
      names.push(
        (numeral ? numeral.textContent.trim() : "") +
          " / " +
          (name ? name.textContent.trim().replace(/ /g, " ") : "")
      );
    });

    function activate(index) {
      Array.prototype.forEach.call(rows, function (row, i) {
        row.classList.toggle("is-active", i === index);
      });
      Array.prototype.forEach.call(plates, function (plate, i) {
        plate.classList.toggle("is-active", i === index);
      });
      if (caption && names[index]) caption.textContent = names[index];
    }

    Array.prototype.forEach.call(rows, function (row, index) {
      var link = row.querySelector(".hc-panel__link") || row;

      link.addEventListener("mouseenter", function () {
        activate(index);
      });
      link.addEventListener("focus", function () {
        activate(index);
      });
    });
  });
})();
