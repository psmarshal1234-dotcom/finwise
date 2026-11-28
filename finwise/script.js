// ===== FinWise - JavaScript =====
// Everything is plain JavaScript. No library is used.

// ---------- 1. SUPREME RED 3D BACKGROUND ----------
function createBackground() {
  const bg = document.createElement("div");
  bg.className = "bg-3d";

  // Glowing core in the middle
  const core = document.createElement("div");
  core.className = "core";
  bg.appendChild(core);

  // 3D scene with ceiling grid, floor grid and flying rings
  const scene = document.createElement("div");
  scene.className = "scene";
  scene.innerHTML = '<div class="ceiling"></div><div class="floor"></div>';

  const total = 14;                                   // number of rings
  const speed = 14;                                   // seconds for one trip
  for (let i = 0; i < total; i++) {
    const ring = document.createElement("div");
    ring.className = (i % 3 === 0) ? "ring round" : "ring";
    ring.style.animationDuration = speed + "s";
    ring.style.animationDelay = "-" + (i * speed / total) + "s";
    ring.style.setProperty("--r", (i % 2 ? 180 : -180) + "deg");
    scene.appendChild(ring);
  }
  bg.appendChild(scene);

  // 36 glowing sparks
  for (let i = 0; i < 36; i++) {
    const spark = document.createElement("div");
    spark.className = "spark";
    const size = 2 + Math.random() * 4;
    spark.style.width = size + "px";
    spark.style.height = size + "px";
    spark.style.left = (Math.random() * 100) + "%";
    spark.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
    spark.style.animationDuration = (6 + Math.random() * 8) + "s";
    spark.style.animationDelay = "-" + (Math.random() * 12) + "s";
    bg.appendChild(spark);
  }

  // Dark edges
  const vignette = document.createElement("div");
  vignette.className = "vignette";
  bg.appendChild(vignette);

  document.body.prepend(bg);

  // Tilt the tunnel when the mouse moves
  document.addEventListener("mousemove", function (e) {
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;
    scene.style.transform = "rotateY(" + (x * 10) + "deg) rotateX(" + (-y * 10) + "deg)";
  });
}

createBackground();


// ---------- 2. SMALL HELPER FUNCTIONS ----------

// Format a number as rupees, e.g. ₹ 1,25,430
function rupees(x) {
  return "₹ " + Math.round(x).toLocaleString("en-IN");
}

// Read a number from an input box (0 if empty)
function val(id) {
  return parseFloat(document.getElementById(id).value) || 0;
}

// Make user text safe before putting it in HTML
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}


// ---------- 3. EXPLORE BUTTON (shows the 4 cards) ----------
const cards = document.querySelectorAll(".card");
const exploreBtn = document.getElementById("explore-btn");
const featuresSection = document.getElementById("features");

// Cards come in one by one
function showCards() {
  cards.forEach(function (card, i) {
    card.classList.remove("show");
    void card.offsetWidth;                            // restarts the animation
    card.style.setProperty("--d", (i * 0.18) + "s");
    card.classList.add("show");
  });
}

const navbar = document.querySelector(".navbar");

exploreBtn.addEventListener("click", function (e) {
  e.preventDefault();
  featuresSection.classList.add("visible");
  cards.forEach(function (card) { card.classList.remove("show"); });
  featuresSection.scrollIntoView({ behavior: "smooth" });
  setTimeout(showCards, 700);
});

// ---------- 4. OPEN AND CLOSE THE FULL SCREEN TOOLS ----------
const appBox = document.getElementById("app");
const panels = document.querySelectorAll(".app-panel");
const navItems = document.querySelectorAll(".nav-links a[data-topic]");
const navLinks = document.getElementById("nav-links");

function openApp(key) {
  panels.forEach(function (p) {
    p.classList.toggle("active", p.id === "app-" + key);
  });
  navItems.forEach(function (a) {
    a.classList.toggle("active", a.dataset.topic === key);
  });
  appBox.classList.add("open");
  appBox.scrollTop = 0;
  document.body.classList.add("no-scroll");
  navLinks.classList.remove("open");
  navbar.classList.remove("nav-hidden");              // show the top menu inside a tool
}

