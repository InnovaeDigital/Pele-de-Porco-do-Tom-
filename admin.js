import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  setDoc,
  query,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAiCWd7yuXjDDuLroWa5F2g2Vhi-Con7Ro",
  authDomain: "pele-de-porco.firebaseapp.com",
  projectId: "pele-de-porco",
  storageBucket: "pele-de-porco.firebasestorage.app",
  messagingSenderId: "597113221434",
  appId: "1:597113221434:web:ae9925575790c89512e003",
  measurementId: "G-PQ2W0L2HP1"
};

const ADMIN_PROFILES = {
  francisco: {
    id: "francisco",
    name: "Francisco Tomé",
    email: "francisco@peledeporco.com.br",
    expectedPin: "8521",
    role: "admin_full"
  },
  david: {
    id: "david",
    name: "David P. Tomé",
    email: "david@peledeporco.com.br",
    expectedPin: "3103",
    role: "admin_full"
  }
};

function toFirebasePassword(pin) {
  const cleaned = String(pin || "").trim();
  if (cleaned === "8521" || cleaned === "3103") return `tome_${cleaned}`;
  return cleaned;
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const secondaryApp =
  getApps().find((a) => a.name === "SecondaryUserCreator") ||
  initializeApp(firebaseConfig, "SecondaryUserCreator");
const secondaryAuth = getAuth(secondaryApp);

const authView = document.querySelector("#auth-view");
const dashboardView = document.querySelector("#dashboard-view");
const sessionBar = document.querySelector("#session-bar");
const userEmailEl = document.querySelector("#user-email");

const loginForm = document.querySelector("#login-form");
const loginUser = document.querySelector("#login-user");
const customEmailWrap = document.querySelector("#custom-email-wrap");
const loginEmailInput = document.querySelector("#login-email");
const loginPassword = document.querySelector("#login-password");
const loginError = document.querySelector("#login-error");
const btnLogin = document.querySelector("#btn-login");

// Diagnóstico de ambiente e conexão Firebase
if (window.location.protocol === "file:") {
  if (loginError) {
    loginError.textContent = "Atenção: você abriu o arquivo diretamente via file://. O Firebase Authentication exige rodar por servidor local (http://localhost) ou hospedagem online (https://).";
  }
}

const btnLogout = document.querySelector("#btn-logout");

const storageDetailEl = document.querySelector("#storage-detail");
const storagePctEl = document.querySelector("#storage-pct");
const storageCapSelect = document.querySelector("#storage-cap-select");
const storageBarFill = document.querySelector("#storage-bar-fill");
const storageProgressbar = document.querySelector("#storage-progressbar");
const storageBreakdownEl = document.querySelector("#storage-breakdown");

const entryForm = document.querySelector("#entry-form");
const formTitle = document.querySelector("#form-title");
const entryAmount = document.querySelector("#entry-amount");
const entryDate = document.querySelector("#entry-date");
const entryTitle = document.querySelector("#entry-title");
const entryClientSelectWrap = document.querySelector("#entry-client-select-wrap");
const entryClientSelect = document.querySelector("#entry-client-select");
const entrySupplierWrap = document.querySelector("#entry-supplier-wrap");
const entryParty = document.querySelector("#entry-party");
const entryNotes = document.querySelector("#entry-notes");
const entryFeedback = document.querySelector("#entry-feedback");
const btnSaveEntry = document.querySelector("#btn-save-entry");
const btnCancelEdit = document.querySelector("#btn-cancel-edit");

const entriesList = document.querySelector("#entries-list");
const searchInput = document.querySelector("#search-input");
const monthFilter = document.querySelector("#month-filter");
const btnClearMonth = document.querySelector("#btn-clear-month");
const btnExportCsv = document.querySelector("#btn-export-csv");

const kpiVendas = document.querySelector("#kpi-vendas");
const kpiVendasCount = document.querySelector("#kpi-vendas-count");
const kpiGastos = document.querySelector("#kpi-gastos");
const kpiGastosCount = document.querySelector("#kpi-gastos-count");
const kpiMargem = document.querySelector("#kpi-margem");
const kpiMargemPct = document.querySelector("#kpi-margem-pct");
const kpiReceber = document.querySelector("#kpi-receber");
const kpiReceberCount = document.querySelector("#kpi-receber-count");

const clientForm = document.querySelector("#client-form");
const clientFormTitle = document.querySelector("#client-form-title");
const clientNameInput = document.querySelector("#client-name");
const clientPhoneInput = document.querySelector("#client-phone");
const clientAddressInput = document.querySelector("#client-address");
const clientNotesInput = document.querySelector("#client-notes");
const clientFeedback = document.querySelector("#client-feedback");
const btnSaveClient = document.querySelector("#btn-save-client");
const btnCancelClientEdit = document.querySelector("#btn-cancel-client-edit");
const clientsListEl = document.querySelector("#clients-list");
const clientsCountEl = document.querySelector("#clients-count");
const clientSearchInput = document.querySelector("#client-search-input");

const saleItemForm = document.querySelector("#sale-item-form");
const saleItemFormTitle = document.querySelector("#sale-item-form-title");
const saleClientSelect = document.querySelector("#sale-client");
const saleMaterialInput = document.querySelector("#sale-material");
const saleQtyInput = document.querySelector("#sale-qty");
const saleUnitSelect = document.querySelector("#sale-unit");
const saleDateInput = document.querySelector("#sale-date");
const salePriceInput = document.querySelector("#sale-price");
const saleCostInput = document.querySelector("#sale-cost");
const saleNotesInput = document.querySelector("#sale-notes");
const saleSyncCaixaCheckbox = document.querySelector("#sale-sync-caixa");
const salePreviewEl = document.querySelector("#sale-preview");
const saleItemFeedback = document.querySelector("#sale-item-feedback");
const btnSaveSaleItem = document.querySelector("#btn-save-sale-item");
const btnCancelSaleEdit = document.querySelector("#btn-cancel-sale-edit");
const clientProfitTbody = document.querySelector("#client-profit-tbody");
const salesItemsList = document.querySelector("#sales-items-list");
const reportSearchInput = document.querySelector("#report-search-input");
const btnExportReportCsv = document.querySelector("#btn-export-report-csv");
const btnPrintReport = document.querySelector("#btn-print-report");

const repTotalQty = document.querySelector("#rep-total-qty");
const repTotalRev = document.querySelector("#rep-total-rev");
const repTotalCost = document.querySelector("#rep-total-cost");
const repTotalProfit = document.querySelector("#rep-total-profit");

const tabUsuarios = document.querySelector("#tab-usuarios");
const createUserForm = document.querySelector("#create-user-form");
const newUserNameInput = document.querySelector("#new-user-name");
const newUserEmailInput = document.querySelector("#new-user-email");
const newUserPasswordInput = document.querySelector("#new-user-password");
const newUserRoleSelect = document.querySelector("#new-user-role");
const createUserFeedback = document.querySelector("#create-user-feedback");
const btnCreateUser = document.querySelector("#btn-create-user");
const usersListEl = document.querySelector("#users-list");

let currentUser = null;
let currentProfile = null;
let unsubEntries = null;
let unsubClients = null;
let unsubSalesItems = null;
let unsubUsers = null;

let allEntries = [];
let allClients = [];
let allSalesItems = [];
let allAdmins = [];

let selectedType = "venda";
let activeFilter = "todos";
let editingId = null;
let editingClientId = null;
let editingSaleId = null;

function getTodayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

entryDate.value = getTodayISO();
if (saleDateInput) if (saleDateInput) saleDateInput.value = getTodayISO();

function formatBRL(value) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function formatBytes(bytes) {
  const b = Number(bytes || 0);
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(2).replace(".", ",")} KB`;
  if (b < 1024 * 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(2).replace(".", ",")} MB`;
  return `${(b / (1024 * 1024 * 1024)).toFixed(2).replace(".", ",")} GiB`;
}

