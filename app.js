const trains = [
  {
    number: "12951", name: "Mumbai Rajdhani Express", route: "Mumbai Central → New Delhi",
    from: { name: "Mumbai Central", code: "MMCT", time: "17:00" }, to: { name: "New Delhi", code: "NDLS", time: "08:32" },
    duration: "15h 32m", current: "Kota Junction", currentCode: "KOTA", delay: 18,
    stops: [
      { name: "Mumbai Central", code: "MMCT", time: "17:00", platform: "4", state: "passed" },
      { name: "Borivali", code: "BVI", time: "17:32", platform: "5", state: "passed" },
      { name: "Surat", code: "ST", time: "20:07", platform: "2", state: "passed" },
      { name: "Vadodara Junction", code: "BRC", time: "21:35", platform: "1", state: "passed" },
      { name: "Ratlam Junction", code: "RTM", time: "00:55", platform: "3", state: "passed" },
      { name: "Kota Junction", code: "KOTA", time: "04:48", platform: "2", state: "current", detail: "Passing now · demo snapshot" },
      { name: "New Delhi", code: "NDLS", time: "08:32", platform: "16", state: "upcoming" }
    ]
  },
  {
    number: "12627", name: "Karnataka Express", route: "KSR Bengaluru → New Delhi",
    from: { name: "KSR Bengaluru", code: "SBC", time: "19:20" }, to: { name: "New Delhi", code: "NDLS", time: "10:30" },
    duration: "39h 10m", current: "Bhopal Junction", currentCode: "BPL", delay: 0,
    stops: [
      { name: "KSR Bengaluru", code: "SBC", time: "19:20", platform: "8", state: "passed" },
      { name: "Dharwad", code: "DWR", time: "02:08", platform: "1", state: "passed" },
      { name: "Pune Junction", code: "PUNE", time: "11:10", platform: "3", state: "passed" },
      { name: "Bhopal Junction", code: "BPL", time: "23:22", platform: "2", state: "current", detail: "On time · demo snapshot" },
      { name: "Jhansi Junction", code: "VGLJ", time: "03:35", platform: "4", state: "upcoming" },
      { name: "New Delhi", code: "NDLS", time: "10:30", platform: "7", state: "upcoming" }
    ]
  },
  {
    number: "12002", name: "Bhopal Shatabdi Express", route: "Rani Kamlapati → New Delhi",
    from: { name: "Rani Kamlapati", code: "RKMP", time: "15:00" }, to: { name: "New Delhi", code: "NDLS", time: "23:00" },
    duration: "8h 00m", current: "Agra Cantt", currentCode: "AGC", delay: 7,
    stops: [
      { name: "Rani Kamlapati", code: "RKMP", time: "15:00", platform: "1", state: "passed" },
      { name: "Bhopal Junction", code: "BPL", time: "15:10", platform: "2", state: "passed" },
      { name: "Lalitpur", code: "LAR", time: "18:12", platform: "1", state: "passed" },
      { name: "Agra Cantt", code: "AGC", time: "21:06", platform: "3", state: "current", detail: "Running 7 min late · demo snapshot" },
      { name: "New Delhi", code: "NDLS", time: "23:00", platform: "6", state: "upcoming" }
    ]
  }
];

const storageKeys = { saved: "railway-demo-saved", recent: "railway-demo-recent" };
const samplePnr = "8456123097";
let activeTrain = trains[0];
let toastTimer;

function readStorage(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    showToast("Browser storage is unavailable on this device.");
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2300);
}