function closeApp() {
    resetCards();                                      // cards go back to their place
  appBox.classList.remove("open");
  navItems.forEach(function (a) { a.classList.remove("active"); });
  document.body.classList.remove("no-scroll");
  navbar.classList.add("nav-hidden");                 // hide the top menu again
}

// The 4 cards and the 4 menu links all open a tool
document.querySelectorAll("[data-topic]").forEach(function (item) {
  item.addEventListener("click", function (e) {
    e.preventDefault();
    openApp(item.dataset.topic);
  });
});
// ---------- CARD MOTION: the other 3 cards move away, the chosen tool opens ----------
let motionBusy = false;      // true while the motion is playing
let motionTimer = null;      // waits for the motion, then opens the tool
let fromCardTimer = null;    // removes the "from-card" class after closing

// Put all 4 cards back in their place, slowly
function resetCards() {
  clearTimeout(motionTimer);
  motionBusy = false;

  const box = document.querySelector(".cards");
  box.classList.remove("picking");
  box.classList.add("returning");                       // slow return
  cards.forEach(function (c) {
    c.classList.remove("chosen", "away");
    c.style.removeProperty("--mx");
    c.style.removeProperty("--my");
  });

  setTimeout(function () { box.classList.remove("returning"); }, 1000);
  clearTimeout(fromCardTimer);
  fromCardTimer = setTimeout(function () { appBox.classList.remove("from-card"); }, 900);
}

// Play the motion for the clicked card, then open its tool
function playCardMotion(card) {
  if (motionBusy) return;
  motionBusy = true;
  clearTimeout(fromCardTimer);

  const box = document.querySelector(".cards");
  const r = card.getBoundingClientRect();
  const cx = r.left + r.width / 2;                      // centre of the chosen card
  const cy = r.top + r.height / 2;

  // 1. The other 3 cards drift away from the chosen card, slowly
  box.classList.add("picking");
  card.classList.add("chosen");
  cards.forEach(function (c) {
    if (c === card) return;
    const o = c.getBoundingClientRect();
    const dx = o.left + o.width / 2 - cx;
    const dy = o.top + o.height / 2 - cy;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    c.style.setProperty("--mx", (dx / len * 120) + "px");   // move 120px away
    c.style.setProperty("--my", (dy / len * 120) + "px");
    c.classList.add("away");
  });

  // 2. The tool will grow out of the chosen card
  const menuHeight = document.querySelector(".navbar").offsetHeight;
  appBox.style.setProperty("--ox", cx + "px");
  appBox.style.setProperty("--oy", (cy - menuHeight) + "px");
  appBox.classList.add("from-card");

  // 3. After the cards have moved, open the tool
  motionTimer = setTimeout(function () {
    openApp(card.dataset.topic);
    motionBusy = false;
  }, 900);
}

// The 4 cards play the motion. The menu links open the tool directly.
document.querySelectorAll("[data-topic]").forEach(function (item) {
  item.addEventListener("click", function (e) {
    e.preventDefault();
    if (motionBusy) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (item.classList.contains("card") && !reduce) {
      playCardMotion(item);
    } else {
      openApp(item.dataset.topic);
    }
  });
});
document.getElementById("app-close").addEventListener("click", closeApp);

// Home link and logo: close the tool and go to the top
function goHome(e) {
  e.preventDefault();
  closeApp();
  navLinks.classList.remove("open");
  navbar.classList.add("nav-hidden");                 // hide the top menu again
  featuresSection.classList.remove("visible");        // hide the 4 cards again
  cards.forEach(function (card) { card.classList.remove("show"); });
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document.getElementById("nav-home").addEventListener("click", goHome);
document.getElementById("logo-link").addEventListener("click", goHome);

// Esc key closes the tool
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") closeApp();
});

// Menu button for small screens
document.getElementById("menu-btn").addEventListener("click", function () {
  navLinks.classList.toggle("open");
});