function formatNumberBR(num, decimals = 2) {
  return Number(num || 0).toLocaleString("pt-BR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function parseBRLAmount(raw) {
  if (!raw && raw !== 0) return NaN;
  const cleaned = String(raw)
    .trim()
    .replace(/R\$/gi, "")
    .replace(/\s+/g, "")
    .replace(/\.(?=\d{3}(?:,|$))/g, "")
    .replace(",", ".");
  return Number(cleaned);
}

function escapeHTML(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getProfileByEmail(email) {
  const normalized = String(email || "").toLowerCase();
  const preset = Object.values(ADMIN_PROFILES).find((p) => p.email.toLowerCase() === normalized);
  if (preset) return preset;
  const docAdmin = allAdmins.find((a) => String(a.email || "").toLowerCase() === normalized);
  if (docAdmin) {
    return {
      id: docAdmin.id,
      name: docAdmin.name || docAdmin.email,
      email: docAdmin.email,
      role: docAdmin.role || "admin_full"
    };
  }
  return null;
}

function applyRolePermissions(profile) {
  const allowedToCreate = canCreateUsers(profile);
  const createCard = createUserForm?.closest(".card");
  if (createCard) {
    createCard.hidden = !allowedToCreate;
  }
  if (createUserForm) {
    createUserForm.querySelectorAll("input, select, button").forEach((el) => {
      el.disabled = !allowedToCreate;
    });
  }
}

function activateSection(target, shouldScrollTop = true) {
  if (target === "usuarios" && currentProfile?.role === "operador") {
    target = "caixa";
  }
  document.querySelectorAll(".section-tab").forEach((b) => {
    const isAct = b.dataset.section === target;
    b.classList.toggle("active", isAct);
    b.setAttribute("aria-selected", String(isAct));
  });
  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.hidden = panel.id !== `panel-${target}`;
  });
  if (shouldScrollTop) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

document.querySelectorAll(".section-tab").forEach((tabBtn) => {
  tabBtn.addEventListener("click", () => {
    activateSection(tabBtn.dataset.section, true);
  });
});

document.querySelectorAll("[data-goto-section]").forEach((btn) => {
  btn.addEventListener("click", () => {
    activateSection(btn.dataset.gotoSection, true);
  });
});



function canCreateUsers(profile) {
  const email = String(profile?.email || "").trim().toLowerCase();
  const name = String(profile?.name || "").trim().toLowerCase();
  return (
    email === "david.tome.admin@peledeporcotome.local" ||
    name === "david p. tomé" ||
    name === "david p. tome"
  );
}

let saleLineCounter = 0;

function createSaleLineElement(initial = {}) {
  saleLineCounter += 1;
  const lineId = saleLineCounter;
  const qtyVal = initial.qty ? String(initial.qty).replace(".", ",") : "";
  const weightVal = initial.weight === "100g" ? "100g" : "50g";
  const sellVal = initial.unitPrice ? String(initial.unitPrice).replace(".", ",") : "";
  const resellVal =
    initial.resellPrice !== null && initial.resellPrice !== undefined
      ? String(initial.resellPrice).replace(".", ",")
      : "";

  const wrapper = document.createElement("div");
  wrapper.className = "sale-line-card";
  wrapper.dataset.lineId = String(lineId);

  wrapper.innerHTML = `
    <div class="sale-line-top">
      <span class="sale-line-badge">Item #${lineId}</span>
      <button type="button" class="btn-remove-line" data-remove-line="${lineId}" title="Remover item">×</button>
    </div>
    <div class="row-2">
      <div>
        <label for="line-qty-${lineId}">Quantidade de pacotes</label>
        <input id="line-qty-${lineId}" class="line-qty" type="text" inputmode="numeric" placeholder="Ex: 20" value="${escapeHTML(qtyVal)}">
      </div>
      <div>
        <label for="line-weight-${lineId}">Pacote (50g ou 100g)</label>
        <select id="line-weight-${lineId}" class="line-weight">
          <option value="50g" ${weightVal === "50g" ? "selected" : ""}>50g</option>
          <option value="100g" ${weightVal === "100g" ? "selected" : ""}>100g</option>
        </select>
      </div>
    </div>
    <div class="row-2">
      <div>
        <label for="line-price-${lineId}">Valor que estou vendendo (R$)</label>
        <input id="line-price-${lineId}" class="line-price" type="text" inputmode="decimal" placeholder="Ex: 5,00" value="${escapeHTML(sellVal)}">
      </div>
      <div>
        <label for="line-resell-${lineId}">Por quanto o cliente vai vender (R$)</label>
        <input id="line-resell-${lineId}" class="line-resell" type="text" inputmode="decimal" placeholder="Ex: 8,00" value="${escapeHTML(resellVal)}">
      </div>
    </div>
    <div class="pack-subtotal-box line-summary-box">
      <span>Subtotal: <b>R$ 0,00</b></span>
      <small>Lucro que o cliente terá: <b>—</b></small>
    </div>
  `;

  wrapper.querySelectorAll("input, select").forEach((inp) => {
    inp.addEventListener("input", updateCaixaSalePreview);
    inp.addEventListener("change", updateCaixaSalePreview);
  });

  return wrapper;
}

function syncRemoveButtonsState() {
  const container = document.querySelector("#sale-lines-container");
  if (!container) return;
  const cards = container.querySelectorAll(".sale-line-card");
  cards.forEach((card, idx) => {
    const badge = card.querySelector(".sale-line-badge");
    if (badge) badge.textContent = `Item #${idx + 1}`;
    const btn = card.querySelector(".btn-remove-line");
    if (btn) btn.hidden = cards.length <= 1;
  });
}

function addSaleLine(initial = {}) {
  const container = document.querySelector("#sale-lines-container");
  if (!container) return;
  container.appendChild(createSaleLineElement(initial));
  syncRemoveButtonsState();
  updateCaixaSalePreview();
}

function resetSaleLines(items = [{}]) {
  const container = document.querySelector("#sale-lines-container");
  if (!container) return;
  container.innerHTML = "";
  saleLineCounter = 0;
  const list = Array.isArray(items) && items.length > 0 ? items : [{}];
  list.forEach((it) => addSaleLine(it));
}

document.querySelector("#btn-add-sale-line")?.addEventListener("click", () => {
  const container = document.querySelector("#sale-lines-container");
  const existingWeights = [...(container?.querySelectorAll(".line-weight") || [])].map((s) => s.value);
  const nextWeight = existingWeights.includes("50g") && !existingWeights.includes("100g") ? "100g" : "50g";
  addSaleLine({ weight: nextWeight });
});

document.querySelector("#sale-lines-container")?.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-remove-line]");
  if (!btn) return;
  const card = btn.closest(".sale-line-card");
  if (card) {
    card.remove();
    syncRemoveButtonsState();
    updateCaixaSalePreview();
  }
});

function setFormType(type) {
  selectedType = type;
  document.querySelectorAll(".type-tabs button").forEach((btn) => {
    const active = btn.dataset.type === type;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  const isPackSale = type === "venda" || type === "receber";
  const packsWrap = document.querySelector("#caixa-packs-wrap");
  const amountWrap = document.querySelector("#entry-amount-wrap");

  if (packsWrap) packsWrap.hidden = !isPackSale;
  if (amountWrap) amountWrap.hidden = isPackSale;
  if (entryAmount) entryAmount.required = !isPackSale;

  entryClientSelectWrap.hidden = !isPackSale;
  entryClientSelect.required = isPackSale;
  entrySupplierWrap.hidden = isPackSale;
  updateCaixaSalePreview();
}

function getCaixaPackMetrics() {
  const cards = [...(document.querySelectorAll("#sale-lines-container .sale-line-card") || [])];
  const lines = [];

  let q50 = 0, p50 = 0, r50 = null, r50Raw = "";
  let q100 = 0, p100 = 0, r100 = null, r100Raw = "";

  let totalRev = 0;
  let totalPacks = 0;
  let totalGrams = 0;
  let hasClientProfit = false;
  let clientProfitTotal = 0;

  cards.forEach((card) => {
    const qty = Math.max(0, parseBRLAmount(card.querySelector(".line-qty")?.value) || 0);
    const weight = card.querySelector(".line-weight")?.value === "100g" ? "100g" : "50g";
    const unitPrice = Math.max(0, parseBRLAmount(card.querySelector(".line-price")?.value) || 0);
    const resellRaw = (card.querySelector(".line-resell")?.value || "").trim();
    const resellPrice = resellRaw !== "" ? parseBRLAmount(resellRaw) : null;

    const subtotal = qty * unitPrice;
    const clientProfit = qty > 0 && resellPrice !== null && Number.isFinite(resellPrice)
      ? qty * (resellPrice - unitPrice)
      : null;

    const subBox = card.querySelector(".line-summary-box");
    if (subBox) {
      const cliHtml = clientProfit !== null
        ? `Lucro que o cliente terá: <b class="${clientProfit >= 0 ? "profit-pos" : "profit-neg"}">${formatBRL(clientProfit)}</b>`
        : `Lucro que o cliente terá: <b>—</b>`;
      subBox.innerHTML = `<span>Subtotal (${escapeHTML(weight)}): <b>${formatBRL(subtotal)}</b></span><small>${cliHtml}</small>`;
    }

    lines.push({ qty, weight, unitPrice, resellRaw, resellPrice, subtotal, clientProfit });

    if (qty > 0) {
      totalPacks += qty;
      totalGrams += qty * (weight === "100g" ? 100 : 50);
      totalRev += subtotal;

      if (clientProfit !== null) {
        hasClientProfit = true;
        clientProfitTotal += clientProfit;
      }

      if (weight === "50g") {
        q50 += qty;
        p50 = unitPrice;
        if (resellRaw !== "") {
          r50Raw = resellRaw;
          r50 = resellPrice;
        }
      } else {
        q100 += qty;
        p100 = unitPrice;
        if (resellRaw !== "") {
          r100Raw = resellRaw;
          r100 = resellPrice;
        }
      }
    }
  });

  const activeLines = lines.filter((l) => l.qty > 0);
  const summaryPacks = activeLines.length > 0
    ? activeLines.map((l) => `${formatNumberBR(l.qty, 0)}x ${l.weight}`).join(" + ")
    : "";

  return {
    lines,
    q50, p50, r50, r50Raw,
    q100, p100, r100, r100Raw,
    totalRev, totalPacks, totalGrams,
    hasClientProfit,
    clientProfitTotal: hasClientProfit ? clientProfitTotal : null,
    summaryPacks
  };
}

function updateCaixaSalePreview() {
  const m = getCaixaPackMetrics();
  const previewBox = document.querySelector("#caixa-sale-preview");
  if (!previewBox) return;

  previewBox.innerHTML = `
    <span>Total da Venda: <b>${formatBRL(m.totalRev)}</b></span>
    <span class="client-profit-highlight">Lucro que o Cliente Terá: ${
      m.hasClientProfit
        ? `<b class="${m.clientProfitTotal >= 0 ? "profit-pos" : "profit-neg"}">${formatBRL(m.clientProfitTotal)}</b>`
        : `<b>—</b>`
    }</span>
  `;
}

document.querySelectorAll(".type-tabs button").forEach((btn) => {
  btn.addEventListener("click", () => setFormType(btn.dataset.type));
});

document.querySelectorAll(".filter-pills button").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeFilter = btn.dataset.filter;
    document.querySelectorAll(".filter-pills button").forEach((b) => {
      b.classList.toggle("active", b.dataset.filter === activeFilter);
    });
    renderCaixa();
  });
});

