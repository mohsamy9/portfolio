(function () {
  var buttons = document.querySelectorAll('.filter');
  var projects = document.querySelectorAll('.project');

  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      var filter = button.dataset.filter;
      buttons.forEach(function (b) {
        var active = b === button;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      projects.forEach(function (p) {
        p.hidden = filter !== 'all' && p.dataset.cat !== filter;
      });
    });
  });

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