// =====================================================
// TOOL 1: MARKET TRACKING
// =====================================================

// Demo data (not live prices)
const defaultStocks = [
  { name: "Nifty 50 Index", symbol: "NIFTY 50", price: 24350, change: 1.2 },
  { name: "Sensex Index", symbol: "SENSEX", price: 80200, change: 0.9 },
  { name: "Gold (Nippon India Gold ETF)", symbol: "GOLD", price: 103, change: -0.3 },
  { name: "US Dollar to Rupee", symbol: "USD/INR", price: 84.5, change: 0.1 },
  { name: "Bank Nifty Index", symbol: "BANK NIFTY", price: 52100, change: -0.5 },
  { name: "Silver (Nippon India Silver ETF)", symbol: "SILVER", price: 147.55, change: 0.7 }
];

// Stocks added by the user are saved in the browser
let myStocks = [];
try {
  myStocks = JSON.parse(localStorage.getItem("finwiseStocks")) || [];
} catch (err) {
  myStocks = [];
}

let currentFilter = "all";      // all, up or down
let selectedStock = null;       // the stock the user clicked

const mkBody = document.getElementById("mk-body");
const mkSearch = document.getElementById("mk-search");

function saveStocks() {
  try { localStorage.setItem("finwiseStocks", JSON.stringify(myStocks)); } catch (err) {}
}

function allStocks() {
  return defaultStocks.concat(myStocks);
}

// Small boxes at the top: totals
function renderSummary() {
  const list = allStocks();
  const gainers = list.filter(function (s) { return s.change >= 0; }).length;
  const losers = list.length - gainers;
  let best = list[0];
  list.forEach(function (s) { if (s.change > best.change) best = s; });

  document.getElementById("mk-summary").innerHTML =
    "<div class='stat'><span>Stocks tracked</span><b>" + list.length + "</b></div>" +
    "<div class='stat'><span>Gainers</span><b class='up'>▲ " + gainers + "</b></div>" +
    "<div class='stat'><span>Losers</span><b class='down'>▼ " + losers + "</b></div>" +
    "<div class='stat'><span>Top gainer</span><b>" + escapeHtml(best.symbol) + " +" + best.change + "%</b></div>";
}

// Build the table rows (with filter and search)
function renderTable() {
  const text = mkSearch.value.toLowerCase();
  const list = allStocks();
  mkBody.innerHTML = "";
  let shown = 0;

  list.forEach(function (s, index) {
    if (currentFilter === "up" && s.change < 0) return;
    if (currentFilter === "down" && s.change >= 0) return;
    if (!(s.name + " " + s.symbol).toLowerCase().includes(text)) return;

    shown++;
    const tr = document.createElement("tr");
    const cls = s.change >= 0 ? "up" : "down";
    const arrow = s.change >= 0 ? "▲" : "▼";
    if (selectedStock && selectedStock.symbol === s.symbol && selectedStock.name === s.name) {
      tr.className = "selected";
    }

    // Only the stocks added by the user get a remove button
    let removeCell = "<td></td>";
    if (s.custom) {
      removeCell = "<td><button class='chip' data-remove='" + index + "'>✕</button></td>";
    }

    tr.innerHTML =
      "<td>" + escapeHtml(s.name) + "</td>" +
      "<td>" + escapeHtml(s.symbol) + "</td>" +
      "<td>₹ " + s.price.toLocaleString("en-IN") + "</td>" +
      "<td class='" + cls + "'>" + arrow + " " + Math.abs(s.change) + "%</td>" +
      removeCell;

    tr.onclick = function (e) {
      if (e.target.dataset.remove !== undefined) {
        removeStock(index);
        return;
      }
      selectStock(s);
    };
    mkBody.appendChild(tr);
  });

  if (shown === 0) {
    mkBody.innerHTML = "<tr><td colspan='5'>No stocks match your search.</td></tr>";
  }
  renderSummary();
}