searchInput.addEventListener("input", renderCaixa);
clientSearchInput.addEventListener("input", renderClientsList);
monthFilter.addEventListener("change", () => {
  renderCaixa();
});
btnClearMonth.addEventListener("click", () => {
  monthFilter.value = "";
  renderCaixa();
});
storageCapSelect.addEventListener("change", updateStorageMonitor);

loginUser.innerHTML =
  Object.values(ADMIN_PROFILES)
    .map((p) => `<option value="${escapeHTML(p.id)}">${escapeHTML(p.name)}</option>`)
    .join("") + `<option value="custom">Outro usuário cadastrado (e-mail)</option>`;

loginUser.addEventListener("change", () => {
  const isCustom = loginUser.value === "custom";
  customEmailWrap.hidden = !isCustom;
  loginEmailInput.required = isCustom;
  loginPassword.inputMode = isCustom ? "text" : "numeric";
  loginPassword.placeholder = isCustom ? "Digite sua senha" : "••••";
  loginError.textContent = "";
});

let isLoggingIn = false;
let welcomeParticlesRaf = null;
let welcomeHideTimer = null;
let welcomeExitTimer = null;

function dismissWelcomeAnimation() {
  const overlay = document.getElementById("welcome-overlay");
  if (!overlay) return;
  clearTimeout(welcomeHideTimer);
  clearTimeout(welcomeExitTimer);
  overlay.classList.add("exit");
  overlay.style.opacity = "0";
  welcomeExitTimer = setTimeout(() => {
    overlay.classList.remove("active", "exit");
    overlay.style.display = "none";
    overlay.style.visibility = "hidden";
    overlay.setAttribute("aria-hidden", "true");
    if (welcomeParticlesRaf) {
      cancelAnimationFrame(welcomeParticlesRaf);
      welcomeParticlesRaf = null;
    }
  }, 550);
}

function playWelcomeAnimation(userName, roleLabel) {
  const overlay = document.getElementById("welcome-overlay");
  const titleEl = document.getElementById("welcome-username");
  const roleEl = document.getElementById("welcome-role-label");
  if (!overlay || !titleEl) return;

  clearTimeout(welcomeHideTimer);
  clearTimeout(welcomeExitTimer);

  const hour = new Date().getHours();
  let greeting = "Bem-vindo";
  if (hour >= 5 && hour < 12) greeting = "Bom dia";
  else if (hour >= 12 && hour < 18) greeting = "Boa tarde";
  else greeting = "Boa noite";

  const nameClean = String(userName || "Administrador").trim();
  titleEl.textContent = `${greeting}, ${nameClean}!`;
  if (roleEl) {
    roleEl.textContent = `Painel do Tomé · ${roleLabel || "Administrador"}`;
  }

  overlay.classList.remove("exit", "active");
  overlay.style.display = "flex";
  overlay.style.visibility = "visible";
  overlay.style.opacity = "1";
  overlay.style.pointerEvents = "all";
  overlay.setAttribute("aria-hidden", "false");
  void overlay.offsetWidth;

  startWelcomeParticles();
  overlay.classList.add("active");

  welcomeHideTimer = setTimeout(() => {
    dismissWelcomeAnimation();
  }, 2900);
}

const initOverlayEl = document.getElementById("welcome-overlay");
if (initOverlayEl) {
  initOverlayEl.addEventListener("click", dismissWelcomeAnimation);
}

function startWelcomeParticles() {
  const canvas = document.getElementById("welcome-particles");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = [
    "rgba(243, 174, 67, ",
    "rgba(249, 232, 198, ",
    "rgba(190, 67, 23, "
  ];

  const particles = Array.from({ length: 65 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: Math.random() * 3.2 + 0.8,
    speedY: -(Math.random() * 1.4 + 0.35),
    speedX: (Math.random() - 0.5) * 0.75,
    alpha: Math.random() * 0.75 + 0.2,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));

  if (welcomeParticlesRaf) cancelAnimationFrame(welcomeParticlesRaf);

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of particles) {
      p.y += p.speedY;
      p.x += p.speedX;
      if (p.y < -10) {
        p.y = canvas.height + 10;
        p.x = Math.random() * canvas.width;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `${p.color}${p.alpha})`;
      ctx.fill();
    }
    welcomeParticlesRaf = requestAnimationFrame(render);
  }

  render();
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.textContent = "";

  const selectedKey = loginUser.value;
  const rawPass = loginPassword.value.trim();

  if (!rawPass) {
    loginError.textContent = "Digite a senha para entrar.";
    return;
  }

  let emailToAuth = "";
  let passwordToAuth = "";
  let fallbackPasswords = [];
  let presetProfile = null;

  if (selectedKey === "custom") {
    emailToAuth = loginEmailInput.value.trim().toLowerCase();
    if (!emailToAuth) {
      loginError.textContent = "Informe o e-mail do usuário cadastrado.";
      return;
    }
    passwordToAuth = rawPass;
    fallbackPasswords = [toFirebasePassword(rawPass)];
  } else {
    presetProfile = ADMIN_PROFILES[selectedKey];
    if (!presetProfile) {
      loginError.textContent = "Selecione um administrador válido.";
      return;
    }
    if (rawPass !== presetProfile.expectedPin) {
      loginError.textContent = "Senha incorreta para este administrador.";
      return;
    }
    emailToAuth = presetProfile.email;
    passwordToAuth = toFirebasePassword(rawPass);
    fallbackPasswords = [rawPass, `tome_${rawPass}`];
  }

  btnLogin.disabled = true;
  btnLogin.textContent = "Entrando...";
  isLoggingIn = true;

  try {
    let credResult = null;
    const candidates = [passwordToAuth, ...fallbackPasswords].filter(
      (v, i, arr) => v && arr.indexOf(v) === i
    );

    let lastAuthErr = null;
    for (const pwdCandidate of candidates) {
      try {
        credResult = await signInWithEmailAndPassword(auth, emailToAuth, pwdCandidate);
        lastAuthErr = null;
        break;
      } catch (tryErr) {
        lastAuthErr = tryErr;
        if (
          tryErr.code !== "auth/invalid-credential" &&
          tryErr.code !== "auth/wrong-password" &&
          tryErr.code !== "auth/invalid-login-credentials"
        ) {
          break;
        }
      }
    }

    if (!credResult && lastAuthErr) {
      throw lastAuthErr;
    }

    const signedEmail = credResult?.user?.email || emailToAuth;
    let profNow = getProfileByEmail(signedEmail);

    if (!profNow && credResult?.user?.uid) {
      try {
        const snap = await getDoc(doc(db, "empresa", "tome", "admins", credResult.user.uid));
        if (snap.exists()) {
          profNow = snap.data();
        }
      } catch (_) {}
    }

    profNow = profNow || {
      name: credResult?.user?.displayName || signedEmail,
      role: "admin_full"
    };

    const roleTxt = profNow.role === "operador" ? "Operador" : "Admin Full";
    playWelcomeAnimation(profNow.name, roleTxt);
  } catch (err) {
    isLoggingIn = false;
    if (
      presetProfile &&
      (err.code === "auth/user-not-found" ||
        err.code === "auth/invalid-credential" ||
        err.code === "auth/invalid-login-credentials")
    ) {
      try {
        const cred = await createUserWithEmailAndPassword(auth, emailToAuth, passwordToAuth);
        await updateProfile(cred.user, { displayName: presetProfile.name });
        playWelcomeAnimation(presetProfile.name, "Admin Full");
      } catch (createErr) {
        loginError.textContent =
          "Não foi possível autenticar (" + (createErr.code || "erro") + "). Verifique o Firebase Auth.";
      }
    } else if (
      err.code === "auth/user-not-found" ||
      err.code === "auth/invalid-credential" ||
      err.code === "auth/wrong-password" ||
      err.code === "auth/invalid-login-credentials"
    ) {
      loginError.textContent = "E-mail ou senha inválidos. Verifique os dados e tente novamente.";
    } else if (err.code === "auth/too-many-requests") {
      loginError.textContent = "Muitas tentativas seguidas. Aguarde alguns instantes e tente de novo.";
    } else if (err.code === "auth/network-request-failed") {
      loginError.textContent = "Falha de rede ao conectar ao Firebase. Verifique sua internet, bloqueadores/extensões ou se está rodando em http/https.";
    } else if (err.code === "auth/unauthorized-domain") {
      loginError.textContent = "Domínio não autorizado no Firebase Authentication. Adicione este domínio em Firebase Console > Authentication > Settings > Authorized domains.";
    } else if (err.code === "auth/operation-not-allowed") {
      loginError.textContent = "Login por E-mail/Senha não está ativado no Firebase Authentication.";
    } else {
      loginError.textContent = "Erro ao autenticar: " + (err.code || err.message);
    }
  } finally {
    btnLogin.disabled = false;
    btnLogin.textContent = "Entrar no painel ↗";
  }
});

btnLogout.addEventListener("click", async () => {
  await signOut(auth);
});

