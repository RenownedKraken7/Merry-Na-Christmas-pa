/* ---------- Settings: edit these to personalize ---------- */
const COLORS = ["#ffd66b", "#d92d4a", "#6fd6ff", "#ff9ad5", "#ffffff"];

const $ = (id) => document.getElementById(id);
const rand = (min, max) => min + Math.random() * (max - min);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Sky: stars, aurora, shooting stars, snow ---------- */
const canvas = $("sky");
const ctx = canvas.getContext("2d");
let width, height, stars, flakes;
const meteors = [];

function resize() {
  width = canvas.width = innerWidth;
  height = canvas.height = innerHeight;
  stars = Array.from({ length: 55 }, () => ({ x: rand(0, width), y: rand(0, height * .75), r: rand(.4, 1.7), phase: rand(0, 6) }));
  flakes = Array.from({ length: Math.min(55, width / 14) }, () => ({ x: rand(0, width), y: rand(0, height), r: rand(1, 3.2), speed: rand(.4, 1.4) }));
}

function drawAurora(time) {
  const ribbons = [[255, .16], [285, .26], [320, .36]]; // [hue, vertical position]
  ctx.globalCompositeOperation = "lighter";
  ribbons.forEach(([hue, level], i) => {
    for (let x = 0; x <= width; x += 8) {
      const y = height * level + Math.sin(x * .006 + time * .0004 + i * 2) * 40 + Math.sin(x * .017 - time * .0006) * 16;
      const glow = ctx.createLinearGradient(0, y - 110, 0, y + 40);
      glow.addColorStop(0, `hsla(${hue},90%,60%,0)`);
      glow.addColorStop(.75, `hsla(${hue},90%,60%,${.14 + .07 * Math.sin(x * .03 + time * .001 + i)})`);
      glow.addColorStop(1, `hsla(${hue},90%,60%,0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(x, y - 110, 8, 150);
    }
  });
  ctx.globalCompositeOperation = "source-over";
}

function dot(x, y, r, alpha) {
  ctx.fillStyle = `rgba(244,248,255,${alpha})`;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawMoon() {
  ctx.save();
  ctx.shadowColor = "#fff6c9";
  ctx.shadowBlur = 35;
  ctx.fillStyle = "#fff8d6";
  ctx.beginPath();
  ctx.arc(width * .88, 42, Math.min(24, width * .055), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHills() {
  [[70, "#6a42b0", 0], [38, "#d3bdfa", 2]].forEach(([rise, color, shift]) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width + 20; x += 20) ctx.lineTo(x, height - rise + Math.sin(x * .006 + shift) * 18);
    ctx.lineTo(width, height);
    ctx.fill();
  });
}

function render(time = 0) {
  ctx.clearRect(0, 0, width, height);
  stars.forEach((s) => dot(s.x, s.y, s.r, .55 + .45 * Math.sin(time * .002 + s.phase)));
  drawAurora(time);
  drawMoon();

  if (!calm && Math.random() < .004) addMeteor(rand(0, width), rand(0, height * .3));
  drawMeteors();

  drawHills();
  flakes.forEach((f) => {
    f.y += f.speed;
    f.x += Math.sin(time * .001 + f.r * 5) * .4;
    if (f.y > height) { f.y = -5; f.x = rand(0, width); }
    dot(f.x, f.y, f.r, .8);
  });

  if (!calm) requestAnimationFrame(render);
}

function addMeteor(x, y) {
  const angle = rand(.35, .75);
  const speed = rand(11, 17);
  const side = Math.random() < .5 ? -1 : 1;
  meteors.push({ x, y, vx: Math.cos(angle) * speed * side, vy: Math.sin(angle) * speed, age: 0, span: rand(40, 65) });
}

// A tapered, fading trail with a glowing head, like a real meteor.
function drawMeteors() {
  ctx.globalCompositeOperation = "lighter";
  for (let i = meteors.length - 1; i >= 0; i--) {
    const m = meteors[i];
    const glow = Math.sin(Math.PI * m.age / m.span); // brightens, then burns out
    const length = Math.min(m.age, 16);
    const tailX = m.x - m.vx * length;
    const tailY = m.y - m.vy * length;
    const size = Math.hypot(m.vx, m.vy);
    const nx = -m.vy / size * 1.8;
    const ny = m.vx / size * 1.8;

    const trail = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
    trail.addColorStop(0, `rgba(255,255,255,${glow})`);
    trail.addColorStop(.2, `rgba(190,225,255,${glow * .65})`);
    trail.addColorStop(1, "rgba(120,170,255,0)");
    ctx.fillStyle = trail;
    ctx.beginPath();
    ctx.moveTo(m.x + nx, m.y + ny);
    ctx.lineTo(tailX, tailY);
    ctx.lineTo(m.x - nx, m.y - ny);
    ctx.fill();

    const head = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 9);
    head.addColorStop(0, `rgba(255,255,255,${glow})`);
    head.addColorStop(1, "rgba(150,200,255,0)");
    ctx.fillStyle = head;
    ctx.fillRect(m.x - 9, m.y - 9, 18, 18);

    const back = rand(0, length);
    dot(m.x - m.vx * back + rand(-3, 3), m.y - m.vy * back + rand(-3, 3), .8, glow * .7);

    m.x += m.vx;
    m.y += m.vy;
    if (++m.age >= m.span) meteors.splice(i, 1);
  }
  ctx.globalCompositeOperation = "source-over";
}

/* ---------- Tree: garlands and ornaments ---------- */
const svgNode = (tag, attrs) => {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
  return node;
};
const pick = () => COLORS[Math.floor(rand(0, COLORS.length))];

function hangGarlands() {
  // [start x, start y, control x, control y, end x, end y]
  const strings = [[117, 88, 150, 108, 183, 83], [98, 142, 150, 165, 202, 136], [100, 187, 150, 213, 200, 183]];
  strings.forEach(([x1, y1, cx, cy, x2, y2]) => {
    $("garlands").appendChild(svgNode("path", { d: `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`, fill: "none", stroke: "#e9d27a", "stroke-width": 1.5 }));
    for (let t = .05; t < 1; t += .18) {
      const at = (a, b, c) => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c;
      const bulb = svgNode("circle", { class: "light", cx: at(x1, cx, x2), cy: at(y1, cy, y2) + 2, r: 3.2, fill: pick() });
      bulb.style.animationDelay = `${rand(0, 1.4)}s`;
      $("garlands").appendChild(bulb);
    }
  });
}

// Fixed spots keep the baubles evenly spaced.
const SPOTS = [[138, 68], [165, 76], [125, 118], [156, 124], [180, 114], [105, 174], [135, 182], [170, 176], [197, 165], [150, 55], [147, 143], [89, 198], [212, 197]];

function addOrnament() {
  const group = $("ornaments");
  if (group.childElementCount === SPOTS.length) {
    // Tree is full: give one bauble a new colour instead.
    group.children[Math.floor(rand(0, SPOTS.length))].children[1].setAttribute("fill", pick());
    return;
  }
  const [x, y] = SPOTS[group.childElementCount];
  const ball = svgNode("g", {});
  ball.append(
    svgNode("rect", { x: x - 2, y: y - 9, width: 4, height: 4, fill: "#ffd93d" }),
    svgNode("circle", { cx: x, cy: y, r: 6.5, fill: pick() }),
    svgNode("circle", { cx: x - 2, cy: y - 2, r: 1.8, fill: "#fff", opacity: .8 })
  );
  group.appendChild(ball);
}

/* ---------- Music: Silent Night, made with Web Audio ---------- */
// Lowercase = lower octave.
const NOTES = { c: 261.63, d: 293.66, E: 329.63, f: 349.23, G: 392, A: 440, B: 493.88, C: 523.25, D: 587.33, H: 659.25, F: 698.46 };
const MELODY = "G1.5 A.5 G1 E3 G1.5 A.5 G1 E3 D2 D1 B3 C2 C1 G3 A2 A1 C1.5 B.5 A1 G1.5 A.5 G1 E3 A2 A1 C1.5 B.5 A1 G1.5 A.5 G1 E3 D2 D1 F1.5 D.5 B1 C3 H3 C1 G1 E1 G1.5 f.5 d1 c5".split(" ");
let audio = null;

function playSong() {
  let start = audio.currentTime + .1;
  MELODY.forEach((note, index) => {
    const length = Number(note.slice(1)) * .42;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "triangle";
    osc.frequency.value = NOTES[note[0]];
    gain.gain.setValueAtTime(.18, start);
    gain.gain.exponentialRampToValueAtTime(.001, start + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + length);
    start += length;
    // Loop the song until the person stops it.
    if (index === MELODY.length - 1) osc.onended = () => { if (audio && osc.context === audio) playSong(); };
  });
}

function toggleMusic() {
  if (audio) {
    audio.close();
    audio = null;
  } else {
    audio = new AudioContext();
    audio.resume();
    playSong();
  }
  $("musicBtn").textContent = audio ? "Stop The Music" : "Play Silent Night";
}

/* ---------- Wishes: saved in this browser ---------- */
const STORE_KEY = "denise-christmas-wishes";

function loadWishes() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

let savedWishes = loadWishes();

function storeWishes() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(savedWishes));
    return true;
  } catch {
    return false;
  }
}

const ICONS = {
  open: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  remove: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"
};

function iconButton(icon, label, onClick) {
  const button = document.createElement("button");
  button.className = "icon";
  button.setAttribute("aria-label", label);
  button.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="${ICONS[icon]}"/></svg>`;
  button.addEventListener("click", onClick);
  return button;
}

// The note has two views: the list of wishes, and one wish on a sticky note.
function showList() {
  const list = $("wishList");
  list.replaceChildren();
  list.hidden = false;
  $("sticky").hidden = true;
  $("noteTitle").textContent = "Your wishes";

  savedWishes.forEach((text, index) => {
    const item = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = `Wish ${index + 1}`;
    item.append(
      label,
      iconButton("open", `Open wish ${index + 1}`, () => showWishNote(index)),
      iconButton("remove", `Delete wish ${index + 1}`, () => {
        savedWishes.splice(index, 1);
        storeWishes();
        showList();
        $("backBtn").focus();
      })
    );
    list.appendChild(item);
  });

  if (!savedWishes.length) {
    const empty = document.createElement("li");
    empty.textContent = "No wishes yet. Go back and send your first one.";
    list.appendChild(empty);
  }
}

function showWishNote(index) {
  $("wishList").hidden = true;
  $("sticky").hidden = false;
  $("sticky").textContent = savedWishes[index];
  $("noteTitle").textContent = `Wish ${index + 1}`;
  $("backBtn").focus();
}

// Back goes from a sticky note to the list, and from the list to the card.
function goBack() {
  if ($("sticky").hidden) $("envelope").close();
  else showList();
}

$("envelope").addEventListener("close", () => setTimeout(() => { if (openedByPointer) $("tree").blur(); }));
let openedByPointer = false;

function openEnvelope(event) {
  openedByPointer = event?.type === "click";
  showList();
  $("envelope").showModal();
}

/* ---------- Surprises: confetti and wish lantern ---------- */
function animateEmoji(symbol, from, to, duration) {
  const item = document.createElement("span");
  item.textContent = symbol;
  item.style.cssText = "position:fixed;left:0;top:0;font-size:1.8rem;pointer-events:none;z-index:5";
  document.body.appendChild(item);
  item.animate(
    [{ transform: `translate(${from[0]}px,${from[1]}px)`, opacity: 1 }, { transform: `translate(${to[0]}px,${to[1]}px) rotate(${rand(-40, 40)}deg)`, opacity: 0 }],
    { duration, easing: "ease-out" }
  ).onfinish = () => item.remove();
}

const GREETINGS = ["Merry", "Christmas", "Happy", "New Year", "Joy", "Paldo", "Peace", "Blessings", "Birthday", "Paldoooo!"];
let presentOpen = false;

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Each word flies out of the gift into its own little card, then fades.
function openPresent(event) {
  event.stopPropagation();
  if (presentOpen) return;
  presentOpen = true;
  const box = $("gift").getBoundingClientRect();
  const from = `translate(-50%,-50%) translate(${box.x + box.width / 2}px,${box.y}px)`;

  shuffle(GREETINGS).forEach((word, i) => {
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.textContent = word;
    document.body.appendChild(chip);
    // Two columns by four rows, so the cards never overlap.
    const x = innerWidth / 2 + (i % 2 ? 1 : -1) * Math.min(innerWidth * .23, 120);
    const y = innerHeight * .2 + Math.floor(i / 2) * Math.min(innerHeight * .13, 90);
    const to = `translate(-50%,-50%) translate(${x}px,${y}px)`;
    chip.animate(
      [{ transform: `${from} scale(.2)`, opacity: 0 }, { transform: to, opacity: 1, offset: .2 }, { transform: to, opacity: 1, offset: .85 }, { transform: to, opacity: 0 }],
      { duration: 4500, delay: i * 120, easing: "ease-out", fill: "both" }
    ).onfinish = () => {
      chip.remove();
      if (i === GREETINGS.length - 1) presentOpen = false;
    };
  });
  $("wish").textContent = "Merry Christmas and a Happy New Year, Denise!";
}

function launchFireworks() {
  if (calm) return;
  const layer = document.createElement("canvas");
  layer.style.cssText = "position:fixed;inset:0;z-index:4;pointer-events:none";
  layer.width = innerWidth;
  layer.height = innerHeight;
  document.body.appendChild(layer);
  const pen = layer.getContext("2d");
  const sparks = [];
  let frame = 0;

  const burst = () => {
    const x = rand(.15, .85) * layer.width;
    const y = rand(.12, .55) * layer.height;
    const color = pick();
    for (let i = 0; i < 70; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(1, 5.5);
      sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color });
    }
  };

  const step = () => {
    if (frame < 150 && frame % 25 === 0) burst();
    pen.clearRect(0, 0, layer.width, layer.height);
    sparks.forEach((s) => {
      if (s.life <= 0) return;
      pen.globalAlpha = s.life;
      pen.strokeStyle = s.color;
      pen.lineWidth = 2.2;
      pen.beginPath();
      pen.moveTo(s.x, s.y);
      pen.lineTo(s.x - s.vx * 3, s.y - s.vy * 3);
      pen.stroke();
      s.x += s.vx;
      s.y += s.vy;
      s.vx *= .97;
      s.vy = s.vy * .97 + .05;
      s.life -= .014;
    });
    if (++frame < 240) requestAnimationFrame(step);
    else layer.remove();
  };
  step();
}

function releaseWish() {
  const input = $("myWish");
  const button = $("sendWish");
  const text = input.value.trim();
  if (button.disabled) return;
  if (!text) {
    $("wish").textContent = "Type a wish first, then send it.";
    input.focus();
    return;
  }
  savedWishes.push(text);
  const saved = storeWishes();
  input.value = "";
  input.blur();
  button.disabled = true;
  animateEmoji("🏮", [innerWidth / 2, innerHeight - 80], [innerWidth / 2 + rand(-60, 60), innerHeight * .25], 2000);
  $("wish").textContent = "There goes your wish…";
  setTimeout(() => {
    launchFireworks();
  }, 1800);
  setTimeout(() => {
    button.disabled = false;
    $("wish").textContent = saved ? "Your wish is saved. Tap the tree to read it." : "This browser couldn’t save your wish. It will last until you close the page.";
  }, 6800);
}

$("gift").addEventListener("click", openPresent);
$("gift").addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPresent(e); }
});
$("sendWish").addEventListener("click", releaseWish);
$("myWish").addEventListener("keydown", (e) => { if (e.key === "Enter") releaseWish(); });

/* ---------- Card behaviour ---------- */
function openCard() {
  $("cover").hidden = true;
  $("card").hidden = false;
  toggleMusic(); // browsers only allow sound after a tap, so it starts here
  for (let i = 0; i < 9; i++) addOrnament();
}

$("open").addEventListener("click", openCard);
$("musicBtn").addEventListener("click", toggleMusic);
$("tree").addEventListener("click", openEnvelope);
$("backBtn").addEventListener("click", goBack);
$("tree").addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openEnvelope(); }
});
addEventListener("pointerdown", (e) => {
  if (!calm && !e.target.closest("button, input, svg, dialog")) addMeteor(e.clientX, e.clientY);
});
// Keep the page still while the note is open; only the list may scroll.
addEventListener("touchmove", (e) => {
  if ($("envelope").open && !e.target.closest("#wishList, #sticky")) e.preventDefault();
}, { passive: false });
addEventListener("resize", () => {
  if (innerWidth === width) { height = canvas.height = innerHeight; } else { resize(); }
  if (calm) render();
});

hangGarlands();
resize();
render();