// Make 30 demo prices that end at today's price
function makeSeries(s) {
  let seed = 0;
  for (let i = 0; i < s.symbol.length; i++) seed += s.symbol.charCodeAt(i);
  const data = [];
  let v = s.price;
  for (let d = 0; d < 30; d++) {
    seed = (seed * 9301 + 49297) % 233280;            // simple random number
    const r = seed / 233280 - 0.5;
    v = v * (1 + r * 0.03);
    data.push(v);
  }
  const k = s.price / data[data.length - 1];          // scale so the last point = price
  return data.map(function (x) { return x * k; });
}

// Draw the chart with SVG
function drawChart(s) {
  const data = makeSeries(s);
  const w = 600, h = 220, pad = 10;
  const min = Math.min.apply(null, data);
  let max = Math.max.apply(null, data);
  if (max === min) max = min + 1;

  const points = data.map(function (v, i) {
    const x = pad + i * (w - 2 * pad) / (data.length - 1);
    const y = h - pad - (v - min) / (max - min) * (h - 2 * pad);
    return x.toFixed(1) + "," + y.toFixed(1);
  });

  const color = s.change >= 0 ? "#22c55e" : "#ff4d4d";
  const line = points.join(" ");
  const area = pad + "," + h + " " + line + " " + (w - pad) + "," + h;

  document.getElementById("mk-chart").innerHTML =
    '<svg viewBox="0 0 600 220" style="width:100%; height:240px;">' +
    '<polygon points="' + area + '" fill="' + color + '" fill-opacity="0.2"/>' +
    '<polyline points="' + line + '" fill="none" stroke="' + color + '" stroke-width="3"/>' +
    '</svg>';

  document.getElementById("mk-chart-title").textContent =
    s.name + " (" + s.symbol + ") - 30 day demo trend";
  document.getElementById("mk-chart-info").textContent =
    "30-day high: " + rupees(max) + "   |   30-day low: " + rupees(min);
}

function selectStock(s) {
  selectedStock = s;
  drawChart(s);
  renderTable();
}

// Add your own stock
function addStock() {
  const name = document.getElementById("mk-name").value.trim();
  let symbol = document.getElementById("mk-symbol").value.trim().toUpperCase();
  const price = val("mk-price");
  const change = parseFloat(document.getElementById("mk-change").value) || 0;
  const note = document.getElementById("mk-note");

  if (name === "" || price <= 0) {
    note.innerHTML = "<span class='down'>Please enter a company name and a price.</span>";
    return;
  }
  if (symbol === "") symbol = name.slice(0, 6).toUpperCase();

  const stock = { name: name, symbol: symbol, price: price, change: change, custom: true };
  myStocks.push(stock);
  saveStocks();

  document.getElementById("mk-name").value = "";
  document.getElementById("mk-symbol").value = "";
  document.getElementById("mk-price").value = "";
  document.getElementById("mk-change").value = "";
  note.innerHTML = "<span class='up'>Added " + escapeHtml(name) + "! Click it in the table to see its chart.</span>";
  selectStock(stock);
}

// Remove a stock that the user added
function removeStock(index) {
  const removed = myStocks.splice(index - defaultStocks.length, 1)[0];
  saveStocks();
  if (selectedStock === removed) {
    selectedStock = defaultStocks[0];
    drawChart(selectedStock);
  }
  renderTable();
}

// Filter buttons
document.querySelectorAll("#app-market .chip[data-filter]").forEach(function (btn) {
  btn.onclick = function () {
    document.querySelectorAll("#app-market .chip[data-filter]").forEach(function (b) {
      b.classList.remove("active");
    });
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTable();
  };
});
mkSearch.oninput = renderTable;

// Start: show the table and the first chart
selectStock(defaultStocks[0]);
// Click a ticker item to open its chart in Market Tracking
document.querySelectorAll(".ticker-track span").forEach(function (span) {
  span.addEventListener("click", function () {
    const name = span.firstChild.textContent.trim();
    const stock = defaultStocks.find(function (s) { return s.symbol === name; });
    openApp("market");
    if (stock) selectStock(stock);
  });
});