onAuthStateChanged(auth, async (user) => {
  currentUser = user;
  [unsubEntries, unsubClients, unsubSalesItems, unsubUsers].forEach((fn) => {
    if (typeof fn === "function") fn();
  });
  unsubEntries = null;
  unsubClients = null;
  unsubSalesItems = null;
  unsubUsers = null;

  const dockEl = document.getElementById("floating-kpi-dock");
  const storageDockEl = document.getElementById("floating-storage-dock");

  if (user) {
    let existingDocData = null;
    const adminDocRef = doc(db, "empresa", "tome", "admins", user.uid);
    try {
      const existingSnap = await getDoc(adminDocRef);
      if (existingSnap.exists()) {
        existingDocData = existingSnap.data();
      }
    } catch (_) {}

    const preset = getProfileByEmail(user.email);
    currentProfile = {
      id: user.uid,
      name: preset?.name || existingDocData?.name || user.displayName || user.email || "Admin",
      email: user.email,
      role: preset?.role || existingDocData?.role || "admin_full"
    };

    authView.hidden = true;
    dashboardView.hidden = false;
    sessionBar.hidden = false;
    if (dockEl) dockEl.hidden = false;
    if (storageDockEl) storageDockEl.hidden = false;
    const roleLabel = currentProfile.role === "operador" ? "Operador" : "Admin Full";
    userEmailEl.textContent = `${currentProfile.name} · ${roleLabel}`;
    applyRolePermissions(currentProfile);

    if (isLoggingIn) {
      isLoggingIn = false;
    }

    try {
      await setDoc(
        adminDocRef,
        {
          name: currentProfile.name,
          email: currentProfile.email,
          role: currentProfile.role,
          lastAccess: serverTimestamp()
        },
        { merge: true }
      );
    } catch (_) {}

    subscribeAllCollections();
  } else {
    currentProfile = null;
    authView.hidden = false;
    dashboardView.hidden = true;
    sessionBar.hidden = true;
    if (dockEl) dockEl.hidden = true;
    if (storageDockEl) storageDockEl.hidden = true;
    loginPassword.value = "";
    allEntries = [];
    allClients = [];
    allSalesItems = [];
    allAdmins = [];
  }
});

function toMillis(val) {
  if (!val) return 0;
  if (typeof val.toMillis === "function") return val.toMillis();
  if (typeof val.seconds === "number") return val.seconds * 1000;
  const parsed = Date.parse(String(val));
  return Number.isFinite(parsed) ? parsed : 0;
}

function sortByDateDesc(list) {
  return [...list].sort((a, b) => {
    const dateA = String(a.date || "");
    const dateB = String(b.date || "");
    if (dateA !== dateB) return dateB.localeCompare(dateA);
    return toMillis(b.createdAt) - toMillis(a.createdAt);
  });
}

function subscribeAllCollections() {
  const entriesRef = collection(db, "empresa", "tome", "lancamentos");
  unsubEntries = onSnapshot(
    query(entriesRef),
    (snapshot) => {
      allEntries = sortByDateDesc(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      renderCaixa();
      updateStorageMonitor();
    },
    (err) => {
      console.error("Erro Firestore lancamentos:", err);
      entriesList.innerHTML = `<p class="empty-state">Erro ao carregar anotações (${escapeHTML(err.code || "Firestore")}). Verifique as regras de segurança.</p>`;
    }
  );

  const clientsRef = collection(db, "empresa", "tome", "clientes");
  unsubClients = onSnapshot(
    query(clientsRef),
    (snapshot) => {
      allClients = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "pt-BR"));
      populateClientSelects();
      renderClientsList();
      updateStorageMonitor();
    },
    (err) => {
      console.error("Erro Firestore clientes:", err);
      clientsListEl.innerHTML = `<p class="empty-state">Erro ao carregar clientes (${escapeHTML(err.code || "Firestore")}).</p>`;
    }
  );

  const salesItemsRef = collection(db, "empresa", "tome", "vendas_materiais");
  unsubSalesItems = onSnapshot(
    query(salesItemsRef),
    (snapshot) => {
      allSalesItems = sortByDateDesc(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      updateStorageMonitor();
    },
    (err) => {
      console.error("Erro Firestore vendas_materiais:", err);
    }
  );

  const adminsRef = collection(db, "empresa", "tome", "admins");
  unsubUsers = onSnapshot(
    query(adminsRef),
    (snapshot) => {
      allAdmins = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      const resolved = getProfileByEmail(currentUser?.email);
      if (resolved) {
        currentProfile = resolved;
        const roleLabel = currentProfile.role === "operador" ? "Operador" : "Admin Full";
        userEmailEl.textContent = `${currentProfile.name} · ${roleLabel}`;
        applyRolePermissions(currentProfile);
      }
      renderUsersList();
      updateStorageMonitor();
    },
    () => {
      renderUsersList();
    }
  );
}

function populateClientSelects(selectedClientId = "") {
  const buildOptions = (currentVal) => {
    if (allClients.length === 0) {
      return `<option value="">Nenhum cliente cadastrado — cadastre na aba Novo Cliente</option>`;
    }
    const base = `<option value="">Selecione um cliente cadastrado...</option>`;
    const opts = allClients
      .map((c) => {
        const label = c.phone ? `${c.name} (${c.phone})` : c.name;
        const isSel = c.id === currentVal || c.name === currentVal ? "selected" : "";
        return `<option value="${escapeHTML(c.id)}" ${isSel}>${escapeHTML(label)}</option>`;
      })
      .join("");
    return base + opts;
  };

  const prevEntryVal = selectedClientId || entryClientSelect.value;
  entryClientSelect.innerHTML = buildOptions(prevEntryVal);
}

function resetClientForm() {
  editingClientId = null;
  clientFormTitle.textContent = "Cadastrar novo cliente";
  btnSaveClient.textContent = "Salvar cliente ↗";
  btnCancelClientEdit.hidden = true;
  clientNameInput.value = "";
  clientPhoneInput.value = "";
  clientAddressInput.value = "";
  clientNotesInput.value = "";
}

btnCancelClientEdit.addEventListener("click", () => {
  resetClientForm();
  clientFeedback.textContent = "";
});

clientForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser) return;

  const name = clientNameInput.value.trim();
  const phone = clientPhoneInput.value.trim();
  const address = clientAddressInput.value.trim();
  const notes = clientNotesInput.value.trim();

  if (!name) {
    clientFeedback.textContent = "Informe o nome do cliente ou comércio.";
    return;
  }

  btnSaveClient.disabled = true;
  clientFeedback.textContent = "Salvando cliente...";

  try {
    const colRef = collection(db, "empresa", "tome", "clientes");
    if (editingClientId) {
      await updateDoc(doc(colRef, editingClientId), {
        name,
        phone,
        address,
        notes,
        updatedBy: currentProfile ? currentProfile.name : currentUser.email,
        updatedAt: serverTimestamp()
      });
      clientFeedback.textContent = "Cadastro do cliente atualizado!";
    } else {
      const docRef = await addDoc(colRef, {
        name,
        phone,
        address,
        notes,
        createdBy: currentProfile ? currentProfile.name : currentUser.email,
        createdAt: serverTimestamp()
      });
      clientFeedback.textContent = `Cliente "${name}" salvo e já disponível para seleção nas vendas!`;
      populateClientSelects(docRef.id);
    }
    resetClientForm();
  } catch (err) {
    clientFeedback.textContent = "Erro ao salvar cliente: " + (err.code || err.message);
  } finally {
    btnSaveClient.disabled = false;
  }
});

function renderClientsList() {
  clientsCountEl.textContent = String(allClients.length);
  const term = clientSearchInput.value.trim().toLowerCase();

  const filtered = allClients.filter((c) => {
    if (!term) return true;
    const hay = `${c.name || ""} ${c.phone || ""} ${c.address || ""} ${c.notes || ""}`.toLowerCase();
    return hay.includes(term);
  });

  if (filtered.length === 0) {
    clientsListEl.innerHTML = `<p class="empty-state">Nenhum cliente cadastrado encontrado.</p>`;
    return;
  }

  clientsListEl.innerHTML = filtered
    .map((c) => {
      return `
        <article class="entry-item" data-id="${escapeHTML(c.id)}">
          <div class="entry-head">
            <h4 class="entry-title">${escapeHTML(c.name)}</h4>
            <span class="tag tag-venda">Cadastrado</span>
          </div>
          <div class="client-meta">
            ${c.phone ? `<span>Tel: ${escapeHTML(c.phone)}</span>` : `<span>Sem telefone</span>`}
            ${c.address ? `<span>Local: ${escapeHTML(c.address)}</span>` : ""}
          </div>
          ${c.notes ? `<p class="entry-notes">${escapeHTML(c.notes)}</p>` : ""}
          <div class="entry-actions">
            <button class="btn-small confirm-pay" type="button" data-client-action="sell" data-id="${escapeHTML(c.id)}">Lançar Venda ↗</button>
            <button class="btn-small" type="button" data-client-action="edit" data-id="${escapeHTML(c.id)}">Editar</button>
            <button class="btn-small delete" type="button" data-client-action="delete" data-id="${escapeHTML(c.id)}">Excluir</button>
          </div>
        </article>
      `;
    })
    .join("");
}

clientsListEl.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-client-action]");
  if (!btn || !currentUser) return;

  const action = btn.dataset.clientAction;
  const id = btn.dataset.id;
  const client = allClients.find((x) => x.id === id);
  if (!client) return;

  if (action === "sell") {
    populateClientSelects(client.id);
    setFormType("venda");
    activateSection("caixa", true);
    document.querySelector(".line-qty")?.focus();
  } else if (action === "edit") {
    editingClientId = client.id;
    clientFormTitle.textContent = "Editar cliente";
    btnSaveClient.textContent = "Atualizar cliente ↗";
    btnCancelClientEdit.hidden = false;
    clientNameInput.value = client.name || "";
    clientPhoneInput.value = client.phone || "";
    clientAddressInput.value = client.address || "";
    clientNotesInput.value = client.notes || "";
    clientFeedback.textContent = "";
    clientForm.scrollIntoView({ behavior: "smooth", block: "start" });
  } else if (action === "delete") {
    if (window.confirm(`Excluir o cliente "${client.name}"?`)) {
      if (editingClientId === id) resetClientForm();
      await deleteDoc(doc(db, "empresa", "tome", "clientes", id));
    }
  }
});

