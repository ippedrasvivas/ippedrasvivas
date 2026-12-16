(function () {
  var picker = document.getElementById("aniv-picker");
  var months = document.querySelectorAll(".aniv-mes");
  if (!picker || !months.length) return;

  var now = new Date();
  var currentMonth = now.getMonth() + 1;
  var buttons = picker.querySelectorAll(".aniv-pick");
  var monthLabel = document.getElementById("aniv-mes-atual");

  function show(month) {
    months.forEach(function (section) {
      section.hidden = +section.dataset.mes !== month;
    });
    buttons.forEach(function (button) {
      var active = +button.dataset.mes === month;
      if (active) monthLabel.textContent = button.dataset.nome;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  picker.addEventListener("click", function (event) {
    var button = event.target.closest(".aniv-pick");
    if (button) show(+button.dataset.mes);
  });

  function markToday() {
    document.querySelectorAll(
      '.aniv-mes[data-mes="' + currentMonth + '"] li[data-dia="' + now.getDate() + '"]'
    ).forEach(function (item) { item.classList.add("is-hoje"); });
  }
  markToday();

  function parseCsv(text) {
    var rows = [], row = [], cell = "", quoted = false;
    for (var index = 0; index < text.length; index++) {
      var ch = text[index];
      if (quoted) {
        if (ch === '"' && text[index + 1] === '"') { cell += '"'; index++; }
        else if (ch === '"') quoted = false;
        else cell += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ",") { row.push(cell); cell = ""; }
      else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && text[index + 1] === "\n") index++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += ch;
    }
    row.push(cell); rows.push(row);
    return rows;
  }

  var PARTICLES = ["de", "da", "do", "dos", "das", "e"];
  var COMPOUND_FIRST_NAMES = ["Maria", "Ana"];

  // Full names become first name plus last surname; one- and two-word names are kept as typed.
  function displayName(fullName) {
    var words = fullName.split(/\s+/).filter(Boolean);
    if (words.length <= 2) return words.join(" ");
    var first = words[0];
    if (COMPOUND_FIRST_NAMES.indexOf(first) >= 0 && PARTICLES.indexOf(words[1].toLowerCase()) < 0) {
      first += " " + words[1];
    }
    var last = words[words.length - 1];
    return first + " " + last.charAt(0).toUpperCase() + last.slice(1);
  }

  // Expects a header row, then name in the first column and day/month in the second.
  function peopleFromCsv(text) {
    return parseCsv(text).slice(1).map(function (row) {
      var name = displayName(row[0] || "");
      var date = /^\s*(\d{1,2})\/(\d{1,2})/.exec(row[1] || "");
      if (!name || !date) return null;
      var day = +date[1], month = +date[2];
      // a few rows were typed month/day; only that order makes sense when the second number is over 12
      if (month > 12 && day <= 12) { var swap = day; day = month; month = swap; }
      if (day < 1 || day > 31 || month < 1 || month > 12) return null;
      return {name: name, day: day, month: month};
    }).filter(Boolean);
  }

  function render(people) {
    months.forEach(function (section) {
      var month = +section.dataset.mes;
      var inMonth = people.filter(function (person) { return person.month === month; })
        .sort(function (a, b) { return a.day - b.day || a.name.localeCompare(b.name, "pt-BR"); });
      var old = section.querySelector(".aniv-lista, .aniv-vazio");
      var fresh;
      if (inMonth.length) {
        fresh = document.createElement("ul");
        fresh.className = "aniv-lista";
        inMonth.forEach(function (person) {
          var item = document.createElement("li");
          item.dataset.dia = person.day;
          var dayLabel = document.createElement("span");
          dayLabel.className = "aniv-dia";
          dayLabel.textContent = String(person.day).padStart(2, "0");
          var nameLabel = document.createElement("span");
          nameLabel.textContent = person.name;
          item.appendChild(dayLabel);
          item.appendChild(nameLabel);
          fresh.appendChild(item);
        });
      } else {
        fresh = document.createElement("p");
        fresh.className = "aniv-vazio";
        fresh.textContent = "Nenhum aniversariante neste mês.";
      }
      if (old) section.replaceChild(fresh, old);
      else section.appendChild(fresh);
    });
    markToday();
  }

  document.getElementById("aniv-conteudo").classList.add("is-single");
  picker.hidden = false;
  show(currentMonth);

  var csvUrl = window.ANIVERSARIOS_CSV_URL;
  if (csvUrl && window.fetch) {
    fetch(csvUrl, {cache: "no-store"})
      .then(function (response) { return response.ok ? response.text() : ""; })
      .then(function (text) {
        var people = peopleFromCsv(text);
        if (people.length) render(people);
      })
      .catch(function () { /* keeps the list built into the page */ });
  }
})();