// TOOL 2: SAVINGS PLANNER
// =========================================================

// 1. Goal planner: how much to save every month
function planGoal() {
  const target = val("sv-target");
  const current = val("sv-current");
  const years = val("sv-years");
  const rate = val("sv-rate");
  const result = document.getElementById("sv-result");
  const bar = document.getElementById("sv-bar");

  if (target <= 0 || years <= 0) {
    result.innerHTML = "<span class='down'>Please enter a goal amount and years.</span>";
    return;
  }

  const i = rate / 12 / 100;      // monthly rate
  const n = years * 12;           // number of months
  const grow = Math.pow(1 + i, n);

  // Monthly saving needed (your current savings also grow)
  let needed;
  if (i === 0) {
    needed = (target - current) / n;
  } else {
    needed = (target - current * grow) * i / (grow - 1);
  }

  // Progress bar = how much of the goal is already saved
  const percent = Math.min(100, current / target * 100);
  bar.style.width = percent + "%";

  if (needed <= 0) {
    result.innerHTML = "<strong>Goal reached! 🎉</strong>Your current savings can grow to your goal without extra saving.";
    return;
  }

  const totalSaved = needed * n;
  const growth = target - current - totalSaved;

  result.innerHTML =
    "You need to save every month:" +
    "<strong>" + rupees(needed) + "</strong>" +
    "<small style='color:var(--muted)'>You put in " + rupees(totalSaved) +
    " and growth adds about " + rupees(Math.max(growth, 0)) +
    ". Already saved: " + percent.toFixed(1) + "% of the goal.</small>";
}

// 2. 50/30/20 budget
function splitBudget() {
  const income = val("sv-income");
  const result = document.getElementById("sv-budget");
  if (income <= 0) {
    result.innerHTML = "<span class='down'>Please enter your income.</span>";
    return;
  }
  result.innerHTML =
    "Needs (50%): <b>" + rupees(income * 0.5) + "</b><br>" +
    "Wants (30%): <b>" + rupees(income * 0.3) + "</b><br>" +
    "Savings (20%): <b class='up'>" + rupees(income * 0.2) + "</b>";
}

// 3. My savings goals (saved in the browser)
let goals = [];
try {
  goals = JSON.parse(localStorage.getItem("finwiseGoals")) || [];
} catch (err) {
  goals = [];
}

function saveGoals() {
  try { localStorage.setItem("finwiseGoals", JSON.stringify(goals)); } catch (err) {}
}

function renderGoals() {
  const box = document.getElementById("sv-goals");
  if (goals.length === 0) {
    box.innerHTML = "<p class='lead'>No goals yet. Add your first goal above.</p>";
    return;
  }
  box.innerHTML = "";

  goals.forEach(function (g, index) {
    const percent = Math.min(100, g.saved / g.target * 100);
    const status = percent >= 100 ? "🎉 Goal reached!" : percent.toFixed(0) + "% done";
    const div = document.createElement("div");
    div.className = "goal";
    div.innerHTML =
      "<div class='goal-top'><b>" + escapeHtml(g.name) + "</b>" +
      "<span>" + rupees(g.saved) + " / " + rupees(g.target) + "</span></div>" +
      "<small style='color:var(--muted)'>" + status + "</small>" +
      "<div class='progress'><div style='width:" + percent + "%'></div></div>" +
      "<div class='goal-actions'>" +
        "<input type='number' min='1' placeholder='Add amount (₹)' id='add-" + index + "'>" +
        "<button class='chip' data-add='" + index + "'>+ Add</button>" +
        "<button class='chip' data-del='" + index + "'>Delete</button>" +
      "</div>";
    box.appendChild(div);
  });
}

function addGoal() {
  const name = document.getElementById("sv-gname").value.trim();
  const target = val("sv-gtarget");
  const saved = val("sv-gsaved");
  const note = document.getElementById("sv-gnote");

  if (name === "" || target <= 0) {
    note.innerHTML = "<span class='down'>Please enter a goal name and a target amount.</span>";
    return;
  }
  goals.push({ name: name, target: target, saved: saved });
  saveGoals();

  document.getElementById("sv-gname").value = "";
  document.getElementById("sv-gtarget").value = "";
  document.getElementById("sv-gsaved").value = "0";
  note.innerHTML = "<span class='up'>Goal added!</span>";
  renderGoals();
}

