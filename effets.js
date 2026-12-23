// STATS SUR 100 : Force, Pouvoir, Défense, Vitesse, Sagesse (modifie les chiffres ici)
const STATS = {
  japon:     [92,95,80,88,78],
  chine:     [88,93,76,74,82],
  velkaria:  [78,86,94,62,88],
  valtheria: [68,90,80,78,92],
  aeralis:   [70,85,64,97,76],
  azhuria:   [90,80,97,52,86],
  sylvaris:  [72,87,85,70,95],
  lunareth:  [60,96,72,75,94],
  nocterys:  [82,91,70,92,80]
};
const NOMS = ["Force","Pouvoir","Défense","Vitesse","Sagesse"];

// Particules : forme, couleur, vitesse horizontale, vitesse verticale
const EFFETS = {
  japon:     ["petale","#F6A8D0", 0.4, 0.9],
  chine:     ["fleur", "#FF8C1A", 0.2, 0.8],
  velkaria:  ["flocon","#E6F7FF", 0.2, 0.7],
  valtheria: ["bulle", "#6FE7E0", 0.1,-0.7],
  aeralis:   ["vent",  "#D9F8FF", 4.0, 0.1],
  azhuria:   ["pierre","#C9A063", 0.3, 1.2],
  sylvaris:  ["petale","#6FD66F", 0.7, 0.9],
  lunareth:  ["etoile","#FFE9A8", 0.0, 0.15],
  nocterys:  ["ombre", "#8B5FBF", 0.2,-0.4]
};

const toile = document.createElement("canvas");
toile.id = "particules";
toile.setAttribute("aria-hidden", "true");
document.body.appendChild(toile);
const ctx = toile.getContext("2d");
let L, H, effet = EFFETS.japon;
function taille() { L = toile.width = innerWidth; H = toile.height = innerHeight; }
addEventListener("resize", taille);
taille();

const points = Array.from({length: innerWidth < 700 ? 30 : 55}, () => ({
  x: Math.random() * L, y: Math.random() * H,
  r: 4 + Math.random() * 7, a: Math.random() * 6.28, v: 0.6 + Math.random() * 0.8
}));

function rond(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); }
function ligne(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }

function dessiner(p, forme) {
  const r = p.r;
  if (forme === "petale") {
    ctx.beginPath(); ctx.ellipse(0, 0, r, r / 2, 0, 0, 6.29); ctx.fill();
  } else if (forme === "fleur") {
    for (let i = 0; i < 5; i++) { ctx.rotate(1.2566); ctx.beginPath(); ctx.ellipse(r * 0.6, 0, r * 0.6, r * 0.38, 0, 0, 6.29); ctx.fill(); }
    ctx.fillStyle = "#FFE27A"; rond(0, 0, r / 4); ctx.fill();
  } else if (forme === "flocon") {
    for (let i = 0; i < 3; i++) { ctx.rotate(1.047); ligne(-r, 0, r, 0); }
  } else if (forme === "bulle") {
    rond(0, 0, r); ctx.stroke();
  } else if (forme === "vent") {
    ligne(-r * 4, 0, r * 2, 0);
  } else if (forme === "pierre") {
    ctx.fillRect(-r / 3, -r / 3, r * 0.7, r * 0.7);
  } else if (forme === "etoile") {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const d = i % 2 ? r / 4 : r; ctx.lineTo(Math.cos(i * 0.785) * d, Math.sin(i * 0.785) * d); }
    ctx.fill();
  } else {
    ctx.globalAlpha = 0.18; rond(0, 0, r * 2.5); ctx.fill();
  }
}

const calme = matchMedia("(prefers-reduced-motion: reduce)");
const VITESSE = 0.35; // plus petit = plus lent
let avant = 0;
function animer(t) {
  // même vitesse sur les écrans à 60, 90 ou 120 images par seconde
  const pas = Math.min((t - avant) / 16.7, 3) * VITESSE;
  avant = t;
  ctx.clearRect(0, 0, L, H);
  const [forme, couleur, vx, vy] = effet;
  if (!calme.matches) points.forEach(p => {
    p.x = (p.x + (vx * p.v + Math.sin(t / 2500 + p.a) * 0.4) * pas + L) % L;
    p.y = (p.y + vy * p.v * pas + H) % H;
    ctx.save();
    ctx.translate(p.x, p.y);
    if (forme !== "vent") ctx.rotate(p.a + t / 4000 * p.v);
    ctx.globalAlpha = forme === "etoile" ? 0.3 + 0.5 * Math.abs(Math.sin(t / 1800 + p.a)) : 0.6;
    ctx.fillStyle = ctx.strokeStyle = couleur;
    ctx.lineWidth = 1.5;
    dessiner(p, forme);
    ctx.restore();
  });
  requestAnimationFrame(animer);
}
requestAnimationFrame(animer);

// Ajoute les statistiques à la fiche quand on touche une nation
document.querySelectorAll(".nation-card").forEach(carte => {
  carte.addEventListener("click", () => {
    const cle = carte.querySelector("h3").textContent.toLowerCase();
    effet = EFFETS[cle];
    const valeurs = STATS[cle];
    const total = Math.round(valeurs.reduce((s, v) => s + v, 0) / valeurs.length);
    document.querySelector(".sovereign-header").insertAdjacentHTML("afterend",
      `<div class="stats"><h3>Statistiques <span>Niveau global ${total}</span></h3>` +
      valeurs.map((v, i) => `<div class="stat"><span>${NOMS[i]}</span><div class="jauge"><i style="width:${v}%"></i></div><b>${v}</b></div>`).join("") +
      `</div>`);
  });
});
