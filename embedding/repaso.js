"use strict";

const $ = id => document.getElementById(id);
const N = 113, tau = 2 * Math.PI;
const ids = Array.from({length: N}, (_, i) => i);
const mod = i => ((i % N) + N) % N;
const bounded = (value, max = N - 1) => Math.max(0, Math.min(max, Math.round(Number(value)) || 0));
const fmt = (v, prec = 3) => v.toFixed(prec).replace(".", ",").replace("-", "−");
const percent = n => fmt(n * 100, 2) + " %";
const int = n => n.toString().replace(/(\d)(?=\d{3}$)/, "$1 ");
const params = new URLSearchParams(location.search);
const inPipeline = window.parent !== window && params.get("pipeline") === "1";
if (inPipeline) {
  const closeOutput = () => {
    pause();
    window.parent.postMessage("close-output", "*");
  };
  $("back").textContent = "← Volver al modelo";
  $("back").onclick = event => { event.preventDefault(); closeOutput(); };
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeOutput();
  });
}
const sky = "var(--sky)", rose = "var(--rose)", gold = "var(--gold)", ink = "var(--ink)";
const tones = [sky, gold, ink, "#8bbfe2"];
const {snapshots, metrics} = trainingData;
const state = {
  x: bounded(params.get("x") ?? 112), y: bounded(params.get("y") ?? 3),
  axis: params.get("axis") === "y" ? "y" : "x", target: params.get("target") === "112" ? 112 : 65, classes: false,
  view: ["full","3d"].includes(params.get("view")) ? params.get("view") : "2d",
  page: "", k: 1, time: 0, playing: null, selected: new Set()
};
const sum = () => mod(state.x + state.y);
const angle = (k, i) => tau * k * i / N;

// Real Fourier series of a single coordinate. Row 113 is the '=' token.
function analyze(snapshot) {
  const raw = snapshot.values.slice(0, N);
  const mean = raw.reduce((a, b) => a + b) / N;
  const variance = raw.reduce((s, v) => s + (v - mean) ** 2, 0) / N;
  const modes = ids.slice(1, 57).map(k => {
    const a = 2 * raw.reduce((s, v, i) => s + v * Math.cos(angle(k, i)), 0) / N;
    const b = 2 * raw.reduce((s, v, i) => s + v * Math.sin(angle(k, i)), 0) / N;
    const power = (a * a + b * b) / (2 * variance);
    return {k, a, b, power};
  });
  return {raw, mean, modes};
}
const series = snapshots.map(analyze);
const last = series.at(-1);
const mainModes = [...last.modes].sort((a, b) => b.power - a.power).slice(0, 4);
const mainKeys = mainModes.map(m => m.k);
const component = (m, i) => m.a * Math.cos(angle(m.k, i)) + m.b * Math.sin(angle(m.k, i));
function reconstruct(source, keys) {
  const modes = Array.from(keys, k => source.modes[k - 1]);
  return {
    signal: ids.map(i => modes.reduce((s, m) => s + component(m, i), source.mean)),
    power: modes.reduce((s, m) => s + m.power, 0)
  };
}
state.selected.add(mainKeys[0]);