function renderTrain(train, addRecent = true) {
  activeTrain = train;
  if (addRecent) {
    const recent = readStorage(storageKeys.recent).filter((item) => item.number !== train.number);
    writeStorage(storageKeys.recent, [train, ...recent].slice(0, 3));
  }
  const isSaved = readStorage(storageKeys.saved).some((item) => item.number === train.number);
  const delayBadge = train.delay
    ? `<span class="delay-badge">+${train.delay} min delay</span>`
    : `<span class="delay-badge on-time-badge">On time</span>`;
  const stopsMarkup = train.stops.map((stop) => `
    <div class="stop ${stop.state}">
      <span class="stop-rail"><i class="stop-dot"></i></span>
      <div><span class="stop-name">${escapeHtml(stop.name)}</span><span class="stop-detail">${escapeHtml(stop.code)}${stop.detail ? ` · ${escapeHtml(stop.detail)}` : ""}</span></div>
      <span class="stop-time">${escapeHtml(stop.time)}<em>PF ${escapeHtml(stop.platform)}</em></span>
    </div>`).join("");
  document.querySelector("#result-area").innerHTML = `
    <article class="journey-card">
      <header class="journey-header">
        <div class="journey-top">
          <div><span class="train-id">TRAIN ${escapeHtml(train.number)}</span><h2>${escapeHtml(train.name)}</h2><p class="train-subtitle">Demo schedule · ${escapeHtml(train.route)}</p></div>
          <button type="button" class="save-button ${isSaved ? "saved" : ""}" id="save-current" aria-pressed="${isSaved}"><span aria-hidden="true">${isSaved ? "♥" : "♡"}</span> ${isSaved ? "Saved" : "Save trip"}</button>
        </div>
        <div class="journey-endpoints">
          <div class="endpoint"><span class="time">${escapeHtml(train.from.time)}</span><span class="city">${escapeHtml(train.from.name)} <span class="code">${escapeHtml(train.from.code)}</span></span></div>
          <span class="duration">${escapeHtml(train.duration)}</span>
          <div class="endpoint"><span class="time">${escapeHtml(train.to.time)}</span><span class="city">${escapeHtml(train.to.name)} <span class="code">${escapeHtml(train.to.code)}</span></span></div>
        </div>
      </header>
      <div class="status-strip"><div class="status-current"><i class="pulse"></i> At ${escapeHtml(train.current)} <span class="code">(${escapeHtml(train.currentCode)})</span></div>${delayBadge}</div>
      <div class="timeline-wrap"><div class="timeline-label"><span>JOURNEY TIMELINE</span><strong>${train.stops.length} STOPS</strong></div><div class="timeline">${stopsMarkup}</div>
        <p class="snapshot-note">Times, delay and platforms are illustrative demo data — not live railway information.</p>
      </div>
    </article>`;
  document.querySelector("#save-current").addEventListener("click", toggleSaved);
  document.querySelector("#train-query").value = `${train.number} · ${train.name}`;
  document.querySelector(".clear-input").hidden = false;
  document.querySelector("#search-error").textContent = "";
  renderSaved();
}

function toggleSaved() {
  const saved = readStorage(storageKeys.saved);
  const exists = saved.some((train) => train.number === activeTrain.number);
  const next = exists ? saved.filter((train) => train.number !== activeTrain.number) : [activeTrain, ...saved].slice(0, 6);
  writeStorage(storageKeys.saved, next);
  renderTrain(activeTrain, false);
  showToast(exists ? "Journey removed from saved trips." : "Journey saved on this device.");
}

function renderSaved() {
  const saved = readStorage(storageKeys.saved);
  const recent = readStorage(storageKeys.recent);
  const list = document.querySelector("#saved-list");
  const savedSet = new Set(saved.map((train) => train.number));
  const items = [
    ...saved.map((train) => ({ ...train, isSaved: true })),
    ...recent.filter((train) => !savedSet.has(train.number)).map((train) => ({ ...train, isSaved: false }))
  ];
  if (!items.length) {
    list.innerHTML = `<div class="saved-empty">Save a train to keep it close. Your recent demo searches will appear here too.</div>`;
    return;
  }
  list.innerHTML = items.map((train) => `
    <button type="button" class="saved-item" data-saved-train="${escapeHtml(train.number)}">
      <span class="saved-item-head"><span>${train.isSaved ? "SAVED JOURNEY" : "RECENT SEARCH"}</span><span>${train.isSaved ? "♥" : "↗"}</span></span>
      <span class="saved-item-name">${escapeHtml(train.number)} · ${escapeHtml(train.name)}</span>
      <span class="saved-item-route">${escapeHtml(train.from.name)} → ${escapeHtml(train.to.name)}</span>
    </button>`).join("");
  list.querySelectorAll("[data-saved-train]").forEach((button) => {
    button.addEventListener("click", () => {
      const selected = trains.find((train) => train.number === button.dataset.savedTrain);
      if (selected) renderTrain(selected);
      document.querySelector("#journey").scrollIntoView({ behavior: "smooth" });
    });
  });
}