function estimateDocBytes(obj) {
  const jsonStr = JSON.stringify(obj || {});
  const utf8Bytes = new TextEncoder().encode(jsonStr).length;
  return utf8Bytes + 96;
}

function updateStorageMonitor() {
  const capBytes = Number(storageCapSelect.value || 1073741824);

  const entriesBytes = allEntries.reduce((acc, item) => acc + estimateDocBytes(item), 0);
  const clientsBytes = allClients.reduce((acc, item) => acc + estimateDocBytes(item), 0);
  const salesBytes = allSalesItems.reduce((acc, item) => acc + estimateDocBytes(item), 0);
  const adminsBytes = allAdmins.reduce((acc, item) => acc + estimateDocBytes(item), 0);

  const usedBytes = entriesBytes + clientsBytes + salesBytes + adminsBytes;
  const totalDocs = allEntries.length + allClients.length + allSalesItems.length + allAdmins.length;
  const pct = capBytes > 0 ? Math.min(100, (usedBytes / capBytes) * 100) : 0;

  storagePctEl.textContent = `${pct.toFixed(2).replace(".", ",")}%`;
  storageDetailEl.textContent = `Usado: ${formatBytes(usedBytes)} de ${formatBytes(capBytes)} (${totalDocs} documentos no banco)`;

  storageBarFill.style.width = `${Math.max(usedBytes > 0 ? 1.5 : 0, pct)}%`;
  storageBarFill.classList.remove("warn", "crit");
  if (pct >= 85) {
    storageBarFill.classList.add("crit");
  } else if (pct >= 60) {
    storageBarFill.classList.add("warn");
  }
  storageProgressbar.setAttribute("aria-valuenow", pct.toFixed(2));

  storageBreakdownEl.innerHTML = `
    <span>Documentos: <b>${totalDocs}</b></span>
    <span>Caixa: <b>${allEntries.length}</b></span>
    <span>Clientes: <b>${allClients.length}</b></span>
    <span>Vendas: <b>${allSalesItems.length}</b></span>
    <span>Usuários: <b>${allAdmins.length}</b></span>
  `;
}

function getFilteredEntriesByMonth() {
  const m = monthFilter.value;
  if (!m) return allEntries;
  return allEntries.filter((item) => String(item.date || "").startsWith(m));
}

function updateKPIs(monthEntries) {
  let vendas = 0;
  let vendasCount = 0;
  let gastos = 0;
  let gastosCount = 0;
  let receber = 0;
  let receberCount = 0;

  monthEntries.forEach((item) => {
    const val = Number(item.amount || 0);
    if (item.type === "venda") {
      vendas += val;
      vendasCount += 1;
    } else if (item.type === "gasto") {
      gastos += val;
      gastosCount += 1;
    } else if (item.type === "receber") {
      receber += val;
      receberCount += 1;
    }
  });

  const margem = vendas - gastos;
  const margemPct = vendas > 0 ? (margem / vendas) * 100 : 0;

  kpiVendas.textContent = formatBRL(vendas);
  kpiVendasCount.textContent = `${vendasCount} ${vendasCount === 1 ? "venda" : "vendas"}`;

  kpiGastos.textContent = formatBRL(gastos);
  kpiGastosCount.textContent = `${gastosCount} ${gastosCount === 1 ? "gasto" : "gastos"}`;

  kpiMargem.textContent = formatBRL(margem);
  kpiMargemPct.textContent = `${margemPct.toFixed(1).replace(".", ",")}% sobre vendas`;

  kpiReceber.textContent = formatBRL(receber);
  kpiReceberCount.textContent = `${receberCount} ${receberCount === 1 ? "pendente" : "pendentes"}`;
}