// One click handler for all the "+ Add" and "Delete" buttons
document.getElementById("sv-goals").addEventListener("click", function (e) {
  const addIndex = e.target.dataset.add;
  const delIndex = e.target.dataset.del;

  if (addIndex !== undefined) {
    const amount = parseFloat(document.getElementById("add-" + addIndex).value) || 0;
    if (amount > 0) {
      goals[addIndex].saved += amount;
      saveGoals();
      renderGoals();
    }
  }
  if (delIndex !== undefined) {
    goals.splice(delIndex, 1);
    saveGoals();
    renderGoals();
  }
});

// Start: show a first result and the saved goals
planGoal();
renderGoals();


// =====================================================
// TOOL 3: RISK AWARENESS
// =====================================================

// Three risk styles with an example mix (for learning only)
const profiles = {
  low:  { title: "Conservative", text: "You prefer safety. Your money should mostly stay in low-risk options.", mix: [20, 60, 20] },
  mid:  { title: "Moderate",     text: "You accept some ups and downs for better growth.",                       mix: [50, 35, 15] },
  high: { title: "Aggressive",   text: "You can handle big ups and downs for higher growth over a long time.",  mix: [75, 15, 10] }
};

function checkRisk() {
  let total = 0;
  const out = document.getElementById("rk-result");

  // Add the points of all 5 answers
  for (let q = 1; q <= 5; q++) {
    const chosen = document.querySelector('input[name="q' + q + '"]:checked');
    if (!chosen) {
      out.innerHTML = "<span class='down'>Please answer all 5 questions.</span>";
      return;
    }
    total += parseInt(chosen.value);
  }

  // Score is between 5 and 15
  const p = total <= 8 ? profiles.low : (total <= 11 ? profiles.mid : profiles.high);

  out.innerHTML =
    "Your risk style (score " + total + " out of 15):" +
    "<strong>" + p.title + "</strong>" + p.text +
    "<p style='margin-top:14px;'>Example mix for learning:</p>" +
    "<div class='bar'>" +
      "<span style='width:" + p.mix[0] + "%; background:#ff1a1a;'>Shares " + p.mix[0] + "%</span>" +
      "<span style='width:" + p.mix[1] + "%; background:#ff7a3d;'>Debt " + p.mix[1] + "%</span>" +
      "<span style='width:" + p.mix[2] + "%; background:#ffd34d; color:#222;'>Gold " + p.mix[2] + "%</span>" +
    "</div>" +
    "<small style='color:var(--muted)'>Shares = higher risk, Debt = lower risk, Gold = a safety cushion.</small>";
}


// =====================================================
// TOOL 4: AI INSIGHTS (finance helper)
// =====================================================

