// Draws the selected month as a shareable card (PNG), in the style of the printed birthday art.
(function () {
  var actions = document.getElementById("aniv-acoes");
  var button = document.getElementById("aniv-baixar");
  if (!actions || !button || !document.createElement("canvas").getContext) return;

  var WIDTH = 1080, HEIGHT = 1350;
  // drawn at twice the layout size so text and the seal stay sharp when zoomed
  var SCALE = 2;
  var SERIF = "'Libre Baskerville', 'Times New Roman', serif";
  var SANS = "'Source Sans 3', 'Helvetica Neue', Arial, sans-serif";
  var LOGO_SRC = "/img/ippv-logo-2026.png";

  function loadLogo() {
    return new Promise(function (resolve, reject) {
      var image = new Image();
      image.onload = function () { resolve(image); };
      image.onerror = reject;
      image.src = LOGO_SRC;
    });
  }

  function loadFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load("italic 60px 'Libre Baskerville'"),
      document.fonts.load("400 30px 'Libre Baskerville'"),
      document.fonts.load("700 30px 'Libre Baskerville'"),
      document.fonts.load("400 46px 'Source Sans 3'")
    ]);
  }

  // Halving in steps avoids the jagged edges a single large reduction leaves on the seal's fine lines.
  function reduced(image, targetHeight) {
    var source = image, width = image.width, height = image.height;
    while (height / 2 >= targetHeight) {
      width = Math.round(width / 2);
      height = Math.round(height / 2);
      var step = document.createElement("canvas");
      step.width = width;
      step.height = height;
      var stepContext = step.getContext("2d");
      stepContext.imageSmoothingQuality = "high";
      stepContext.drawImage(source, 0, 0, width, height);
      source = step;
    }
    return source;
  }

  function selectedMonth() {
    var section = document.querySelector(".aniv-mes:not([hidden])");
    var active = document.querySelector(".aniv-pick.is-active");
    if (!section || !active) return null;
    var lines = Array.prototype.map.call(section.querySelectorAll(".aniv-lista li"), function (item) {
      return item.children[0].textContent + " - " + item.children[1].textContent;
    });
    return {name: active.dataset.nome, lines: lines};
  }

  function spaced(context, text, spacing) {
    if ("letterSpacing" in context) {
      context.letterSpacing = spacing + "px";
      return text;
    }
    return text.split("").join("\u200A");
  }

  function drawList(context, lines) {
    var top = 370, bottom = 1120;
    if (!lines.length) {
      context.font = "italic 44px " + SERIF;
      context.textAlign = "center";
      context.fillText("Nenhum aniversariante neste mês.", WIDTH / 2, (top + bottom) / 2);
      return;
    }
    var lineHeight = Math.min(88, (bottom - top) / lines.length);
    var fontSize = lineHeight * 0.68;
    context.font = "italic " + fontSize + "px " + SERIF;
    var widest = Math.max.apply(null, lines.map(function (line) { return context.measureText(line).width; }));
    var maxWidth = WIDTH - 160;
    if (widest > maxWidth) {
      fontSize *= maxWidth / widest;
      widest = maxWidth;
      context.font = "italic " + fontSize + "px " + SERIF;
    }
    var left = (WIDTH - widest) / 2;
    var start = top + ((bottom - top) - lineHeight * lines.length) / 2;
    context.textAlign = "left";
    context.textBaseline = "middle";
    lines.forEach(function (line, index) {
      context.fillText(line, left, start + lineHeight * (index + 0.5));
    });
    context.textBaseline = "alphabetic";
  }

  function drawSignature(context, logo) {
    var logoHeight = 136, logoWidth = logoHeight * logo.width / logo.height;
    var lines = ["IGREJA", "PRESBITERIANA", "PEDRAS VIVAS"];
    var fontSize = 30, gap = 26, top = 1178;
    context.textAlign = "left";
    context.fillStyle = "#7A6F4C";
    context.font = "700 " + fontSize + "px " + SERIF;
    var textWidth = context.measureText(spaced(context, "PRESBITERIANA", 4)).width;
    var left = (WIDTH - (logoWidth + gap + textWidth)) / 2;
    context.drawImage(reduced(logo, logoHeight * SCALE), left, top, logoWidth, logoHeight);
    lines.forEach(function (line, index) {
      context.font = (index === 2 ? "700 " : "400 ") + fontSize + "px " + SERIF;
      context.fillText(spaced(context, line, 4), left + logoWidth + gap, top + 46 + index * 40);
    });
    if ("letterSpacing" in context) context.letterSpacing = "0px";
  }

  function draw(month, logo) {
    var canvas = document.createElement("canvas");
    canvas.width = WIDTH * SCALE;
    canvas.height = HEIGHT * SCALE;
    var context = canvas.getContext("2d");
    context.scale(SCALE, SCALE);
    context.imageSmoothingQuality = "high";

    context.fillStyle = "#D6C4B2";
    context.fillRect(0, 0, WIDTH, HEIGHT);

    var markHeight = 1560, markWidth = markHeight * logo.width / logo.height;
    context.globalAlpha = 0.16;
    context.drawImage(logo, WIDTH - markWidth * 0.56, (HEIGHT - markHeight) / 2, markWidth, markHeight);
    context.globalAlpha = 1;

    context.textAlign = "center";
    context.fillStyle = "#8A7D5C";
    context.font = "400 48px " + SANS;
    context.fillText("Aniversariantes de", WIDTH / 2, 150);
    context.fillStyle = "#7A6F4C";
    context.font = "italic 124px " + SERIF;
    context.fillText(month.name, WIDTH / 2, 268);

    context.fillStyle = "#2F2A26";
    drawList(context, month.lines);
    drawSignature(context, logo);
    return canvas;
  }

  function deliver(blob, fileName) {
    var file = window.File ? new File([blob], fileName, {type: "image/png"}) : null;
    var touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    if (touch && file && navigator.canShare && navigator.canShare({files: [file]})) {
      return navigator.share({files: [file]}).catch(function () { /* share sheet dismissed */ });
    }
    var link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
  }

  button.addEventListener("click", function () {
    var month = selectedMonth();
    if (!month) return;
    button.disabled = true;
    Promise.all([loadLogo(), loadFonts()]).then(function (loaded) {
      var canvas = draw(month, loaded[0]);
      var fileName = "aniversariantes-" + month.name.normalize("NFD").replace(/[^a-z]/g, "") + ".png";
      return new Promise(function (resolve) { canvas.toBlob(resolve, "image/png"); })
        .then(function (blob) { return deliver(blob, fileName); });
    }).catch(function () { /* nothing to download if the logo or canvas fails */ })
      .then(function () { button.disabled = false; });
  });

  actions.hidden = false;
})();
