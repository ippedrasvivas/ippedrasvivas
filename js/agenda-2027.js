(function () {
  var YEAR = 2027;

  // Letras por dia: C culto, P pequeno grupo, O oração, E EPA, L clube do livro,
  // M mulheres, H homens, J homens e mulheres, F Em Família, S Esperança, A aniversário.
  var DAYS = {
    1: {3: "C", 10: "C", 17: "C", 24: "C", 31: "C"},
    2: {7: "C", 10: "PL", 11: "O", 12: "E", 14: "C", 17: "P", 18: "O", 19: "E", 21: "C", 24: "PL", 25: "O", 26: "E", 27: "J", 28: "C"},
    3: {3: "P", 4: "O", 5: "E", 7: "C", 10: "PL", 11: "O", 12: "E", 13: "M", 14: "C", 17: "P", 18: "O", 19: "E", 20: "H", 21: "C", 24: "PL", 25: "O", 28: "C", 31: "P"},
    4: {1: "O", 2: "E", 4: "C", 7: "PL", 8: "O", 9: "E", 10: "M", 11: "C", 14: "P", 15: "O", 16: "E", 17: "H", 18: "C", 25: "C", 28: "P", 29: "O", 30: "E"},
    5: {2: "C", 5: "LS", 6: "O", 7: "E", 9: "C", 12: "S", 13: "O", 14: "E", 16: "C", 19: "LS", 20: "OA", 21: "E", 22: "F", 23: "C", 26: "S", 27: "O", 28: "E", 30: "C"},
    6: {2: "PL", 3: "O", 4: "E", 6: "C", 9: "P", 10: "O", 11: "E", 13: "C", 16: "PL", 17: "O", 18: "E", 19: "J", 20: "C", 23: "P", 24: "O", 25: "E", 27: "C", 30: "PL"},
    7: {4: "C", 11: "C", 18: "C", 25: "C"},
    8: {1: "C", 4: "P", 5: "O", 6: "E", 8: "C", 11: "PL", 12: "O", 13: "E", 15: "C", 18: "P", 19: "O", 20: "E", 21: "M", 22: "C", 25: "PL", 26: "O", 27: "E", 28: "H", 29: "C"},
    9: {1: "P", 2: "O", 3: "E", 5: "C", 8: "PL", 9: "O", 10: "E", 12: "C", 15: "P", 16: "O", 17: "E", 18: "M", 19: "C", 22: "PL", 23: "O", 24: "E", 25: "H", 26: "C"},
    10: {3: "C", 6: "PL", 7: "O", 8: "E", 10: "C", 13: "S", 14: "O", 15: "E", 17: "C", 20: "LS", 21: "O", 22: "E", 23: "M", 24: "C", 27: "S", 28: "O", 29: "E", 30: "H", 31: "C"},
    11: {3: "LS", 4: "O", 5: "E", 7: "C", 10: "P", 11: "O", 12: "E", 14: "C", 17: "PL", 18: "O", 19: "E", 21: "C", 24: "P", 25: "O", 26: "E", 27: "J", 28: "C"},
    12: {1: "PL", 2: "O", 3: "E", 5: "C", 8: "P", 9: "O", 10: "E", 12: "C", 15: "PL", 16: "O", 17: "E", 19: "C", 22: "P", 23: "O", 26: "C", 29: "PL", 30: "O"}
  };

  var LABELS = {
    C: "Culto",
    P: "PG 20h",
    O: "Oração 20h",
    E: "EPA 19h",
    L: "Clube do Livro 15h",
    M: "Encontro de mulheres 15h",
    H: "Encontro de homens 15h",
    J: "Encontro de homens e mulheres",
    F: "Em Família com encontro de homens e mulheres, 15h",
    S: "Encontros da Esperança 20h (no lugar do PG)",
    A: "Aniversário IPPV"
  };

  // [tipo, texto, destaque]
  var MONTH_NOTES = {
    1: [["assem", "Assembleia: domingo 31", 1], ["pausa", "Só cultos no mês", 0]],
    2: [["spec", "Início da Escola da Vida: domingo 14", 1], ["pausa", "Pausa: 3 a 6", 0], ["enc", "Encontro de homens e mulheres: 27, às 16h", 0]],
    3: [["enc", "Encontros: mulheres 13 · homens 20", 0]],
    4: [["pausa", "Pausa: 19 a 24", 0], ["enc", "Encontros: mulheres 10 · homens 17", 0]],
    5: [["fam", "Em Família + encontro de homens e mulheres: 22, 15h", 1], ["esp", "Encontros da Esperança: 5, 12, 19 e 26 (no lugar do PG)", 0], ["spec", "Aniversário IPPV: 20", 0]],
    6: [["enc", "Encontro de homens e mulheres: 19", 0]],
    7: [["pausa", "Pausa: só cultos no mês", 0]],
    8: [["enc", "Encontros: mulheres 21 · homens 28", 0]],
    9: [["pausa", "Pausa: 27/9 a 2/10", 0], ["enc", "Encontros: mulheres 18 · homens 25", 0]],
    10: [["pausa", "Pausa: 1 e 2", 0], ["esp", "Encontros da Esperança: 13, 20 e 27 (no lugar do PG)", 0], ["enc", "Encontros: mulheres 23 · homens 30", 0]],
    11: [["esp", "Encontros da Esperança: 3, encerramento (no lugar do PG)", 0], ["enc", "Encontro de homens e mulheres: 27", 0]],
    12: [["info", "Sem encontros de homens e mulheres", 0]]
  };

  var PAUSES = new Set(["2-3", "2-4", "2-5", "2-6", "4-19", "4-20", "4-21", "4-22", "4-23", "4-24", "9-27", "9-28", "9-29", "9-30", "10-1", "10-2"]);
  var ESCOLA_DA_VIDA = "2-14";
  var ASSEMBLEIA = "1-31";
  var MORNING_ONLY = "Culto (só pela manhã)";
  var MORNING_ONLY_2027 = "1-3";
  // Domingos de dezembro de 2026, para a lista de próximos dias antes da virada do ano.
  var BEFORE_YEAR = {
    "2026-12-13": ["Culto"],
    "2026-12-20": ["Culto"],
    "2026-12-27": [MORNING_ONLY]
  };

  var MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
  var MONTH_IDS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var WEEKDAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  var WEEKDAY_INITIALS = ["D", "S", "T", "Q", "Q", "S", "S"];
  var LEGEND = [["culto", "Culto"], ["sem", "PG, oração, EPA, clube"], ["enc", "Encontros"], ["esp", "Encontros da Esperança"], ["spec", "Especial"], ["fam", "Em Família"], ["assem", "Assembleia"], ["pausa", "Pausa"]];

  var grid = document.getElementById("agenda-grid");
  if (!grid) return;

  function esc(text) {
    return String(text).replace(/[&<>"']/g, function (ch) {
      return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[ch];
    });
  }

  function swatch(kind) {
    return '<span class="sw k-' + kind + '"></span>';
  }

  function codeOf(month, day) {
    return (DAYS[month] || {})[day] || "";
  }

  function activities(month, day) {
    return codeOf(month, day).split("").map(function (letter) {
      return letter === "C" && month + "-" + day === MORNING_ONLY_2027 ? MORNING_ONLY : LABELS[letter];
    });
  }

  function dayClass(month, day) {
    var key = month + "-" + day, code = codeOf(month, day);
    if (key === ESCOLA_DA_VIDA) return "k-spec is-strong";
    if (code.indexOf("A") >= 0) return "k-spec";
    if (code.indexOf("F") >= 0) return "k-fam";
    if (key === ASSEMBLEIA) return "k-assem";
    if (code.indexOf("C") >= 0) return "k-culto";
    if (code.indexOf("S") >= 0) return "k-esp";
    if (/[MHJ]/.test(code)) return "k-enc";
    return code ? "k-sem" : "";
  }

  function renderMonth(month) {
    var firstWeekday = new Date(YEAR, month - 1, 1).getDay();
    var daysInMonth = new Date(YEAR, month, 0).getDate();
    var cells = WEEKDAY_INITIALS.map(function (initial) {
      return '<div class="agenda-wd">' + initial + "</div>";
    }).join("") + "<div></div>".repeat(firstWeekday);
    for (var day = 1; day <= daysInMonth; day++) {
      var classes = ["agenda-day", dayClass(month, day)];
      if (PAUSES.has(month + "-" + day)) classes.push("is-pausa");
      cells += '<button type="button" class="' + classes.join(" ").trim() + '" data-m="' + month + '" data-d="' + day +
        '" aria-label="' + day + " de " + esc(MONTHS[month - 1]) + '">' + day + "</button>";
    }
    var notes = (MONTH_NOTES[month] || []).map(function (note) {
      return '<li class="t-' + note[0] + (note[2] ? " is-strong" : "") + '">' + swatch(note[0]) + "<span>" + esc(note[1]) + "</span></li>";
    }).join("");
    return '<section class="agenda-card agenda-month" id="' + MONTH_IDS[month - 1] + '"><h3>' + esc(MONTHS[month - 1]) +
      '</h3><div class="agenda-cal">' + cells + '</div><div class="agenda-detail" id="agenda-det' + month +
      '" aria-live="polite"></div><ul class="agenda-lines">' + notes + "</ul></section>";
  }

  function showDetail(button) {
    var month = +button.dataset.m, day = +button.dataset.d, key = month + "-" + day;
    var parts = activities(month, day);
    if (key === ASSEMBLEIA) parts.push("Assembleia");
    if (key === ESCOLA_DA_VIDA) parts.push("Início da Escola da Vida");
    if (PAUSES.has(key)) parts.push("Pausa");
    var weekday = WEEKDAYS[new Date(YEAR, month - 1, day).getDay()];
    var detail = document.getElementById("agenda-det" + month);
    detail.textContent = weekday + " " + day + "/" + month + ": " + (parts.length ? parts.join(", ") : "sem atividade");
    detail.classList.add("is-on");
    grid.querySelectorAll(".agenda-day.is-selected").forEach(function (el) { el.classList.remove("is-selected"); });
    button.classList.add("is-selected");
  }

  function isoDate(date) {
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  }

  function shortDate(date) {
    return date.getDate() + "/" + (date.getMonth() + 1);
  }

  function pauseRanges() {
    var dates = Array.from(PAUSES).map(function (key) {
      var parts = key.split("-").map(Number);
      return new Date(YEAR, parts[0] - 1, parts[1]);
    }).sort(function (a, b) { return a - b; });
    var ranges = [];
    dates.forEach(function (date) {
      var last = ranges[ranges.length - 1];
      if (last && date - last[1] <= 864e5 * 1.5) last[1] = date;
      else ranges.push([date, date]);
    });
    return ranges;
  }

  function dayInfo(date, today, ranges) {
    var year = date.getFullYear(), month = date.getMonth() + 1, day = date.getDate(), key = month + "-" + day;
    if (year === YEAR - 1) {
      return (BEFORE_YEAR[isoDate(date)] || []).map(function (text) { return ["", text]; });
    }
    if (year !== YEAR) return [];
    var info = [];
    if (key === ASSEMBLEIA) info.push(["spc", "Assembleia"]);
    if (key === ESCOLA_DA_VIDA) info.push(["spc", "Início da Escola da Vida"]);
    activities(month, day).forEach(function (text) {
      info.push([/Em Família|Aniversário/.test(text) ? "spc" : "", text]);
    });
    ranges.forEach(function (range) {
      var startsHere = +date === +range[0];
      var ongoingToday = +date === +today && date > range[0] && date <= range[1];
      if (startsHere || ongoingToday) {
        info.push(["pz", "Pausa" + (+range[0] === +range[1] ? "" : " até " + shortDate(range[1]))]);
      }
    });
    return info;
  }

  function renderNext(today) {
    var list = document.getElementById("agenda-proximos");
    var ranges = pauseRanges();
    var items = [];
    for (var offset = 0; offset <= 30; offset++) {
      var date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
      var info = dayInfo(date, today, ranges);
      if (info.length) items.push([date, info, offset === 0]);
    }
    if (today > new Date(YEAR, 11, 31)) {
      list.innerHTML = '<li class="empty">O calendário de ' + YEAR + " já terminou.</li>";
    } else if (!items.length) {
      list.innerHTML = '<li class="empty">Nada marcado nos próximos 30 dias.</li>';
    } else {
      list.innerHTML = items.map(function (item) {
        var label = item[2] ? "Hoje" : esc(WEEKDAYS[item[0].getDay()] + " " + shortDate(item[0]));
        var text = item[1].map(function (entry) {
          return '<span class="' + entry[0] + '">' + esc(entry[1]) + "</span>";
        }).join(" · ");
        return '<li><span class="dt' + (item[2] ? " is-today" : "") + '">' + label + "</span><span>" + text + "</span></li>";
      }).join("");
    }
  }

  var monthsHtml = "";
  for (var month = 1; month <= 12; month++) monthsHtml += renderMonth(month);
  grid.innerHTML = monthsHtml;
  grid.addEventListener("click", function (event) {
    var button = event.target.closest(".agenda-day");
    if (button) showDetail(button);
  });

  document.getElementById("agenda-legenda").innerHTML = LEGEND.map(function (entry) {
    return "<span>" + swatch(entry[0]) + esc(entry[1]) + "</span>";
  }).join("");

  var nav = document.getElementById("agenda-nav");
  nav.innerHTML = MONTHS.map(function (name, index) {
    return '<a href="#' + MONTH_IDS[index] + '">' + esc(name.slice(0, 3)) + "</a>";
  }).join("");

  var now = new Date();
  var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  document.getElementById("agenda-hoje").textContent = "Hoje é " +
    today.toLocaleDateString("pt-BR", {weekday: "long", day: "numeric", month: "long", year: "numeric"}) + ".";
  renderNext(today);

  if (today.getFullYear() === YEAR) {
    var todayButton = grid.querySelector('.agenda-day[data-m="' + (today.getMonth() + 1) + '"][data-d="' + today.getDate() + '"]');
    if (todayButton) {
      todayButton.classList.add("is-today");
      todayButton.setAttribute("aria-current", "date");
    }
    nav.insertAdjacentHTML("afterbegin", '<a href="#' + MONTH_IDS[today.getMonth()] + '">Hoje</a>');
  }
})();