const pages = {
  ondas: {
    title: "Las ondas del embedding", label: "Pesos reales · Primera dimensión", start: 837,
    note: 'Tomamos E₁ para los 113 números en la época 15 000. La transformada de Fourier separa la señal en ondas. Cada k cuenta los ciclos de una onda. La curva dorada suma las ondas activas y el valor medio. El token «=» queda fuera del cálculo.'
  },
  reloj: {
    title: "Sumar es girar", label: "Modelo geométrico · Módulo 113", start: 1019,
    note: 'Cada token t se coloca en el ángulo 2πkt / 113. α representa a x y β a y. Al sumar los ángulos, una vuelta completa vuelve al mismo punto. k = 1 es el reloj de referencia. Las otras cuatro frecuencias provienen del embedding. Las agujas ilustran la identidad trigonométrica.'
  },
  fourier: {
    title: "Una neurona, tres ondas", label: "MLP · Neurona 288 después de ReLU", start: 1261,
    note: "La superficie superior es la activación real en «=». Una transformada de Fourier 2D permite extraer dos ondas individuales y un producto. La frecuencia base en este modelo es k = 5. Cada capa usa su propia escala vertical. El porcentaje mide la variación explicada en los 12 769 pares. " +
      "Media " + fmt(FourierStack.data.mean) + ". Las fases se expresan en radianes. φ₁ = " + fmt(FourierStack.data.terms[2][1]) +
      ", φ₂ = " + fmt(FourierStack.data.terms[2][2]) + ", φᵧ = " + fmt(FourierStack.data.terms[1][1]) +
      ", φₓ = " + fmt(FourierStack.data.terms[0][1]) + "."
  },
  salida: {
    title: "El vector de salida", label: "Salida · Puntuaciones antes de softmax", start: 1340,
    note: 'El mapa y los cortes en x e y muestran el logit medido de la clase elegida. En 3D, la línea dorada reproduce el corte completo, incluso detrás de otras crestas. «Corte 3D» lo aísla. «113 respuestas» aproxima todas las clases c mediante cuatro ondas de Fourier en x + y − c. En la superficie de respuestas, c es la clase y s es la suma módulo 113. El ajuste explica ' + percent(logitData.variance) + ' de la variación de los logits y el máximo coincide con el modelo en los 12 769 pares.'
  },
  entrenamiento: {
    title: "De memorizar a generalizar", label: "Entrenamiento · Semilla 0", start: 1598,
    note: 'Se entrenó con el 30 % de los pares y se evaluó con el resto. Los aciertos se midieron cada 10 épocas. Cada 500 se guardaron los pesos. En cada etapa medimos qué parte de la variación de E₁ explican las cuatro frecuencias dominantes del final. Este porcentaje describe el embedding y no mide la precisión de la red.'
  }
};