function renderStationResults(query) {
  const normalized = query.trim().toLowerCase();
  const matches = [];
  trains.forEach((train) => train.stops.forEach((stop) => {
    if (stop.name.toLowerCase().includes(normalized) || stop.code.toLowerCase() === normalized) matches.push({ train, stop });
  }));
  const results = matches.length ? matches.map(({ train, stop }) => `
    <div class="station-result"><span class="station-code">${escapeHtml(stop.code)}</span>
      <div class="station-info"><strong>${escapeHtml(train.number)} · ${escapeHtml(train.name)}</strong><span>${escapeHtml(stop.name)} · scheduled ${escapeHtml(stop.time)} · platform ${escapeHtml(stop.platform)}</span></div>
      <button class="mini-link" type="button" data-station-train="${escapeHtml(train.number)}">Track ↗</button>
    </div>`).join("") : `<div class="saved-empty">No demo trains stop at “${escapeHtml(query.trim())}”. Try Bhopal, New Delhi, or NDLS.</div>`;
  document.querySelector("#result-area").innerHTML = `
    <section class="station-card"><div class="result-heading"><div><span class="section-kicker">STATION LOOKUP</span><h2>${escapeHtml(query.trim())}</h2><p>Scheduled stops in our sample route set</p></div><span class="pnr-status">${matches.length} ${matches.length === 1 ? "TRAIN" : "TRAINS"}</span></div>
      ${results}<p class="snapshot-note">Illustrative schedule and platform data — not live railway information.</p>
    </section>`;
  document.querySelectorAll("[data-station-train]").forEach((button) => button.addEventListener("click", () => {
    const selected = trains.find((train) => train.number === button.dataset.stationTrain);
    if (selected) {
      setMode("train");
      renderTrain(selected);
      document.querySelector("#journey").scrollIntoView({ behavior: "smooth" });
    }
  }));
  document.querySelector("#search-error").textContent = "";
}

function renderPnrResult(pnr) {
  document.querySelector("#result-area").innerHTML = `
    <section class="pnr-card"><div class="result-heading"><div><span class="section-kicker">PNR LOOKUP · DEMO</span><h2>Booking ${escapeHtml(pnr)}</h2><p>Sample journey · 14 Dec 2026</p></div><span class="pnr-status">● CONFIRMED</span></div>
      <div class="pnr-grid">
        <div><span>TRAIN</span><strong>12951 · Mumbai Rajdhani</strong></div><div><span>CLASS</span><strong>AC 2 Tier · A2 / 31</strong></div>
        <div><span>FROM</span><strong>Mumbai Central · 17:00</strong></div><div><span>TO</span><strong>New Delhi · 08:32</strong></div>
        <div><span>PASSENGERS</span><strong>1 passenger</strong></div><div><span>CHART</span><strong>Not prepared</strong></div>
      </div>
      <p class="demo-result-note">This is a fixed sample booking shown for demonstration only. It is not connected to Indian Railways, does not verify your PNR, and must not be used for travel decisions.</p>
    </section>`;
  document.querySelector("#search-error").textContent = "";
}

function renderRouteResults(origin, destination) {
  const normalize = (value) => value.trim().toLowerCase();
  const originQuery = normalize(origin);
  const destinationQuery = normalize(destination);
  const stopMatches = (stop, query) => stop.name.toLowerCase().includes(query) || stop.code.toLowerCase() === query;
  const matches = trains.flatMap((train) => {
    const fromIndex = train.stops.findIndex((stop) => stopMatches(stop, originQuery));
    const toIndex = train.stops.findIndex((stop) => stopMatches(stop, destinationQuery));
    if (fromIndex < 0 || toIndex <= fromIndex) return [];
    return [{ train, from: train.stops[fromIndex], to: train.stops[toIndex], stopsBetween: toIndex - fromIndex - 1 }];
  });
  const results = matches.length ? matches.map(({ train, from, to, stopsBetween }) => `
    <div class="route-result">
      <div><strong>${escapeHtml(train.number)} · ${escapeHtml(train.name)}</strong><span>${escapeHtml(from.name)} ${escapeHtml(from.time)} → ${escapeHtml(to.name)} ${escapeHtml(to.time)} · ${stopsBetween} intermediate ${stopsBetween === 1 ? "stop" : "stops"}</span></div>
      <button class="mini-link" type="button" data-route-train="${escapeHtml(train.number)}">Track ↗</button>
    </div>`).join("") : `<div class="saved-empty">No demo route found for this direction. Try Mumbai Central → New Delhi, Bhopal → New Delhi, or Bengaluru → New Delhi.</div>`;
  document.querySelector("#result-area").innerHTML = `
    <section class="station-card">
      <div class="result-heading"><div><span class="section-kicker">ROUTE FINDER · DEMO</span><h2>${escapeHtml(origin)} → ${escapeHtml(destination)}</h2><p>Sample trains serving both stations in this direction</p></div><span class="pnr-status">${matches.length} ${matches.length === 1 ? "ROUTE" : "ROUTES"}</span></div>
      ${results}<p class="snapshot-note">Sample schedules only — not live availability or railway information.</p>
    </section>`;
  document.querySelectorAll("[data-route-train]").forEach((button) => button.addEventListener("click", () => {
    const selected = trains.find((train) => train.number === button.dataset.routeTrain);
    if (selected) {
      setMode("train");
      renderTrain(selected);
      document.querySelector("#journey").scrollIntoView({ behavior: "smooth" });
    }
  }));
  document.querySelector("#search-error").textContent = "";
}