function renderEntriesList(monthEntries) {
  const term = searchInput.value.trim().toLowerCase();

  const filtered = monthEntries.filter((item) => {
    if (activeFilter !== "todos" && item.type !== activeFilter) return false;
    if (!term) return true;
    const hay = `${item.title || ""} ${item.party || ""} ${item.notes || ""} ${item.date || ""} ${item.authorName || ""}`.toLowerCase();
    return hay.includes(term);
  });

  if (filtered.length === 0) {
    entriesList.innerHTML = `<p class="empty-state">Nenhuma anotação encontrada para este filtro.</p>`;
    return;
  }

  const labels = {
    venda: "Venda",
    gasto: "Gasto",
    receber: "A Receber"
  };

  entriesList.innerHTML = filtered
    .map((item) => {
      const type = item.type || "venda";
      const dateFormatted = item.date ? item.date.split("-").reverse().join("/") : "";
      const authorBadge = item.authorName ? ` · por ${escapeHTML(item.authorName)}` : "";
      const clientProfitBadge =
        item.clientProfitTotal !== undefined && item.clientProfitTotal !== null
          ? `<span class="tag tag-receber">Lucro que o Cliente Terá: ${formatBRL(item.clientProfitTotal)}</span>`
          : "";

      return `
        <article class="entry-item" data-id="${escapeHTML(item.id)}">
          <div class="entry-head">
            <div class="entry-tags">
              <span class="tag tag-${escapeHTML(type)}">${labels[type] || type}</span>
              ${clientProfitBadge}
              <span class="entry-date">${escapeHTML(dateFormatted)}${authorBadge}</span>
            </div>
            <strong class="entry-amount">${formatBRL(item.amount)}</strong>
          </div>
          <h4 class="entry-title">${escapeHTML(item.title)}</h4>
          ${item.party ? `<div class="entry-party">${escapeHTML(item.party)}</div>` : ""}
          ${item.notes ? `<p class="entry-notes">${escapeHTML(item.notes)}</p>` : ""}
          <div class="entry-actions">
            ${
              type === "receber"
                ? `<button class="btn-small confirm-pay" type="button" data-action="pay" data-id="${escapeHTML(item.id)}">Marcar como Recebido ✓</button>`
                : ""
            }
            <button class="btn-small" type="button" data-action="edit" data-id="${escapeHTML(item.id)}">Editar</button>
            <button class="btn-small delete" type="button" data-action="delete" data-id="${escapeHTML(item.id)}">Excluir</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderCaixa() {
  const monthEntries = getFilteredEntriesByMonth();
  updateKPIs(monthEntries);
  renderEntriesList(monthEntries);
}

function resetEntryForm() {
  editingId = null;
  editingSaleId = null;
  formTitle.textContent = "Novo lançamento no Caixa";
  btnSaveEntry.textContent = "Salvar lançamento ↗";
  btnCancelEdit.hidden = true;
  if (entryAmount) entryAmount.value = "";
  entryDate.value = getTodayISO();
  entryTitle.value = "";
  entryClientSelect.value = "";
  entryParty.value = "";
  entryNotes.value = "";
  resetSaleLines([{}]);
  setFormType("venda");
}

btnCancelEdit.addEventListener("click", () => {
  resetEntryForm();
  entryFeedback.textContent = "";
});


let lastGeneratedReceiptUrl = "";
let lastGeneratedReceiptWaUrl = "";



// Gerador de QR Code ISO/IEC 18004 válido em Byte Mode com correção Reed-Solomon (GF(256))
const QR_GF_EXP = new Uint8Array(512);
const QR_GF_LOG = new Uint8Array(256);
(function initQrGf256() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    QR_GF_EXP[i] = x;
    QR_GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    QR_GF_EXP[i] = QR_GF_EXP[i - 255];
  }
})();

function qrGfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return QR_GF_EXP[(QR_GF_LOG[a] + QR_GF_LOG[b]) % 255];
}

function qrRsGeneratorPoly(ecLen) {
  let poly = [1];
  for (let i = 0; i < ecLen; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = QR_GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= qrGfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly.slice(1);
}

function qrRsComputeEc(dataBytes, ecLen) {
  const gen = qrRsGeneratorPoly(ecLen);
  const ecc = new Array(ecLen).fill(0);
  for (let i = 0; i < dataBytes.length; i++) {
    const factor = dataBytes[i] ^ ecc[0];
    ecc.shift();
    ecc.push(0);
    for (let j = 0; j < ecLen; j++) {
      ecc[j] ^= qrGfMul(gen[j], factor);
    }
  }
  return ecc;
}

// Tabelas de capacidade (Byte mode, EC Level L) para versões 1..12: [totalDataCodewords, ecCodewordsPerBlock, numBlocks]
const QR_V_SPECS = {
  1:  [19,  7,  1],
  2:  [34,  10, 1],
  3:  [55,  15, 1],
  4:  [80,  20, 1],
  5:  [108, 26, 1],
  6:  [136, 18, 2],
  7:  [156, 20, 2],
  8:  [194, 24, 2],
  9:  [232, 30, 2],
  10: [274, 18, 4],
  11: [324, 20, 4],
  12: [370, 24, 4]
};

const QR_ALIGN_CENTERS = {
  2:  [6, 18],
  3:  [6, 22],
  4:  [6, 26],
  5:  [6, 30],
  6:  [6, 34],
  7:  [6, 22, 38],
  8:  [6, 24, 42],
  9:  [6, 26, 46],
  10: [6, 28, 50],
  11: [6, 30, 54],
  12: [6, 32, 58]
};

function buildIsoQrMatrix(text) {
  const rawBytes = new TextEncoder().encode(String(text || ""));
  let chosenVer = null;

  for (let v = 1; v <= 12; v++) {
    const [totalDataCw] = QR_V_SPECS[v];
    // Byte mode indicator (4 bits) + char count (8 bits para v1..9, 16 bits para v10+)
    const countBits = v <= 9 ? 8 : 16;
    const headerBits = 4 + countBits;
    const maxPayloadBytes = Math.floor((totalDataCw * 8 - headerBits) / 8);
    if (rawBytes.length <= maxPayloadBytes && rawBytes.length > 0) {
      chosenVer = v;
      break;
    }
  }

  if (!chosenVer) {
    return null;
  }

  const [totalDataCw, ecPerBlock, numBlocks] = QR_V_SPECS[chosenVer];
  const countBits = chosenVer <= 9 ? 8 : 16;
  const bitStream = [];

  function pushBits(val, len) {
    for (let i = len - 1; i >= 0; i--) {
      bitStream.push(((val >> i) & 1) === 1);
    }
  }

  // Modo byte = 0100 (4)
  pushBits(0b0100, 4);
  pushBits(rawBytes.length, countBits);
  for (let i = 0; i < rawBytes.length; i++) {
    pushBits(rawBytes[i], 8);
  }

  // Terminator até 4 bits ou limite
  const totalDataBits = totalDataCw * 8;
  const termLen = Math.min(4, Math.max(0, totalDataBits - bitStream.length));
  pushBits(0, termLen);

  // Alinhar a byte
  while (bitStream.length % 8 !== 0) {
    bitStream.push(false);
  }

  // Converter para bytes de dados
  const dataCodewords = [];
  for (let i = 0; i < bitStream.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) {
      b = (b << 1) | (bitStream[i + j] ? 1 : 0);
    }
    dataCodewords.push(b);
  }

  // Pad codewords 0xEC e 0x11
  const padWords = [0xec, 0x11];
  let padIdx = 0;
  while (dataCodewords.length < totalDataCw) {
    dataCodewords.push(padWords[padIdx % 2]);
    padIdx += 1;
  }

  // Dividir em blocos e calcular EC
  const baseBlockLen = Math.floor(totalDataCw / numBlocks);
  const extraBlocks = totalDataCw % numBlocks;
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;

  for (let b = 0; b < numBlocks; b++) {
    const len = baseBlockLen + (b < extraBlocks ? 1 : 0);
    const block = dataCodewords.slice(offset, offset + len);
    offset += len;
    dataBlocks.push(block);
    ecBlocks.push(qrRsComputeEc(block, ecPerBlock));
  }

  // Interleave de dados e EC
  const finalCodewords = [];
  const maxBlockLen = Math.max(...dataBlocks.map((bl) => bl.length));
  for (let i = 0; i < maxBlockLen; i++) {
    for (let b = 0; b < numBlocks; b++) {
      if (i < dataBlocks[b].length) finalCodewords.push(dataBlocks[b][i]);
    }
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (let b = 0; b < numBlocks; b++) {
      finalCodewords.push(ecBlocks[b][i]);
    }
  }

  const finalBits = [];
  for (const cw of finalCodewords) {
    for (let bit = 7; bit >= 0; bit--) {
      finalBits.push(((cw >> bit) & 1) === 1);
    }
  }

  const size = chosenVer * 4 + 17;
  const matrix = Array.from({ length: size }, () => Array(size).fill(null));
  const isFunction = Array.from({ length: size }, () => Array(size).fill(false));

  function setFunc(r, c, dark) {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      matrix[r][c] = dark;
      isFunction[r][c] = true;
    }
  }

  function placeFinder(r0, c0) {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        const inFinder = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const border = r === 0 || r === 6 || c === 0 || c === 6;
        const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        setFunc(rr, cc, inFinder && (border || center));
      }
    }
  }

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Alignment patterns para versões >= 2
  const centers = QR_ALIGN_CENTERS[chosenVer] || [];
  for (const r of centers) {
    for (const c of centers) {
      if (isFunction[r][c]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          setFunc(r + dr, c + dc, dark);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    if (!isFunction[6][i]) setFunc(6, i, i % 2 === 0);
    if (!isFunction[i][6]) setFunc(i, 6, i % 2 === 0);
  }

  // Dark module
  setFunc(size - 8, 8, true);

  // Reservar áreas de format info (15 bits)
  for (let i = 0; i < 6; i++) {
    isFunction[8][i] = true;
    isFunction[i][8] = true;
  }
  isFunction[8][7] = true;
  isFunction[8][8] = true;
  isFunction[7][8] = true;
  for (let i = 0; i < 8; i++) {
    isFunction[8][size - 1 - i] = true;
  }
  for (let i = 0; i < 7; i++) {
    isFunction[size - 1 - i][8] = true;
  }

  // Preencher bits em zig-zag de 2 colunas para cima e para baixo
  let bitIndex = 0;
  let goingUp = true;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col = 5;
    for (let step = 0; step < size; step++) {
      const row = goingUp ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (!isFunction[row][c]) {
          matrix[row][c] = bitIndex < finalBits.length ? finalBits[bitIndex] : false;
          bitIndex += 1;
        }
      }
    }
    goingUp = !goingUp;
  }

  // Aplicar máscara padrão 0 ((r + c) % 2 === 0)
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!isFunction[r][c] && ((r + c) % 2 === 0)) {
        matrix[r][c] = !matrix[r][c];
      }
    }
  }

  // Format bits para EC Level L (01) e Mask 0 (000) -> data = 01000 (5 bits)
  // Gerador BCH(15,5) = 10100110111, XOR mask = 101010000010010 (0x5412)
  let fmt = 0b01000 << 10;
  const gPoly = 0b10100110111;
  for (let i = 14; i >= 10; i--) {
    if ((fmt >> i) & 1) {
      fmt ^= gPoly << (i - 10);
    }
  }
  const formatBits = ((0b01000 << 10) | fmt) ^ 0b101010000010010;

  // Colocar format bits nos dois locais padrão
  const fmtBit = (idx) => ((formatBits >> (14 - idx)) & 1) === 1;
  // Ao redor do finder superior esquerdo
  const topCoords = [
    [0, 8], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [7, 8], [8, 8],
    [8, 7], [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0]
  ];
  for (let i = 0; i < 15; i++) {
    const [r, c] = topCoords[i];
    matrix[r][c] = fmtBit(i);
  }
  // Ao redor do finder inferior esquerdo e superior direito
  for (let i = 0; i < 7; i++) {
    matrix[size - 1 - i][8] = fmtBit(i);
  }
  for (let i = 7; i < 15; i++) {
    matrix[8][size - 15 + i] = fmtBit(i);
  }

  return matrix;
}

function renderReceiptQrOnCanvas(url) {
  const canvas = document.getElementById("receipt-qr-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const matrix = buildIsoQrMatrix(url);
  if (!matrix) {
    ctx.fillStyle = "#fff5df";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#49200f";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Notinha longa para QR", canvas.width / 2, canvas.height / 2 - 8);
    ctx.fillText("Use 'Enviar link' ou 'Ver notinha'", canvas.width / 2, canvas.height / 2 + 10);
    return;
  }

  const n = matrix.length;
  const quiet = 4;
  const totalModules = n + quiet * 2;
  const scale = Math.max(2, Math.floor(canvas.width / totalModules));
  const drawSize = scale * totalModules;

  canvas.width = drawSize;
  canvas.height = drawSize;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, drawSize, drawSize);

  ctx.fillStyle = "#111111";
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (matrix[r][c]) {
        ctx.fillRect(
          (c + quiet) * scale,
          (r + quiet) * scale,
          scale,
          scale
        );
      }
    }
  }
}

document.getElementById("btn-toggle-receipt-qr")?.addEventListener("click", () => {
  const subpanel = document.getElementById("receipt-qr-subpanel");
  const btn = document.getElementById("btn-toggle-receipt-qr");
  if (!subpanel) return;
  const willShow = subpanel.hidden;
  subpanel.hidden = !willShow;
  if (willShow && lastGeneratedReceiptUrl) {
    renderReceiptQrOnCanvas(lastGeneratedReceiptUrl);
  }
  if (btn) {
    btn.textContent = willShow ? "Ocultar QR Code" : "Emitir QR Code na tela";
  }
});


let pendingReceiptContext = null;

function formatClientWaPhone(rawPhone) {
  const digits = String(rawPhone || "").replace(/\D/g, "");
  if (digits.length < 10) return "";
  return digits.startsWith("55") ? digits : `55${digits}`;
}

function buildReceiptShareData(payload, clientPhoneRaw = "") {
  const compactPayload = {
    c: payload.client || "Cliente",
    d: payload.date || "",
    t: payload.title || "Pedido",
    l: Array.isArray(payload.lines) ? payload.lines.map((x) => ({
      q: x.qty,
      w: x.weight,
      u: x.unitPrice,
      r: x.resellPrice,
      s: x.subtotal
    })) : [],
    sp: payload.summaryPacks || "",
    tot: payload.total || 0,
    p: payload.clientProfitTotal,
    n: payload.notes || ""
  };
  const jsonStr = JSON.stringify(compactPayload);
  const b64 = btoa(unescape(encodeURIComponent(jsonStr)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const baseUrl = new URL("notinha.html", window.location.href);
  baseUrl.searchParams.set("dados", b64);
  const receiptUrl = baseUrl.toString();

  const waPhone = formatClientWaPhone(clientPhoneRaw);
  const dateBr = payload.date ? payload.date.split("-").reverse().join("/") : "";
  const totalBr = formatBRL(payload.total || 0);
  const msg =
    `Olá, ${payload.client || "cliente"}! Segue a notinha do seu pedido de Pele de Porco do Tomé` +
    (dateBr ? ` (${dateBr})` : "") +
    ` — Total: ${totalBr}.\n` +
    `Visualize aqui: ${receiptUrl}`;

  const waUrl = waPhone ? `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}` : "";
  return { receiptUrl, waUrl, hasClientPhone: Boolean(waPhone), msg };
}

function showReceiptShareBox(payload, clientPhoneRaw = "", clientId = "") {
  const box = document.getElementById("receipt-share-box");
  const clientSpan = document.getElementById("receipt-share-client");
  const waBtn = document.getElementById("btn-send-receipt-wa");
  const openBtn = document.getElementById("btn-open-receipt-preview");
  const noPhoneBox = document.getElementById("receipt-no-phone-box");
  const phoneInput = document.getElementById("receipt-missing-phone-input");
  const phoneFeedback = document.getElementById("receipt-phone-feedback");
  if (!box || !waBtn || !openBtn) return;

  pendingReceiptContext = { payload, clientId };

  const { receiptUrl, waUrl, hasClientPhone } = buildReceiptShareData(payload, clientPhoneRaw);
  lastGeneratedReceiptUrl = receiptUrl;
  lastGeneratedReceiptWaUrl = waUrl;

  if (clientSpan) {
    clientSpan.textContent = `${payload.client || "Cliente"} · ${formatBRL(payload.total || 0)}`;
  }

  openBtn.href = receiptUrl;

  if (hasClientPhone) {
    waBtn.hidden = false;
    waBtn.href = waUrl;
    if (noPhoneBox) noPhoneBox.hidden = true;
    if (phoneFeedback) phoneFeedback.textContent = "";
  } else {
    waBtn.hidden = true;
    waBtn.removeAttribute("href");
    if (noPhoneBox) noPhoneBox.hidden = false;
    if (phoneInput) {
      phoneInput.value = "";
      phoneInput.focus();
    }
    if (phoneFeedback) phoneFeedback.textContent = "";
  }

  const subpanel = document.getElementById("receipt-qr-subpanel");
  const qrBtn = document.getElementById("btn-toggle-receipt-qr");
  if (subpanel) subpanel.hidden = true;
  if (qrBtn) qrBtn.textContent = "Emitir QR Code na tela";
  box.hidden = false;
}

document.getElementById("btn-save-phone-and-send-wa")?.addEventListener("click", async () => {
  const phoneInput = document.getElementById("receipt-missing-phone-input");
  const feedbackEl = document.getElementById("receipt-phone-feedback");
  const waBtn = document.getElementById("btn-send-receipt-wa");
  const noPhoneBox = document.getElementById("receipt-no-phone-box");
  const saveBtn = document.getElementById("btn-save-phone-and-send-wa");

  if (!pendingReceiptContext || !phoneInput) return;
  const typedPhone = phoneInput.value.trim();
  const formattedWa = formatClientWaPhone(typedPhone);

  if (!formattedWa) {
    if (feedbackEl) feedbackEl.textContent = "Digite um número de WhatsApp válido com DDD (ex: 61 99999-9999).";
    phoneInput.focus();
    return;
  }

  if (saveBtn) saveBtn.disabled = true;
  if (feedbackEl) feedbackEl.textContent = "Salvando no cadastro do cliente...";

  try {
    const cId = pendingReceiptContext.clientId;
    if (cId && currentUser) {
      await updateDoc(doc(db, "empresa", "tome", "clientes", cId), {
        phone: typedPhone,
        updatedBy: currentProfile ? currentProfile.name : currentUser.email,
        updatedAt: serverTimestamp()
      });
      const cached = allClients.find((c) => c.id === cId);
      if (cached) cached.phone = typedPhone;
    }

    const { waUrl } = buildReceiptShareData(pendingReceiptContext.payload, typedPhone);
    lastGeneratedReceiptWaUrl = waUrl;
    if (waBtn && waUrl) {
      waBtn.href = waUrl;
      waBtn.hidden = false;
    }
    if (noPhoneBox) noPhoneBox.hidden = true;
    if (feedbackEl) feedbackEl.textContent = "Número salvo no cadastro do cliente!";

    if (waUrl) {
      window.open(waUrl, "_blank", "noopener,noreferrer");
    }
  } catch (err) {
    if (feedbackEl) feedbackEl.textContent = "Erro ao salvar telefone: " + (err.code || err.message);
  } finally {
    if (saveBtn) saveBtn.disabled = false;
  }
});

document.getElementById("btn-copy-receipt-link")?.addEventListener("click", async () => {
  if (!lastGeneratedReceiptUrl) return;
  try {
    await navigator.clipboard.writeText(lastGeneratedReceiptUrl);
    const btn = document.getElementById("btn-copy-receipt-link");
    if (btn) {
      const prev = btn.textContent;
      btn.textContent = "Copiado ✓";
      setTimeout(() => { btn.textContent = prev; }, 1800);
    }
  } catch (_) {}
});

entryForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser) return;

  const date = entryDate.value;
  const notes = entryNotes.value.trim();
  const authorName = currentProfile ? currentProfile.name : currentUser.email;

  if (!date) {
    entryFeedback.textContent = "Preencha a data do lançamento.";
    return;
  }

  btnSaveEntry.disabled = true;
  entryFeedback.textContent = "Salvando...";

  try {
    const colRef = collection(db, "empresa", "tome", "lancamentos");
    const salesColRef = collection(db, "empresa", "tome", "vendas_materiais");

    if (selectedType === "venda" || selectedType === "receber") {
      const clientId = entryClientSelect.value;
      const foundClient = allClients.find((c) => c.id === clientId);
      if (!foundClient) {
        entryFeedback.textContent = "Selecione um cliente cadastrado antes de salvar.";
        btnSaveEntry.disabled = false;
        return;
      }

      const m = getCaixaPackMetrics();
      if (m.totalPacks <= 0) {
        entryFeedback.textContent = "Informe a quantidade de pacotes (50g ou 100g).";
        btnSaveEntry.disabled = false;
        return;
      }

      for (const l of m.lines) {
        if (l.qty > 0 && l.unitPrice <= 0) {
          entryFeedback.textContent = `Informe o valor que você está vendendo para o item de ${l.weight}.`;
          btnSaveEntry.disabled = false;
          return;
        }
        if (l.resellRaw !== "" && (!Number.isFinite(l.resellPrice) || l.resellPrice < 0)) {
          entryFeedback.textContent = `Informe um valor válido de revenda do cliente para o item de ${l.weight}.`;
          btnSaveEntry.disabled = false;
          return;
        }
      }

      const title = entryTitle.value.trim() || `Pele de Porco (${m.summaryPacks})`;
      const clientProfitInfo = m.hasClientProfit
        ? ` · Lucro que o cliente terá: ${formatBRL(m.clientProfitTotal)}`
        : "";
      const fullNotes = notes
        ? `${notes} [${m.summaryPacks}${clientProfitInfo}]`
        : `${m.summaryPacks}${clientProfitInfo}`;

      const saleLinesData = m.lines
        .filter((l) => l.qty > 0)
        .map((l) => ({
          qty: l.qty,
          weight: l.weight,
          unitPrice: l.unitPrice,
          resellPrice: l.resellPrice,
          subtotal: l.subtotal,
          clientProfit: l.clientProfit
        }));

      const salePayload = {
        clientId: foundClient.id,
        client: foundClient.name,
        material: title,
        summaryPacks: m.summaryPacks,
        lines: saleLinesData,
        qty: m.totalPacks,
        totalGrams: m.totalGrams,
        qty50: m.q50,
        unitPrice50: m.p50,
        resellPrice50: m.r50,
        qty100: m.q100,
        unitPrice100: m.p100,
        resellPrice100: m.r100,
        clientProfitTotal: m.clientProfitTotal,
        unit: "pacotes",
        date,
        revenue: m.totalRev,
        notes,
        authorName
      };

      if (editingId) {
        await updateDoc(doc(colRef, editingId), {
          type: selectedType,
          amount: m.totalRev,
          date,
          title,
          party: foundClient.name,
          clientId: foundClient.id,
          clientProfitTotal: m.clientProfitTotal,
          notes: fullNotes,
          updatedBy: authorName,
          updatedAt: serverTimestamp()
        });
        if (editingSaleId) {
          await updateDoc(doc(salesColRef, editingSaleId), {
            ...salePayload,
            updatedAt: serverTimestamp()
          });
        } else {
          await addDoc(salesColRef, {
            ...salePayload,
            createdAt: serverTimestamp()
          });
        }
        entryFeedback.textContent = "Venda e lucro do cliente atualizados!";
      } else {
        await addDoc(colRef, {
          type: selectedType,
          amount: m.totalRev,
          date,
          title,
          party: foundClient.name,
          clientId: foundClient.id,
          clientProfitTotal: m.clientProfitTotal,
          notes: fullNotes,
          authorId: currentUser.uid,
          authorName,
          createdAt: serverTimestamp()
        });
        await addDoc(salesColRef, {
          ...salePayload,
          createdAt: serverTimestamp()
        });
        entryFeedback.textContent = m.hasClientProfit
          ? `Salvo! Lucro que o cliente terá: ${formatBRL(m.clientProfitTotal)}`
          : "Salvo no Caixa!";
        showReceiptShareBox({
          client: foundClient.name,
          date,
          title,
          lines: saleLinesData,
          summaryPacks: m.summaryPacks,
          total: m.totalRev,
          clientProfitTotal: m.clientProfitTotal,
          notes
        }, foundClient.phone || "");
      }
      resetEntryForm();
    } else {
      const amount = parseBRLAmount(entryAmount?.value);
      const title = entryTitle.value.trim();
      const party = entryParty.value.trim();

      if (!Number.isFinite(amount) || amount <= 0) {
        entryFeedback.textContent = "Informe um valor válido maior que zero para o gasto.";
        btnSaveEntry.disabled = false;
        return;
      }
      if (!title) {
        entryFeedback.textContent = "Preencha a descrição/resumo do gasto.";
        btnSaveEntry.disabled = false;
        return;
      }

      if (editingId) {
        await updateDoc(doc(colRef, editingId), {
          type: "gasto",
          amount,
          date,
          title,
          party,
          clientId: "",
          notes,
          updatedBy: authorName,
          updatedAt: serverTimestamp()
        });
        entryFeedback.textContent = "Gasto atualizado.";
      } else {
        await addDoc(colRef, {
          type: "gasto",
          amount,
          date,
          title,
          party,
          clientId: "",
          notes,
          authorId: currentUser.uid,
          authorName,
          createdAt: serverTimestamp()
        });
        entryFeedback.textContent = "Gasto salvo no Caixa.";
      }
      resetEntryForm();
    }
  } catch (err) {
    entryFeedback.textContent = "Erro ao salvar. Verifique as regras do Firestore.";
  } finally {
    btnSaveEntry.disabled = false;
  }
});

entriesList.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn || !currentUser) return;

  const action = btn.dataset.action;
  const id = btn.dataset.id;
  const item = allEntries.find((x) => x.id === id);
  if (!item) return;

  const docRef = doc(db, "empresa", "tome", "lancamentos", id);

  if (action === "pay") {
    const who = currentProfile ? currentProfile.name : "Admin";
    await updateDoc(docRef, {
      type: "venda",
      notes: item.notes
        ? `${item.notes} [Recebido em ${getTodayISO().split("-").reverse().join("/")} por ${who}]`
        : `Recebido em ${getTodayISO().split("-").reverse().join("/")} por ${who}`,
      updatedBy: who,
      updatedAt: serverTimestamp()
    });
  } else if (action === "edit") {
    editingId = item.id;
    formTitle.textContent = "Editar lançamento";
    btnSaveEntry.textContent = "Atualizar lançamento ↗";
    btnCancelEdit.hidden = false;
    setFormType(item.type || "venda");
    entryDate.value = item.date || getTodayISO();
    entryTitle.value = item.title || "";
    entryNotes.value = item.notes || "";

    if (item.type === "venda" || item.type === "receber") {
      const matched = allClients.find((c) => c.id === item.clientId || c.name === item.party);
      entryClientSelect.value = matched ? matched.id : "";
      const matchedSale = allSalesItems.find(
        (s) => s.date === item.date && s.client === item.party && Math.abs(Number(s.revenue) - Number(item.amount)) < 0.02
      );
      if (matchedSale) {
        editingSaleId = matchedSale.id;
        if (Array.isArray(matchedSale.lines) && matchedSale.lines.length > 0) {
          resetSaleLines(matchedSale.lines);
        } else {
          const fallbackLines = [];
          if (matchedSale.qty50 > 0) {
            fallbackLines.push({
              qty: matchedSale.qty50,
              weight: "50g",
              unitPrice: matchedSale.unitPrice50,
              resellPrice: matchedSale.resellPrice50
            });
          }
          if (matchedSale.qty100 > 0) {
            fallbackLines.push({
              qty: matchedSale.qty100,
              weight: "100g",
              unitPrice: matchedSale.unitPrice100,
              resellPrice: matchedSale.resellPrice100
            });
          }
          resetSaleLines(fallbackLines.length > 0 ? fallbackLines : [{}]);
        }
      } else {
        resetSaleLines([{}]);
      }
      updateCaixaSalePreview();
    } else {
      if (entryAmount) entryAmount.value = String(item.amount || "").replace(".", ",");
      entryParty.value = item.party || "";
    }

    entryFeedback.textContent = "";
    entryForm.scrollIntoView({ behavior: "smooth", block: "start" });
  } else if (action === "delete") {
    const ok = window.confirm(`Excluir "${item.title}"?`);
    if (ok) {
      if (editingId === id) resetEntryForm();
      await deleteDoc(docRef);
    }
  }
});

if (btnExportCsv) {
  btnExportCsv.addEventListener("click", () => {
    const rows = getFilteredEntriesByMonth();
    const header = ["Tipo", "Data", "Valor", "Titulo", "Cliente_Comercio", "Lucro_Cliente", "Lancado_Por", "Anotacoes"];
    const lines = [
      header.join(";"),
      ...rows.map((r) =>
        [
          r.type || "",
          r.date || "",
          String(Number(r.amount || 0).toFixed(2)).replace(".", ","),
          `"${String(r.title || "").replace(/"/g, '""')}"`,
          `"${String(r.party || "").replace(/"/g, '""')}"`,
          r.clientProfitTotal !== null && r.clientProfitTotal !== undefined ? String(Number(r.clientProfitTotal).toFixed(2)).replace(".", ",") : "",
          `"${String(r.authorName || "").replace(/"/g, '""')}"`,
          `"${String(r.notes || "").replace(/"/g, '""').replace(/\r?\n/g, " ")}"`
        ].join(";")
      )
    ];
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tome-financeiro-${monthFilter.value || "completo"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  });
}

createUserForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser || !canCreateUsers(currentProfile)) return;

  const name = newUserNameInput.value.trim();
  const email = newUserEmailInput.value.trim().toLowerCase();
  const password = newUserPasswordInput.value;
  const role = newUserRoleSelect.value;

  if (!name || !email || password.length < 6) {
    createUserFeedback.textContent = "Preencha nome, e-mail válido e senha de no mínimo 6 caracteres.";
    return;
  }

  btnCreateUser.disabled = true;
  createUserFeedback.textContent = "Criando usuário...";

  try {
    const cred = await createUserWithEmailAndPassword(secondaryAuth, email, password);
    await updateProfile(cred.user, { displayName: name });
    await signOut(secondaryAuth);

    await setDoc(doc(db, "empresa", "tome", "admins", cred.user.uid), {
      name,
      email,
      role,
      createdBy: currentProfile ? currentProfile.name : currentUser.email,
      createdAt: serverTimestamp()
    });

    createUserFeedback.textContent = `Usuário "${name}" (${email}) criado com sucesso! Para acessar, selecione "Outro usuário cadastrado (e-mail)" na tela de login.`;
    newUserNameInput.value = "";
    newUserEmailInput.value = "";
    newUserPasswordInput.value = "";
    newUserRoleSelect.value = "admin_full";
  } catch (err) {
    if (err.code === "auth/email-already-in-use") {
      createUserFeedback.textContent = "Este e-mail já está cadastrado no Firebase Authentication.";
    } else if (err.code === "auth/invalid-email") {
      createUserFeedback.textContent = "Informe um endereço de e-mail válido.";
    } else {
      createUserFeedback.textContent = "Erro ao criar usuário: " + (err.code || err.message);
    }
  } finally {
    btnCreateUser.disabled = false;
  }
});