// Each item has words to look for (keys) and a simple answer
const knowledge = [
  { keys: ["\\bsips?\\b"], answer: "SIP means Systematic Investment Plan. You invest a fixed amount (for example ₹1,000) every month in a mutual fund. It builds a saving habit and reduces the effect of market ups and downs." },
  { keys: ["mutual fund"], answer: "A mutual fund collects money from many people and a fund manager invests it in shares, bonds or other assets. You own units of the fund, and you share its profit or loss." },
  { keys: ["inflation"], answer: "Inflation means prices rise over time. If inflation is 6%, something that cost ₹100 last year costs ₹106 now, so your money buys less. Investments should try to grow faster than inflation." },
  { keys: ["\\b(stocks?|shares?)\\b"], answer: "A share is a small part of ownership in a company. If the company grows, the share price can rise. If it does badly, the price can fall. Shares can give high returns but also carry high risk." },
  { keys: ["\\bnifty\\b"], answer: "Nifty 50 is an index of 50 big companies listed on the National Stock Exchange (NSE) of India. It shows how the overall market is doing." },
  { keys: ["\\bsensex\\b"], answer: "Sensex is an index of 30 big companies listed on the Bombay Stock Exchange (BSE). Like Nifty, it shows the mood of the Indian market." },
  { keys: ["diversif"], answer: "Diversification means not putting all your money in one place. Spread it across shares, bonds, gold and so on, so one bad investment does not hurt you too much." },
  { keys: ["compound"], answer: "Compound interest means you earn interest on your interest. For example, ₹10,000 at 10% becomes ₹11,000 after year 1, and in year 2 you earn 10% on ₹11,000. Time makes it powerful." },
  { keys: ["emergency"], answer: "An emergency fund is money kept aside for sudden needs like a medical bill or job loss. A common rule is 3 to 6 months of your expenses in a safe, easy-to-access place." },
  { keys: ["budget"], answer: "A budget is a plan for your money. A simple method is the 50/30/20 rule: 50% needs, 30% wants and 20% savings. You can try it in the Savings Planner." },
  { keys: ["\\bnav\\b"], answer: "NAV means Net Asset Value. It is the price of one unit of a mutual fund, calculated at the end of each day." },
  { keys: ["dividend"], answer: "A dividend is a share of profit that a company pays to its shareholders, usually in cash. Not every company pays dividends." },
  { keys: ["\\bipo\\b"], answer: "IPO means Initial Public Offering. It is when a company sells its shares to the public for the first time and gets listed on the stock exchange." },
  { keys: ["\\bbull"], answer: "A bull market is a time when prices keep rising and people feel confident. The bull is used because it attacks by thrusting its horns up." },
  { keys: ["\\bbear"], answer: "A bear market is a time when prices fall for a long period and people feel fear. The bear is used because it attacks by swiping its paws down." },
  { keys: ["fixed deposit", "\\bfd\\b"], answer: "A Fixed Deposit (FD) is when you keep money in a bank for a fixed time at a fixed interest rate. It is safe, but the returns are usually lower than shares over a long time." },
  { keys: ["\\brisk"], answer: "Risk is the chance that you get less return than you expect, or lose money. Higher possible returns usually come with higher risk. Open Risk Awareness to find your own risk style." },
  { keys: ["\\b(hi|hello|hey)\\b"], answer: "Hello! 👋 Ask me about words like SIP, inflation, mutual fund, shares, Nifty or diversification." }
];

const aiBox = document.getElementById("ai-box");
const aiForm = document.getElementById("ai-form");
const aiInput = document.getElementById("ai-input");

// Add a message bubble to the chat
function addMessage(text, who) {
  const div = document.createElement("div");
  div.className = "msg " + who;
  div.textContent = text;
  aiBox.appendChild(div);
  aiBox.scrollTop = aiBox.scrollHeight;
  return div;
}

// Find the best answer for the question
function findAnswer(text) {
  for (let i = 0; i < knowledge.length; i++) {
    for (let k = 0; k < knowledge[i].keys.length; k++) {
      if (new RegExp(knowledge[i].keys[k], "i").test(text)) {
        return knowledge[i].answer;
      }
    }
  }
  return "I do not know that one yet. Try asking about: SIP, mutual fund, inflation, shares, Nifty, Sensex, diversification, compound interest, emergency fund, budget, NAV, dividend, IPO, FD or risk.";
}

function askAI(text) {
  addMessage(text, "me");
  const bubble = addMessage("Typing...", "bot");
  const answer = findAnswer(text);

  // Short delay so it feels like the helper is thinking
  setTimeout(function () {
    bubble.textContent = answer;
    aiBox.scrollTop = aiBox.scrollHeight;
  }, 600);
}

aiForm.onsubmit = function (e) {
  e.preventDefault();
  const text = aiInput.value.trim();
  if (text === "") return;
  aiInput.value = "";
  askAI(text);
};

// First message
addMessage("Hi! I explain finance words in simple English. Ask me anything, or tap a button above.", "bot");