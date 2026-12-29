const $ = (s) => document.querySelector(s),
  canvas = $("canvas"),
  ctx = canvas.getContext("2d"),
  screenEl = $("#screen"),
  start = $("#start"),
  hud = $("#hud"),
  pauseBtn = $("#pause"),
  controls = $("#controls"),
  count = $("#count");
let W,
  H,
  dpr,
  touch = matchMedia("(pointer:coarse)").matches;
function resize() {
  W = innerWidth;
  H = innerHeight;
  dpr = Math.min(devicePixelRatio, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
}
onresize = resize;
resize();
if (touch)
  $("#help").textContent = "Mit ◀ ▶ lenken · Bremse halten für Rückwärtsgang";

let custom;
try {
  custom = JSON.parse(localStorage.apexCircuit);
} catch {}
if (validTrack(custom)) circuits.Eigenbau = custom;
for (let [id, items] of [
  ["#track", circuits],
  ["#car", garage],
])
  for (let label in items) $(id).add(new Option(label, label));
let track, N, lengthM, vehicle, recordKey;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function build(points) {
  track = [];
  N = points.length * 100;
  lengthM = 0;

  for (let i = 0; i < N; i++) {
    let t = (i % 100) / 100,
      j = Math.floor(i / 100);
    function coord(k) {
      let [a, b, c, d] = [-1, 0, 1, 2].map(
        (n) => points[(j + n + points.length) % points.length][k],
      );
      return (
        b +
        0.5 *
          t *
          (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
      );
    }
    let p = { x: coord(0), y: coord(1) };
    if (i) lengthM += dist(p, track[i - 1]);
    p.s = lengthM;
    track.push(p);
  }
  lengthM += dist(track[0], track[N - 1]);
}
const at = (i) => track[((i % N) + N) % N],
  angle = (i) =>
    Math.atan2(at(i + 1).y - at(i - 1).y, at(i + 1).x - at(i - 1).x);
function ahead(i, d) {
  while (d > 0) {
    d -= dist(at(i), at(i + 1));
    i++;
  }
  return i;
}
function lane(i, l) {
  let p = at(i),
    a = angle(i);
  return { x: p.x - Math.sin(a) * l, y: p.y + Math.cos(a) * l, a };
}
const map = document.createElement("canvas");
map.width = 3000;
map.height = 2200;
const g = map.getContext("2d");
g.translate(460, 460);
let seed = 18;
function rnd() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function rect(c, col, x, y, w, h) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
}
function dot(c, col, x, y, r) {
  c.fillStyle = col;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
}
function paint() {
  seed = 18;
  g.setLineDash([]);
  rect(
    g,
    { "Sunset Bay": "#bc7149", "Ice Peak": "#95b9c9" }[$("#track").value] ||
      "#23675a",
    -460,
    -460,
    3000,
    2200,
  );
  for (let i = 0; i < 58000; i++)
    rect(
      g,
      i % 2 ? "#ffffff09" : "#001f2921",
      rnd() * 3000 - 460,
      rnd() * 2200 - 460,
      rnd() * 25,
      3,
    );
  g.beginPath();
  track.forEach((p) => g.lineTo(p.x, p.y));
  g.closePath();
  function stripe(color, width, dash = []) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.setLineDash(dash);
    g.stroke();
  }
  stripe("#164241", 242);
  stripe("#88a599", 222);
  stripe("#142832", 216);
  stripe("#456065", 204);
  stripe("#f2efe1", 188);
  stripe("#ff5839", 188, [22, 22]);
  stripe("#333b4a", 166);
  stripe("#eef1dc", 160);
  stripe("#384150", 155);
  stripe("#333c4b", 124);
  stripe("#384150", 70);
  stripe("#ffffff40", 2, [24, 26]);
  for (let i = 0; i < 5000; i++) {
    let x = rnd() * 3000 - 460,
      y = rnd() * 2200 - 460,
      r = 12 + rnd() * 27;
    if (
      track.some(
        (p, j) => j % 8 === 0 && Math.hypot(p.x - x, p.y - y) < 131 + r,
      )
    )
      continue;
    dot(g, "#0b292d80", x + 9, y + 12, r + 3);
    dot(g, "#0d3838", x, y, r);
    dot(g, rnd() < 0.5 ? "#155047" : "#1c5949", x - 3, y - 5, r * 0.86);
    dot(g, "#28705a", x - r * 0.23, y - r * 0.4, r * 0.48);
    dot(g, "#4c9366", x - r * 0.32, y - r * 0.58, r * 0.22);
  }
  for (let j = 0; j < 20; j++)
    for (let k = 0; k < 3; k++)
      rect(
        g,
        (j + k) % 2 ? "#fff" : "#121b27",
        950 + k * 8,
        1000 + j * 8,
        8,
        8,
      );
}
const colors = [
  "#ddff33",
  "#ff563e",
  "#54daff",
  "#ffae23",
  "#ed78ec",
  "#fafafa",
];
let cars,
  me,
  state = "menu",
  time = 0,
  keys = {},
  best = 0,
  flash = 0;

