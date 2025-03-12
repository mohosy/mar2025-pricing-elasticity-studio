const priceEl = document.getElementById("price");
const costEl = document.getElementById("cost");
const elasticityEl = document.getElementById("elasticity");
const competitorEl = document.getElementById("competitor");
const demandEl = document.getElementById("demand");
const revenueEl = document.getElementById("revenue");
const profitEl = document.getElementById("profit");

const curveCanvas = document.getElementById("curve");
const cctx = curveCanvas.getContext("2d");
const distCanvas = document.getElementById("dist");
const dctx = distCanvas.getContext("2d");

function demandAt(price, elasticity, competitor) {
  const base = 5400;
  const pressure = 1 - competitor / 170;
  const d = base * Math.pow(Math.max(price, 1) / 50, -elasticity) * pressure;
  return Math.max(20, d);
}

function calc(price, cost, elasticity, competitor) {
  const demand = demandAt(price, elasticity, competitor);
  const revenue = price * demand;
  const profit = (price - cost) * demand;
  return { demand, revenue, profit };
}

function drawCurve() {
  const cost = Number(costEl.value);
  const elasticity = Number(elasticityEl.value);
  const competitor = Number(competitorEl.value);

  cctx.clearRect(0, 0, curveCanvas.width, curveCanvas.height);
  cctx.fillStyle = "#1a1211";
  cctx.fillRect(0, 0, curveCanvas.width, curveCanvas.height);

  const pad = 24;
  const w = curveCanvas.width - pad * 2;
  const h = curveCanvas.height - pad * 2;
  cctx.strokeStyle = "#5b3c38";
  cctx.strokeRect(pad, pad, w, h);

  const samples = [];
  for (let p = 5; p <= 250; p += 3) {
    samples.push({ p, ...calc(p, cost, elasticity, competitor) });
  }

  const maxProfit = Math.max(...samples.map((s) => s.profit));
  const minProfit = Math.min(...samples.map((s) => s.profit));

  cctx.beginPath();
  cctx.strokeStyle = "#ffb390";
  cctx.lineWidth = 2;
  samples.forEach((s, i) => {
    const x = pad + ((s.p - 5) / 245) * w;
    const y = pad + h * (1 - (s.profit - minProfit) / Math.max(maxProfit - minProfit, 1e-9));
    i === 0 ? cctx.moveTo(x, y) : cctx.lineTo(x, y);
  });
  cctx.stroke();

  const current = Number(priceEl.value);
  const here = samples.reduce((best, s) => (Math.abs(s.p - current) < Math.abs(best.p - current) ? s : best), samples[0]);
  const hx = pad + ((here.p - 5) / 245) * w;
  const hy = pad + h * (1 - (here.profit - minProfit) / Math.max(maxProfit - minProfit, 1e-9));

  cctx.fillStyle = "#72d8ff";
  cctx.beginPath();
  cctx.arc(hx, hy, 5, 0, Math.PI * 2);
  cctx.fill();
}

function drawDist(baseProfit) {
  dctx.clearRect(0, 0, distCanvas.width, distCanvas.height);
  dctx.fillStyle = "#1a1211";
  dctx.fillRect(0, 0, distCanvas.width, distCanvas.height);

  const scenarios = [];
  for (let i = 0; i < 500; i += 1) {
    scenarios.push(baseProfit * (0.7 + Math.random() * 0.65));
  }

  const bins = 30;
  const min = Math.min(...scenarios);
  const max = Math.max(...scenarios);
  const hist = Array(bins).fill(0);

  scenarios.forEach((v) => {
    const n = (v - min) / Math.max(max - min, 1e-9);
    const idx = Math.min(bins - 1, Math.max(0, Math.floor(n * bins)));
    hist[idx] += 1;
  });

  const pad = 24;
  const w = distCanvas.width - pad * 2;
  const h = distCanvas.height - pad * 2;
  const maxBin = Math.max(...hist, 1);

  hist.forEach((count, i) => {
    const x = pad + (w * i) / bins;
    const bw = w / bins - 1;
    const bh = (h * count) / maxBin;
    dctx.fillStyle = `hsl(${20 + (i / bins) * 160} 75% 62%)`;
    dctx.fillRect(x, pad + h - bh, bw, bh);
  });
}

function refresh() {
  const price = Number(priceEl.value);
  const cost = Number(costEl.value);
  const elasticity = Number(elasticityEl.value);
  const competitor = Number(competitorEl.value);

  const { demand, revenue, profit } = calc(price, cost, elasticity, competitor);
  demandEl.textContent = Math.round(demand).toLocaleString();
  revenueEl.textContent = `$${Math.round(revenue).toLocaleString()}`;
  profitEl.textContent = `$${Math.round(profit).toLocaleString()}`;

  drawCurve();
  drawDist(profit);
}

[priceEl, costEl, elasticityEl, competitorEl].forEach((el) => el.addEventListener("input", refresh));
document.getElementById("simulate").addEventListener("click", refresh);
refresh();
