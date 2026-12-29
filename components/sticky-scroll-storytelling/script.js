(function () {
  "use strict";

  var roots = document.querySelectorAll("[data-iwt-ss]");

  roots.forEach(function (root) {
    var chapters = Array.prototype.slice.call(root.querySelectorAll("[data-iwt-ss-chapter]"));
    var images = Array.prototype.slice.call(root.querySelectorAll("[data-iwt-ss-image]"));
    var navLinks = Array.prototype.slice.call(root.querySelectorAll("[data-iwt-ss-nav]"));
    if (!chapters.length || !images.length) {
      return;
    }

    function activate(id) {
      images.forEach(function (image) {
        image.classList.toggle("is-active", image.getAttribute("data-iwt-ss-image") === id);
      });
      navLinks.forEach(function (link) {
        if (link.getAttribute("data-iwt-ss-nav") === id) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }

    function chapterInReadingPosition() {
      var readingLine = window.innerHeight * 0.42;
      var active = chapters[0];
      var bestDistance = Infinity;

      chapters.forEach(function (chapter) {
        var rect = chapter.getBoundingClientRect();
        var containsLine = rect.top <= readingLine && rect.bottom >= readingLine;
        var chapterCenter = rect.top + rect.height * 0.35;
        var distance = Math.abs(chapterCenter - readingLine) - (containsLine ? window.innerHeight : 0);
        if (distance < bestDistance) {
          bestDistance = distance;
          active = chapter;
        }
      });

      return active;
    }

    function update() {
      var active = chapterInReadingPosition();
      activate(active.getAttribute("data-iwt-ss-chapter"));
    }

    activate(chapters[0].getAttribute("data-iwt-ss-chapter"));

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(update, {
        threshold: [0, 0.15, 0.35, 0.55, 0.75, 1]
      });
      chapters.forEach(function (chapter) {
        observer.observe(chapter);
      });
    } else {
      var ticking = false;
      window.addEventListener("scroll", function () {
        if (!ticking) {
          window.requestAnimationFrame(function () {
            update();
            ticking = false;
          });
          ticking = true;
        }
      }, { passive: true });
    }

    window.addEventListener("resize", update, { passive: true });
    update();
  });
})();
