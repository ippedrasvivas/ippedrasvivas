(function () {
  var picker = document.getElementById("aniv-picker");
  var months = document.querySelectorAll(".aniv-mes");
  if (!picker || !months.length) return;

  var now = new Date();
  var currentMonth = now.getMonth() + 1;
  var buttons = picker.querySelectorAll(".aniv-pick");

  function show(month) {
    months.forEach(function (section) {
      section.hidden = +section.dataset.mes !== month;
    });
    buttons.forEach(function (button) {
      var active = +button.dataset.mes === month;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  picker.addEventListener("click", function (event) {
    var button = event.target.closest(".aniv-pick");
    if (button) show(+button.dataset.mes);
  });

  var todayItems = document.querySelectorAll(
    '.aniv-mes[data-mes="' + currentMonth + '"] li[data-dia="' + now.getDate() + '"]'
  );
  todayItems.forEach(function (item) { item.classList.add("is-hoje"); });

  months[0].parentNode.classList.add("is-single");
  picker.hidden = false;
  show(currentMonth);
})();