function line(x1, y1, x2, y2, cls = "grid") {
  return `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
}
function text(x, y, content, anchor = "middle") {
  return `<text x="${x}" y="${y}" text-anchor="${anchor}">${content}</text>`;
}
function marker(x, y, color, r = 5) {
  return `<circle cx="${x}" cy="${y}" r="${r}" stroke="${color}" fill="var(--bg)" stroke-width="2.5"/>`;
}
function path(values, x, y, color, opacity = 1) {
  const points = values.map((v, i) => x(i).toFixed(2) + "," + y(v).toFixed(2)).join(" ");
  return `<polyline points="${points}" class="trace" stroke="${color}" opacity="${opacity}"/>`;
}
const xAt = i => 61 + 584 * i / 112;
const yAt = v => 130 - v * 318;
const chartTicks = [0, 28, 56, 84, 112];
function axes(ys, mapY, xs = chartTicks, mapX = xAt) {
  return ys.map(([value, label]) => line(61, mapY(value), 645, mapY(value), value === 0 ? "axis" : "grid") +
    text(50, mapY(value) + 5, label, "end")).join("") +
    xs.map(i => line(mapX(i), 16, mapX(i), 244) + text(mapX(i), 269, int(i))).join("");
}
function signalPlot(source, fit, showToken) {
  const labels = [-.3, -.15, 0, .15, .3].map(v => [v, String(v).replace(".", ",")]);
  const x = xAt(state[state.axis]);
  return axes(labels, yAt) + path(source.raw, xAt, yAt, ink, .72) +
    path(fit.signal, xAt, yAt, gold) + (showToken ? line(x, 16, x, 244, "guide") +
    marker(x, yAt(source.raw[state[state.axis]]), ink, 6) + marker(x, yAt(fit.signal[state[state.axis]]), gold, 3) : "");
}
function onDrag(id, callback) {
  const svg = $(id);
  function read(event) {
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    callback(p.x, p.y);
  }
  svg.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    svg.setPointerCapture(event.pointerId);
    read(event);
  });
  svg.addEventListener("pointermove", event => {
    if (svg.hasPointerCapture(event.pointerId)) read(event);
  });
}

$("components").innerHTML = mainModes.map((m, index) => {
  const wave = ids.map(i => component(m, i));
  const amp = Math.hypot(m.a, m.b);
  return `<button data-k="${m.k}" style="--tone:${tones[index]}" aria-label="Frecuencia ${m.k}, ${percent(m.power)}">
    <span>k ${m.k}</span>
    <svg viewBox="0 0 260 64" aria-hidden="true">${line(0, 32, 260, 32)}
      ${path(wave, i => i * 260 / 112, v => 32 - 26 * v / amp, "currentColor")}</svg>
    <small>${percent(m.power)}</small>
  </button>`;
}).join("");
$("components").addEventListener("click", event => {
  const btn = event.target.closest("button");
  if (!btn) return;
  const k = Number(btn.dataset.k);
  if (!state.selected.delete(k)) state.selected.add(k);
  drawWaves();
});
$("all").onclick = () => {
  state.selected = new Set(state.selected.size === 4 ? [] : mainKeys);
  drawWaves();
};
function drawWaves() {
  const fit = reconstruct(last, state.selected);
  document.querySelectorAll("#components button").forEach(b => b.setAttribute("aria-pressed", state.selected.has(+b.dataset.k)));
  $("all").textContent = state.selected.size === 4 ? "Ninguna" : "Todas";
  $("wavePlot").innerHTML = signalPlot(last, fit, true);
  $("variance").textContent = percent(fit.power);
  const token = state[state.axis];
  $("e-value").textContent = `E₁(${state.axis} = ${token}) = ${fmt(last.raw[token], 4)}`;
  $("approx").textContent = `≈ ${fmt(fit.signal[state[state.axis]], 4)}`;
  axisSlider("token");
  if ($("pair").open) drawPair();
}
onDrag("wavePlot", x => change(state.axis, (x - 61) * 112 / 584));

function sliceAlong(values, axis) {
  return ids.map(i => values[axis === "x" ? i*N + state.y : state.x*N + i]);
}
function opposite() { return state.axis === "x" ? "y" : "x"; }
// Keep the selected embedding fixed, and sweep the other token through the MLP.
function drawPair() {
  const traces = logitData.mlp.map(m => sliceAlong(m.values, opposite()));
  const xPos = i => 44 + i * 464 / 112;
  const color = i => Surface.palette(.24 + .76*i/112);
  const y = state[opposite()];
  $("signals").innerHTML = line(xPos(y), 5, xPos(y), 225, "guide") +
    traces.map((values, row) => {
      const center = 59 + row * 112;
      const point = i => center - 4.7 * values[i];
      return text(17, center + 5, logitData.mlp[row].dimension) + line(44, center, 508, center, "axis") +
        ids.map(i => `<circle cx="${xPos(i)}" cy="${point(i)}" r="2.3" fill="${color(i)}"/>`).join("") +
        marker(xPos(y), point(y), gold, 6);
    }).join("");
  const px = i => traces[0][i] * 9.6, py = i => -traces[1][i] * 9.6;
  $("scatter").innerHTML = line(-114,0,114,0,"axis") + line(0,-114,0,114,"axis") +
    text(122, 5, 72) + text(0,-118,95) +
    ids.map(i => `<circle cx="${px(i)}" cy="${py(i)}" r="3" fill="${color(i)}"/>`).join("") +
    marker(px(y), py(y), gold, 6);
  axisSlider("varyY", opposite());
}
$("pair").ontoggle = () => {
  if (!$("pair").open) return;
  drawPair();
  $("pair").scrollIntoView({block: "nearest"});
};
$("varyY").oninput = e => change(opposite(), e.target.value);
onDrag("signals", x => change(opposite(), (x - 44) * 112 / 464));

const turns = [1, ...mainKeys.slice().sort((a,b) => a-b)];
$("turns").innerHTML = turns.map(k => `<button data-turn="${k}">${k}</button>`).join("");
$("turns").onclick = e => {
  if (!e.target.dataset.turn) return;
  state.k = Number(e.target.dataset.turn);
  drawClocks();
};
const radius = 103;
const ticks = ids.map(t => {
  const a = angle(1, t);
  return `<circle cx="${radius * Math.cos(a)}" cy="${-radius * Math.sin(a)}" r="${t === 0 ? 3.4 : 1.65}" fill="var(--ink-soft, #93856c)"/>`;
}).join("");
function dial(id, value, symbol) {
  const turn = mod(state.k * value);
  const a = angle(1, turn), dx = radius * Math.cos(a), dy = -radius * Math.sin(a);
  const start = angle(state.k, state.x);
  const base = id === "dialResult" ?
    `<path d="M0 0 L${radius*Math.cos(start)} ${-radius*Math.sin(start)}" stroke="${sky}" stroke-width="2" stroke-dasharray="4 5"/>` : "";
  $(id).innerHTML = ticks + line(-111, 0, 111, 0, "axis") + line(0,-111,0,111,"axis") + base +
    `<path d="M0 0 H${dx} V${dy}" stroke="currentColor" stroke-opacity=".6" stroke-width="2" stroke-dasharray="4 3" fill="none"/>
     <path d="M0 0 L${dx} ${dy}" stroke="currentColor" stroke-width="2.6"/>
     <circle r="4" fill="currentColor"/><circle cx="${dx}" cy="${dy}" r="6.5" fill="currentColor"/>
     <text x="${dx*1.19}" y="${dy*1.19+6}" text-anchor="middle" style="fill:currentColor;font-style:italic">${symbol}</text>`;
}
function drawClocks() {
  document.querySelectorAll("[data-turn]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.turn === state.k));
  dial("dialX", state.x, "α");
  dial("dialY", state.y, "β");
  dial("dialResult", sum(), "α+β");
  setSlider("clockX", state.x);
  setSlider("clockY", state.y);
  $("turnResult").textContent = `${state.x} + ${state.y} ≡ ${sum()}`;
  $("cosResult").textContent = " ≈ " + fmt(Math.cos(angle(state.k, sum())));
  if ($("products").open) drawProducts();
}
for (const axis of ["x", "y"]) {
  onDrag("dial" + axis.toUpperCase(), (x, y) => {
    if (Math.hypot(x, y) < 8) return;
    const turn = mod(Math.round(Math.atan2(-y, x) * N / tau));
    // Each non-zero k permutes the 113 angles, so a dragged angle has a unique token.
    change(axis, ids.find(i => mod(i * state.k) === turn));
  });
}

const paintMap = Surface.paint;
function drawCursor(svg) {
  const x = state.x + .5, y = 112.5 - state.y;
  svg.innerHTML = `<path d="M${x} 0V113M0 ${y}H113" stroke="#fff9d9" stroke-width=".35" stroke-opacity=".8"/>
    <circle cx="${x}" cy="${y}" r="2" fill="none" stroke="#12110b" stroke-width="1.25"/>
    <circle cx="${x}" cy="${y}" r="2" fill="none" stroke="#fffbd9" stroke-width=".62"/>`;
}
const products = [...document.querySelectorAll("#products figure")];
let paintedFrequency;
function drawProducts() {
  const cos = ids.map(v => Math.cos(angle(state.k, v)));
  const sin = ids.map(v => Math.sin(angle(state.k, v)));
  const factors = [
    (x, y) => cos[x] * cos[y],
    (x, y) => sin[x] * sin[y],
    (x, y) => cos[x] * cos[y] - sin[x] * sin[y]
  ];
  products.forEach((figure, index) => {
    const factor = factors[index];
    if (paintedFrequency !== state.k) {
      const data = ids.flatMap(x => ids.map(y => factor(x, y)));
      paintMap(figure.querySelector("canvas"), data, -1, 1);
    }
    figure.querySelector("output").textContent = fmt(factor(state.x, state.y));
    drawCursor(figure.querySelector("svg"));
  });
  paintedFrequency = state.k;
}
$("products").ontoggle = () => {
  if (!$("products").open) return;
  drawProducts();
  $("products").scrollIntoView({block: "nearest"});
};
for (const id of ["sinMap","cosMap","sumMap"]) {
  onDrag(id, (x,y) => setPair(Math.floor(x), 112 - Math.floor(y)));
}
const stack = FourierStack;
const amplitudes = stack.data.terms.map(([amp]) => amp).reverse();
$("terms").innerHTML = stack.layers.map((layer,i) =>
  `<button data-layer="${i}" style="--tone:${layer.color}"><b>${layer.name}</b>
    <span>${fmt(amplitudes[i])} ${layer.formula}</span><output></output></button>`).join("");
function refreshStack() {
  stack.rebuild();
  drawStack();
}
$("terms").onclick = e => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const layer = stack.layers[btn.dataset.layer];
  layer.enabled = !layer.enabled;
  refreshStack();
};
$("resetTerms").onclick = () => {
  const enable = stack.layers.some(l => !l.enabled);
  stack.layers.forEach(l => l.enabled = enable);
  refreshStack();
};
function drawStack() {
  const {x,y,axis} = state, i = x*N+y, pos = state[axis];
  stack.draw($("stack"), x, y, axis);
  $("actualZ").textContent = `z(${x}, ${y}) = ${fmt(stack.data.values[i])}`;
  $("resetTerms").textContent = stack.layers.every(l => l.enabled) ? "Ninguna" : "Todas";
  document.querySelectorAll("#terms button").forEach((b,j) => {
    const layer = stack.layers[j];
    b.setAttribute("aria-pressed",layer.enabled);
    b.querySelector("output").textContent = fmt(layer.values[i]);
  });
  const yAt = v => 222 - 81*v;
  const raw = sliceAlong(stack.data.values,axis);
  const fit = sliceAlong(stack.fit.values,axis);
  const px = xAt(pos);
  $("slice").innerHTML = axes([0,1,2].map(v=>[v,v]),yAt) + path(raw,xAt,yAt,ink) +
    path(fit,xAt,yAt,gold) + line(px,16,px,244,"guide") +
    marker(px,yAt(raw[pos]),ink,6) + marker(px,yAt(fit[pos]),gold,3);
  $("sliceName").textContent = `Corte en ${axis} · ${opposite()} = ${state[opposite()]}`;
  $("prediction").textContent = "Ajuste ≈ " + fmt(fit[pos]);
  $("explained").textContent = percent(stack.fit.power);
  axisSlider("sliceToken");
}
onDrag("slice", px => change(state.axis,(px - 61)*112/584));

const maps = {65:logitData.scores65, 112:window.GROKKING_SURFACE_DATA.surfaces.logit_112.values.flat()};
// The four-mode approximation depends only on the class c and modular sum s.
const responseProfile = ids.map(d => logitData.components.reduce((value,m) =>
  value + m.amplitude * Math.cos(angle(m.k,d) + m.phase), logitData.mean));
const responseSurface = ids.flatMap(c => ids.map(s => responseProfile[mod(s-c)]));
const projections = {65:Surface.project(maps[65]),112:Surface.project(maps[112])};
const mapLayout = {left:55, top:38, size:350};
const scoreY = v => 133 - v*2;
function drawScores(rotating = false) {
  const {axis,target,classes,x,y,view} = state;
  const estimated = classes && view !== "2d";
  const values = maps[target];
  const canvas = $("map");
  const ctx = canvas.getContext("2d");
  ctx.setTransform(2,0,0,2,0,0);
  ctx.clearRect(0,0,480,430);
  const scores = classes ? ids.map(c => responseSurface[c*N+sum()]) : sliceAlong(values,axis);
  const best = scores.indexOf(Math.max(...scores));
  const selected = classes ? target : state[axis];
  const px = xAt(selected);
  if (view === "full") {
    Terrain.draw(ctx,classes ? responseSurface : values,scores,classes ? "c" : axis,
      classes ? sum() : state[opposite()],selected,best);
    canvas.setAttribute("aria-label",classes ? "Superficie 3D de respuestas por clase y suma modular" :
      `Superficie 3D del logit ${target}. Corte en ${axis} con ${opposite()} igual a ${state[opposite()]}`);
  } else if (view === "3d") {
    Ridge.draw(ctx,scores,selected,best,classes ? "c" : axis);
    canvas.setAttribute("aria-label",classes ? "Cresta 3D de las 113 respuestas aproximadas" :
      `Cresta 3D del logit ${target} en ${axis}, con ${opposite()} igual a ${state[opposite()]}`);
  } else {
    projections[target](ctx, mapLayout, x,y,1,classes ? "" : axis);
    canvas.setAttribute("aria-label", "Mapa del logit " + target);
  }
  if (rotating) return;
  canvas.classList.toggle("ridge",view !== "2d");
  document.querySelectorAll("[data-view]").forEach(b =>
    b.setAttribute("aria-pressed", b.dataset.view === view));
  document.querySelectorAll("[data-class]").forEach(b => b.setAttribute("aria-pressed",+b.dataset.class === target));
  document.querySelectorAll("[data-profile]").forEach(b =>
    b.setAttribute("aria-pressed",b.dataset.profile === (classes ? "classes" : axis)));
  $("scoreType").textContent = estimated ? "Estimación" : "Logit real";
  $("score65").textContent = estimated ? "≈ " + fmt(scores[selected]) : fmt(values[x*N+y]);
  $("scorePlot").innerHTML = axes([[-40,"−40"], [0,"0"], [40,"40"]], scoreY) +
    line(px,16,px,244,"guide") + path(scores,xAt,scoreY,gold) +
    marker(xAt(best),scoreY(scores[best]),ink,6) + marker(px,scoreY(scores[selected]),gold,4);
  $("scorePlot").classList.toggle("drag",!classes);
  $("scoreLabel").textContent = classes ? "Aproximación" : `Logit ${target} · ${opposite()} = ${state[opposite()]}`;
  $("winner").textContent = classes ? "Máximo en " + best : `Pico en ${axis} = ${best}`;
  $("fit65").textContent = classes && !estimated ? `L(${target}) ≈ ${fmt(scores[target],2)}` : "";
  $("scorePlot").setAttribute("aria-label", $("scoreLabel").textContent + ". " + $("winner").textContent);
  $("scoreHint").textContent = view === "full" ?
    (classes ? "Arrastra para girar. La línea dorada recorre las clases para la suma s = " + sum() + "." :
      "Arrastra para girar. Pulsa la superficie para elegir un par o la línea dorada para recorrer el corte.") :
    view === "3d" ?
    (classes ? "Arrastra para girar. La cresta muestra las 113 puntuaciones aproximadas." :
      `Arrastra para girar. Pulsa la cresta para elegir ${axis}.`) :
    classes ? "Cada punto representa una posible respuesta. La puntuación más alta da la predicción." :
    `La línea continua del mapa marca el corte. La curva recorre ${axis} con ${opposite()} fijo.`;
  axisSlider("slideX");
}
$("dimensions").onclick = e => {
  if (!e.target.dataset.view) return;
  state.view = e.target.dataset.view;
  drawScores();
};
$("classes").onclick = e => {
  if (!e.target.dataset.class) return;
  state.target = Number(e.target.dataset.class);
  drawScores();
};
$("profile").onclick = e => {
  const option = e.target.closest("button")?.dataset.profile;
  if (option === "classes") state.classes = true;
  else if (option) chooseAxis(option);
  setPair(state.x,state.y);
};
onDrag("scorePlot", px => {
  if (!state.classes) change(state.axis,(px - 61)*112/584);
});
function mapPosition(event) {
  const rect = $("map").getBoundingClientRect();
  return [(event.clientX-rect.left)*480/rect.width, (event.clientY-rect.top)*430/rect.height];
}
function pickMap(px,py) {
  const {left,top,size} = mapLayout;
  const x = bounded((px-left)*112/size), y = bounded((top+size-py)*112/size);
  pickPair(x,y);
}
function pickPair(x,y) {
  if ($("lock").checked) change(state.axis,state.axis === "x" ? x : y);
  else setPair(x,y);
}
let orbit = null;
$("map").onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0) return;
  $("map").setPointerCapture(e.pointerId);
  orbit = state.view === "full" ? Terrain : state.view === "3d" ? Ridge : null;
  if (orbit) orbit.start(...mapPosition(e));
  else pickMap(...mapPosition(e));
};
$("map").onpointermove = e => {
  if (!$("map").hasPointerCapture(e.pointerId)) return;
  if (!orbit) pickMap(...mapPosition(e));
  else if (orbit.move(...mapPosition(e))) drawScores(true);
};
$("map").onpointerup = e => {
  if (!orbit || !$("map").hasPointerCapture(e.pointerId)) return;
  const pick = orbit.finish();
  orbit = null;
  if (pick === null) return;
  if (pick.index !== undefined) {
    if (!state.classes) change(state.axis,pick.index);
  } else if (state.classes) {
    if (!$("lock").checked) change(state.axis,mod(pick.y-state[opposite()]));
  } else pickPair(pick.x,pick.y);
};
$("map").onpointercancel = () => { orbit?.finish(); orbit=null; };
document.querySelectorAll("[data-pair]").forEach(b => b.onclick = () => {
  $("lock").checked = false;
  setPair(...b.dataset.pair.split(",").map(Number));
});

// The weights come from saved checkpoints. The accuracy lines use every evaluation.
const epochX = epoch => 61 + 584 * epoch / metrics.at(-1)[0];
const accuracyY = value => 240 - 215 * value;
const accuracyChart = axes([[0,"0"], [.5,"50"], [1,"100"]], accuracyY, [0, 5000, 10000, 15000], epochX) +
  [1,2].map(col => path(metrics.map(row => row[col]), i => epochX(metrics[i][0]), accuracyY, col === 1 ? sky : gold)).join("");
$("milestones").innerHTML = [0, 11, 12, 29].map(i => `<button data-index="${i}">${int(snapshots[i].epoch)}</button>`).join("");
$("milestones").onclick = e => {
  if (e.target.dataset.index !== undefined) moveTime(+e.target.dataset.index);
};
function drawTraining() {
  const snap = snapshots[state.time];
  const fit = reconstruct(series[state.time], mainKeys);
  $("time").value = state.time;
  $("time").setAttribute("aria-valuetext", int(snap.epoch) + " épocas");
  $("epoch").textContent = "Época " + int(snap.epoch);
  $("trainValue").textContent = "Entrenamiento " + percent(snap.train);
  $("testValue").textContent = "Prueba " + percent(snap.test);
  $("power").textContent = percent(fit.power);
  $("trainingPlot").innerHTML = signalPlot(series[state.time], fit, false);
  const surface = logitData.training65[state.time];
  const pixels = Uint8Array.from(atob(surface.pixels), ch => ch.charCodeAt(0));
  paintMap($("trainingMap"), pixels, 0, 255);
  $("trainingMap").setAttribute("aria-label",
    `Logit de 65 en la época ${snap.epoch}. Mínimo ${fmt(surface.low,1)}, máximo ${fmt(surface.high,1)}.`);
  const x = epochX(snap.epoch);
  $("accuracy").innerHTML = accuracyChart + line(x,16,x,244,"guide") +
    marker(x, accuracyY(snap.train), sky, 7) + marker(x, accuracyY(snap.test), gold, 4);
  $("progress").textContent = snap.test === 1
    ? "La red ya acierta en todos los pares de prueba. Las ondas siguen cambiando."
    : snap.test < .2
      ? "La red acierta en los ejemplos de entrenamiento. ¿Qué ocurre con los pares que nunca vio?"
      : "Compara las épocas 6 000 y 6 500. La precisión de prueba sube mientras se definen las ondas.";
  document.querySelectorAll("[data-index]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.index === state.time));
}
function pause() {
  clearInterval(state.playing);
  state.playing = null;
  $("play").textContent = state.time === snapshots.length - 1 ? "↺ Repetir" : "▶ Recorrer";
}
function moveTime(index) {
  state.time = bounded(index, snapshots.length - 1);
  pause();
  drawTraining();
}
$("time").max = snapshots.length - 1;
$("time").oninput = e => moveTime(e.target.value);
onDrag("accuracy", px => moveTime((px - 61) * snapshots.length / 584 - 1));
$("play").onclick = () => {
  if (state.playing !== null) return pause();
  if (state.time === snapshots.length - 1) moveTime(0);
  $("play").textContent = "Ⅱ Pausar";
  state.playing = setInterval(() => {
    state.time++;
    drawTraining();
    if (state.time === snapshots.length - 1) pause();
  }, 540);
};
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
window.addEventListener("pagehide", pause);

const views = {ondas: drawWaves, reloj: drawClocks, fourier: drawStack, salida: drawScores, entrenamiento: drawTraining};
function setSlider(id, value) {
  $(id).value = value;
  $(id + "Val").textContent = value;
}
function axisSlider(id, axis = state.axis) {
  setSlider(id, state[axis]);
  $(id).previousElementSibling.textContent = axis;
  $(id).setAttribute("aria-label", "Recorrer " + axis);
}
function chooseAxis(axis) {
  state.axis = axis;
  state.classes = false;
}
document.querySelectorAll(".axis-btn").forEach(btn => btn.onclick = () => {
  chooseAxis(btn.dataset.axis);
  setPair(state.x, state.y);
});
function setPair(x, y) {
  state.x = bounded(x);
  state.y = bounded(y);
  $("x").value = state.x;
  $("y").value = state.y;
  $("sum").textContent = sum();
  const query = "?x=" + state.x + "&y=" + state.y;
  $("back").href = "index.html" + query + "&axis=" + state.axis + "#embedding";
  document.querySelectorAll(".axis-btn").forEach(btn => {
    btn.setAttribute("aria-pressed", state.axis === btn.dataset.axis);
  });
  const next = Object.keys(pages)[Object.keys(pages).indexOf(state.page) + 1];
  if (inPipeline) $("next").target = next ? "_self" : "_top";
  $("next").href = next ? "#" + next : $("back").href;
  $("next").textContent = (next || "Embedding") + " →";
  views[state.page]();
}
function change(axis, raw) {
  const value = bounded(raw);
  const lock = state.page === "salida" && $("lock").checked;
  if (axis === "x") setPair(value, lock ? mod(sum() - value) : state.y);
  else setPair(lock ? mod(sum() - value) : state.x, value);
}
for (const axis of ["x", "y"]) {
  $(axis).oninput = e => {
    if (e.target.value === "") return;
    if (state.page === "ondas" && !$("pair").open) chooseAxis(axis);
    change(axis, e.target.value);
  };
  $(axis).onblur = () => { $(axis).value = state[axis]; };
}
for (const id of ["token", "sliceToken", "slideX"]) $(id).oninput = e => change(state.axis, e.target.value);
$("clockX").oninput = e => change("x", e.target.value);
$("clockY").oninput = e => change("y", e.target.value);

function openPage() {
  pause();
  const hash = location.hash.slice(1);
  state.page = Object.hasOwn(pages, hash) ? hash : "ondas";
  const page = pages[state.page];
  for (const a of document.querySelectorAll("#chapters a")) {
    const id = a.hash.slice(1);
    $(id).hidden = id !== state.page;
    if (id === state.page) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  $("heading").textContent = page.title;
  document.title = page.title + " · Grokking";
  $("kicker").textContent = page.label;
  $("method").textContent = page.note;
  $("classic").hidden = state.page !== "salida";
  $("explanation").open = false;
  $("example").hidden = state.page === "entrenamiento";
  document.querySelectorAll(".axis-btn").forEach(btn => btn.disabled = state.page === "reloj");
  $("video").href = "https://www.youtube.com/watch?v=D8GOeCFFby4&t=" + page.start + "s";
  $("video").textContent = "Welch Labs · " + Math.floor(page.start / 60) + ":" + String(page.start % 60).padStart(2, "0") + " ↗";
  setPair(state.x, state.y);
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", openPage);
openPage();