function renderUsersList() {
  const merged = new Map();

  Object.values(ADMIN_PROFILES).forEach((p) => {
    merged.set(p.email.toLowerCase(), {
      name: p.name,
      email: p.email,
      role: p.role,
      source: "Padrão"
    });
  });

  allAdmins.forEach((a) => {
    const key = String(a.email || "").toLowerCase();
    if (!key) return;
    merged.set(key, {
      name: a.name || key,
      email: a.email,
      role: a.role || "admin_full",
      source: "Cadastrado"
    });
  });

  const list = [...merged.values()];
  if (list.length === 0) {
    usersListEl.innerHTML = `<p class="empty-state">Nenhum usuário cadastrado.</p>`;
    return;
  }

  usersListEl.innerHTML = list
    .map((u) => {
      const roleText = u.role === "operador" ? "Operador" : "Administrador Full";
      return `
        <div class="user-card">
          <div>
            <strong>${escapeHTML(u.name)}</strong>
            <span>${escapeHTML(u.email)} · ${escapeHTML(roleText)}</span>
          </div>
          <span class="tag tag-venda">${escapeHTML(u.source)}</span>
        </div>
      `;
    })
    .join("");
}

const btnToggleFloatingKpis = document.getElementById("btn-toggle-floating-kpis");
const floatingKpiBody = document.getElementById("floating-kpi-body");
if (btnToggleFloatingKpis && floatingKpiBody) {
  btnToggleFloatingKpis.addEventListener("click", () => {
    const collapsed = floatingKpiBody.classList.toggle("is-collapsed");
    btnToggleFloatingKpis.textContent = collapsed ? "Resumo ▸" : "Resumo ▾";
  });
}

const btnToggleFloatingStorage = document.getElementById("btn-toggle-floating-storage");
const floatingStorageBody = document.getElementById("floating-storage-body");
if (btnToggleFloatingStorage && floatingStorageBody) {
  btnToggleFloatingStorage.addEventListener("click", () => {
    const collapsed = floatingStorageBody.classList.toggle("is-collapsed");
    btnToggleFloatingStorage.textContent = collapsed ? "Banco ▸" : "Banco ▾";
  });
}

resetSaleLines([{}]);
setFormType("venda");
populateClientSelects();
updateCaixaSalePreview();
renderUsersList();