function setup(points) {
  let name = $("#track").value;
  vehicle = garage[$("#car").value];
  colors[0] = vehicle[0];
  $("#name").textContent = name.toUpperCase();
  build(points || circuits[name]);
  paint();
  grid();
  recordKey =
    name === "Pine Valley" && vehicle === Object.values(garage)[0]
      ? "apexRushBest"
      : "rush:" + JSON.stringify(points || circuits[name]) + vehicle[0];
  best = 0;
  try {
    best = Number(localStorage[recordKey]) || 0;
  } catch {}
  $("#info").textContent = best
    ? "Bestzeit " + fmt(best)
    : "6 Fahrer / Startplatz 6";
}
$("#track").onchange = $("#car").onchange = () => setup();
$("#back").onclick = () => location.reload();

const fmt = (t) =>
  Math.floor(t / 60) + ":" + (t % 60).toFixed(2).padStart(5, "0");
function grid() {
  cars = colors.map((color, k) => {
    let i = 0,
      d = 48 + (5 - k) * 48;
    while (d > 0) {
      d -= dist(at(i), at(i - 1));
      i--;
    }
    let l = k % 2 ? 34 : -34,
      p = lane(i, l);
    return { ...p, color, i, v: 0, l, progress: at(i).s - lengthM, finish: 0 };
  });
  me = cars[0];
}
setup();
$("#info").textContent = best
  ? "Bestzeit  " + fmt(best)
  : "6 Fahrer   /   Startplatz 6";
function car(a) {
  let c = ctx;
  c.save();
  c.translate(a.x, a.y);
  c.rotate(a.a);
  rect(c, "#07132388", -22, -11, 48, 29);
  for (let x of [-17, 10])
    for (let y of [-14, 9]) rect(c, "#111720", x, y, 10, 5);
  c.fillStyle = a.color;
  c.beginPath();
  c.roundRect(-22, -12, 45, 24, 6);
  c.fill();
  rect(c, "#102133", -13, -10, 23, 20);
  rect(c, a.color, -8, -9, 12, 18);
  rect(c, "#ffffff60", -7, -9, 10, 2);
  rect(c, "#7796a7", 7, -8, 2, 16);
  for (let y of [-10, 5]) {
    rect(c, "white", 19, y, 4, 5);
    rect(c, "#ff232f", -22, y, 3, 5);
  }
  rect(c, "#131d29", -21, -14, 5, 28);
  rect(c, "#111c2a", 13, -5, 3, 10);
  if (a === me && vehicle[1] === 390) rect(c, "white", -18, -2, 38, 4);
  if (a === me && vehicle[1] === 326) rect(c, "#122535", -23, -17, 6, 34);
  c.restore();
}
function ui() {
  $("#options").hidden = state !== "menu";
  $("#back").hidden = state === "menu";
  let overlay = ["menu", "pause", "end"].includes(state);
  screenEl.hidden = !overlay;
  hud.hidden = pauseBtn.hidden = overlay;
  controls.hidden = overlay || !touch;
  $("#reset").hidden = state !== "pause";
  count.textContent = "";
}
function begin() {
  if (state === "pause") {
    state = "race";
  } else {
    grid();
    time = 0;
    flash = 0;
    state = "ready";
    timer = 3;
  }
  ui();
  start.blur();
}
let timer = 3;
function pause() {
  if (peer) {
    if (confirm("Duell verlassen?")) location.reload();
    return;
  }
  if (state === "race") {
    state = "pause";
    keys = {};
    start.textContent = "WEITER　❯";
    $("#info").textContent = "Pause · " + fmt(time);
    ui();
  } else if (state === "pause") begin();
}
start.onclick = begin;
pauseBtn.onclick = pause;
$("#reset").onclick = () => {
  state = "menu";
  begin();
};
onblur = () => {
  keys = {};
  if (state === "race" && !peer) pause();
};
const key = (e) =>
  ({ ArrowUp: "w", ArrowDown: "s", ArrowLeft: "a", ArrowRight: "d" })[e.key] ||
  e.key.toLowerCase();