function setMode(mode) {
  document.querySelectorAll(".mode-tab").forEach((tab) => {
    const selected = tab.dataset.mode === mode;
    tab.classList.toggle("selected", selected);
    tab.setAttribute("aria-selected", String(selected));
  });
  document.querySelectorAll("[data-search-form]").forEach((form) => { form.hidden = form.dataset.searchForm !== mode; });
  document.querySelector("#search-error").textContent = "";
  document.querySelector("#train-suggestions").replaceChildren();
}

function findTrain(query) {
  const normalized = query.trim().toLowerCase();
  return trains.find((train) => train.number === normalized || train.name.toLowerCase().includes(normalized) || train.route.toLowerCase().includes(normalized));
}

document.querySelectorAll(".mode-tab").forEach((tab) => tab.addEventListener("click", () => setMode(tab.dataset.mode)));
const trainInput = document.querySelector("#train-query");
const suggestionBox = document.querySelector("#train-suggestions");
trainInput.addEventListener("input", () => {
  const query = trainInput.value.trim().toLowerCase();
  document.querySelector(".clear-input").hidden = !query;
  if (!query || findTrain(query)) { suggestionBox.replaceChildren(); return; }
  const matches = trains.filter((train) => train.number.includes(query) || train.name.toLowerCase().includes(query)).slice(0, 3);
  suggestionBox.innerHTML = matches.map((train) => `<button class="suggestion-option" type="button" role="option" data-suggestion="${escapeHtml(train.number)}">${escapeHtml(train.number)} · ${escapeHtml(train.name)}<span>${escapeHtml(train.route)}</span></button>`).join("");
  suggestionBox.querySelectorAll("[data-suggestion]").forEach((button) => button.addEventListener("click", () => {
    const train = trains.find((item) => item.number === button.dataset.suggestion);
    if (train) { suggestionBox.replaceChildren(); renderTrain(train); }
  }));
});
document.querySelector(".clear-input").addEventListener("click", () => {
  trainInput.value = "";
  document.querySelector(".clear-input").hidden = true;
  suggestionBox.replaceChildren();
  trainInput.focus();
});
document.querySelector("#train-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const query = trainInput.value.replace(/^(\d+)\s*[·-]\s*/, "$1").trim();
  const train = findTrain(query);
  if (!train) { document.querySelector("#search-error").textContent = "No demo train found. Try 12951, 12627, or 12002."; return; }
  suggestionBox.replaceChildren();
  renderTrain(train);
});
document.querySelector("#station-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const query = document.querySelector("#station-query").value.trim();
  if (query.length < 2) { document.querySelector("#search-error").textContent = "Enter at least two characters or a station code."; return; }
  renderStationResults(query);
});
document.querySelector("#route-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const origin = document.querySelector("#origin-query").value.trim();
  const destination = document.querySelector("#destination-query").value.trim();
  if (origin.length < 2 || destination.length < 2) {
    document.querySelector("#search-error").textContent = "Enter both a starting station and a destination.";
    return;
  }
  if (origin.toLowerCase() === destination.toLowerCase()) {
    document.querySelector("#search-error").textContent = "Choose two different stations for your route.";
    return;
  }
  renderRouteResults(origin, destination);
});
document.querySelector("#pnr-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const pnr = document.querySelector("#pnr-query").value.trim();
  if (!/^\d{10}$/.test(pnr)) { document.querySelector("#search-error").textContent = "Enter a 10-digit number to view the sample result."; return; }
  if (pnr !== samplePnr) {
    document.querySelector("#result-area").innerHTML = `<div class="empty-state"><span class="empty-icon">▤</span><h2>No matching demo booking</h2><p>This demo checks no real PNR. Try the sample number 8456123097 to see the fixed example booking.</p></div>`;
    document.querySelector("#search-error").textContent = "Only the published sample PNR has a demo result.";
    return;
  }
  renderPnrResult(samplePnr);
});
document.querySelector("#swap-route").addEventListener("click", () => {
  const origin = document.querySelector("#origin-query");
  const destination = document.querySelector("#destination-query");
  [origin.value, destination.value] = [destination.value, origin.value];
  origin.focus();
});
document.querySelector("#sample-pnr").addEventListener("click", () => {
  document.querySelector("#pnr-query").value = samplePnr;
  document.querySelector("#pnr-query").focus();
});
document.querySelectorAll("[data-train-pick]").forEach((button) => button.addEventListener("click", () => {
  const train = trains.find((item) => item.number === button.dataset.trainPick);
  if (train) renderTrain(train);
}));

renderTrain(trains[0], false);