onkeydown = (e) => {
  if (document.querySelector("dialog[open]")) return;
  let k = key(e);
  keys[k] = true;
  if (e.repeat) return;
  if (k === "p" || k === "escape") pause();
  if (k === "enter" || k === " ") {
    if (e.target === $("#edit")) return;
    e.preventDefault();
    if (!screenEl.hidden) start.click();
  }
};
onkeyup = (e) => {
  keys[key(e)] = false;
};
for (let b of controls.children) {
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId);
    keys[b.dataset.key] = true;
    b.className = "down";
  };
  b.onlostpointercapture = () => {
    keys[b.dataset.key] = false;
    b.className = "";
  };
}
const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
function step(dt) {
  if (state === "ready") {
    timer -= dt;
    count.textContent = Math.ceil(timer);
    if (timer <= 0) state = "race";
    return;
  }
  if (state !== "race") return;
  if (peer && me.finish) {
    finishDuel();
    return;
  }
  time += dt;
  flash -= dt;
  count.textContent = time < 0.7 ? "LOS!" : "";
  for (let [k, c] of cars.entries()) {
    if (c.finish) continue;
    if (!k) {
      let gas = keys.w ? 1 : keys.s ? -1 : 0;
      c.v = clamp(
        c.v +
          (gas
            ? (gas * c.v < 0 ? 390 : vehicle[2]) * gas * dt
            : -clamp(c.v, -65 * dt, 65 * dt)),
        -115,
        vehicle[1],
      );
      c.a +=
        ((keys.d ? 1 : 0) - (keys.a ? 1 : 0)) *
        dt *
        clamp(c.v / 83, -1, 1) *
        vehicle[3];
    } else {
      let target = lane(ahead(c.i, 58), c.l + 13 * Math.sin(time + k)),
        desired = Math.atan2(target.y - c.y, target.x - c.x),
        diff = desired - c.a;
      c.a += clamp(Math.atan2(Math.sin(diff), Math.cos(diff)), -3 * dt, 3 * dt);
      c.v = Math.min(
        c.v + 106 * dt,
        242 - k * 10 - 45 * Math.min(1, Math.abs(Math.sin(diff)) * 3),
      );
    }
    c.x += Math.cos(c.a) * c.v * dt;
    c.y += Math.sin(c.a) * c.v * dt;
    let i = c.i;
    for (let j = i - 10; j <= i + 10; j++)
      if (dist(c, at(j)) < dist(c, at(c.i))) c.i = j;
    let p = at(c.i),
      r = dist(c, p);
    if (r > 78) c.v *= Math.exp(-dt * 2);
    if (r > 93) {
      c.x = p.x + ((c.x - p.x) * 93) / r;
      c.y = p.y + ((c.y - p.y) * 93) / r;
    }
    c.progress = Math.floor(c.i / N) * lengthM + p.s;
    if (c.progress >= 3 * lengthM) c.finish = time;
  }
  for (let a of cars)
    for (let b of cars) {
      if (a === b || a.finish || b.finish) continue;
      let r = dist(a, b);
      if (r < 33 && r > 0) {
        a.x += ((a.x - b.x) * (33 - r) * 0.55) / r;
        a.y += ((a.y - b.y) * (33 - r) * 0.55) / r;
        if (a === me && flash <= 0) {
          a.v *= 0.78;
          flash = 0.4;
        }
      }
    }
  if (peer) syncRace();
  let pos = rival
    ? rival.progress > me.progress
      ? 2
      : 1
    : 1 +
      cars.slice(1).filter((c) => c.finish || c.progress > me.progress).length;
  hud.innerHTML =
    "P" +
    pos +
    "/" +
    (peer ? 2 : cars.length) +
    "　 R " +
    clamp(1 + Math.floor(me.progress / lengthM), 1, 3) +
    "/3　 " +
    fmt(time) +
    "<br><em>" +
    Math.round(Math.abs(me.v) * 0.62) +
    " km/h</em>";
  if (me.finish && peer) {
    finishDuel();
    return;
  }
  if (me.finish) {
    state = "end";
    let record = !best || time < best;
    if (record) {
      best = time;
      try {
        localStorage[recordKey] = best;
      } catch {}
    }
    $("#info").textContent =
      "Platz " +
      pos +
      " / 6 · " +
      fmt(time) +
      (record ? " · Neue Bestzeit!" : " · Bestzeit " + fmt(best));
    start.textContent = "NOCH MAL　❯";
    ui();
  }
}
function draw() {
  let c = ctx,
    menu = state === "menu",
    z = menu
      ? Math.max(W / 1050, H / 610)
      : clamp(Math.min(W, H) / 480, 0.78, 2);
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  rect(c, "#133f3d", 0, 0, W, H);
  c.save();
  if (menu) {
    c.translate(W * 0.69, H * 0.55);
    c.scale(z, z);
    c.rotate(-0.43);
    c.translate(-1100, -1080);
  } else {
    c.translate(W / 2, H * (touch ? 0.44 : 0.5));
    c.scale(z, z);
    c.translate(
      -me.x - Math.cos(me.a) * me.v * 0.19,
      -me.y - Math.sin(me.a) * me.v * 0.19,
    );
  }
  c.drawImage(map, -460, -460);
  if (rival) {
    c.save();
    c.globalAlpha = 0.72;
    car(rival);
    c.restore();
  }
  cars.forEach(car);
  c.fillStyle = "#ddff33";
  c.beginPath();
  c.moveTo(me.x - 8, me.y - 36);
  c.lineTo(me.x + 8, me.y - 36);
  c.lineTo(me.x, me.y - 26);
  c.fill();
  c.restore();
  if (!menu) {
    c.save();
    let s = Math.min(W / 7500, 0.093);
    c.translate(W - 2080 * s - 14, 78);
    c.scale(s, s);
    c.beginPath();
    track.forEach((p) => c.lineTo(p.x, p.y));
    c.closePath();
    c.strokeStyle = "#071421bb";
    c.lineWidth = 106;
    c.stroke();
    c.strokeStyle = "#fff9";
    c.lineWidth = 34;
    c.stroke();
    for (let a of (rival ? [me, rival] : cars.slice()).reverse())
      dot(c, a.color, a.x, a.y, (a === me ? 5 : 3) / s);
    c.restore();
  }
}
let last = performance.now();
function frame(now) {
  let dt = Math.min(0.08, (now - last) / 1000);
  last = now;
  while (dt > 0) {
    step(Math.min(dt, 0.012));
    dt -= 0.012;
  }
  draw();
  requestAnimationFrame(frame);
}

