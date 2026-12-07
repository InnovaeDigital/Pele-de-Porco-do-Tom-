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
saleDateInput.value = getTodayISO();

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
  const isOperator = profile?.role === "operador";
  if (tabUsuarios) {
    tabUsuarios.hidden = isOperator;
  }
  if (isOperator) {
    const activeTab = document.querySelector(".section-tab.active");
    if (activeTab && activeTab.dataset.section === "usuarios") {
      activateSection("caixa", false);
    }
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

function setFormType(type) {
  selectedType = type;
  document.querySelectorAll(".type-tabs button").forEach((btn) => {
    const active = btn.dataset.type === type;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  const isClientSale = type === "venda" || type === "receber";
  entryClientSelectWrap.hidden = !isClientSale;
  entryClientSelect.required = isClientSale;
  entrySupplierWrap.hidden = isClientSale;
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
reportSearchInput.addEventListener("input", renderRelatorioMensal);
monthFilter.addEventListener("change", () => {
  renderCaixa();
  renderRelatorioMensal();
});
btnClearMonth.addEventListener("click", () => {
  monthFilter.value = "";
  renderCaixa();
  renderRelatorioMensal();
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
  let presetProfile = null;

  if (selectedKey === "custom") {
    emailToAuth = loginEmailInput.value.trim().toLowerCase();
    if (!emailToAuth) {
      loginError.textContent = "Informe o e-mail do usuário cadastrado.";
      return;
    }
    passwordToAuth = rawPass;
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
  }

  btnLogin.disabled = true;
  btnLogin.textContent = "Entrando...";
  isLoggingIn = true;

  try {
    const credResult = await signInWithEmailAndPassword(auth, emailToAuth, passwordToAuth);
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
      renderRelatorioMensal();
      updateStorageMonitor();
    },
    (err) => {
      console.error("Erro Firestore vendas_materiais:", err);
      salesItemsList.innerHTML = `<p class="empty-state">Aguardando permissão ou registros em vendas_materiais (${escapeHTML(err.code || "ok")}).</p>`;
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
  const prevSaleVal = selectedClientId || saleClientSelect.value;

  entryClientSelect.innerHTML = buildOptions(prevEntryVal);
  saleClientSelect.innerHTML = buildOptions(prevSaleVal);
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
    entryAmount.focus();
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
    <span>Materiais: <b>${allSalesItems.length}</b></span>
    <span>Usuários: <b>${allAdmins.length}</b></span>
  `;
}

function getFilteredEntriesByMonth() {
  const m = monthFilter.value;
  if (!m) return allEntries;
  return allEntries.filter((item) => String(item.date || "").startsWith(m));
}

function getFilteredSalesByMonth() {
  const m = monthFilter.value;
  if (!m) return allSalesItems;
  return allSalesItems.filter((item) => String(item.date || "").startsWith(m));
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
      return `
        <article class="entry-item" data-id="${escapeHTML(item.id)}">
          <div class="entry-head">
            <div class="entry-tags">
              <span class="tag tag-${escapeHTML(type)}">${labels[type] || type}</span>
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
  renderRelatorioMensal();
}

function resetEntryForm() {
  editingId = null;
  formTitle.textContent = "Novo lançamento";
  btnSaveEntry.textContent = "Salvar lançamento ↗";
  btnCancelEdit.hidden = true;
  entryAmount.value = "";
  entryDate.value = getTodayISO();
  entryTitle.value = "";
  entryClientSelect.value = "";
  entryParty.value = "";
  entryNotes.value = "";
  setFormType("venda");
}

btnCancelEdit.addEventListener("click", () => {
  resetEntryForm();
  entryFeedback.textContent = "";
});

entryForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser) return;

  const amount = parseBRLAmount(entryAmount.value);
  const date = entryDate.value;
  const title = entryTitle.value.trim();
  const notes = entryNotes.value.trim();

  let party = "";
  let clientId = "";

  if (selectedType === "venda" || selectedType === "receber") {
    clientId = entryClientSelect.value;
    const foundClient = allClients.find((c) => c.id === clientId);
    if (!foundClient) {
      entryFeedback.textContent = "Selecione um cliente cadastrado antes de salvar a venda.";
      return;
    }
    party = foundClient.name;
  } else {
    party = entryParty.value.trim();
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    entryFeedback.textContent = "Informe um valor válido maior que zero.";
    return;
  }
  if (!date || !title) {
    entryFeedback.textContent = "Preencha a data e o título.";
    return;
  }

  btnSaveEntry.disabled = true;
  entryFeedback.textContent = "Salvando...";

  try {
    const colRef = collection(db, "empresa", "tome", "lancamentos");
    if (editingId) {
      await updateDoc(doc(colRef, editingId), {
        type: selectedType,
        amount,
        date,
        title,
        party,
        clientId,
        notes,
        updatedBy: currentProfile ? currentProfile.name : currentUser.email,
        updatedAt: serverTimestamp()
      });
      entryFeedback.textContent = "Lançamento atualizado.";
    } else {
      await addDoc(colRef, {
        type: selectedType,
        amount,
        date,
        title,
        party,
        clientId,
        notes,
        authorId: currentUser.uid,
        authorName: currentProfile ? currentProfile.name : currentUser.email,
        createdAt: serverTimestamp()
      });
      entryFeedback.textContent = "Lançamento salvo no banco.";
    }
    resetEntryForm();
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
    entryAmount.value = String(item.amount || "").replace(".", ",");
    entryDate.value = item.date || getTodayISO();
    entryTitle.value = item.title || "";
    if (item.type === "venda" || item.type === "receber") {
      const matched = allClients.find((c) => c.id === item.clientId || c.name === item.party);
      entryClientSelect.value = matched ? matched.id : "";
    } else {
      entryParty.value = item.party || "";
    }
    entryNotes.value = item.notes || "";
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

function updateSalePreview() {
  const q50 = Math.max(0, parseBRLAmount(document.querySelector("#sale-qty-50")?.value) || 0);
  const p50 = Math.max(0, parseBRLAmount(document.querySelector("#sale-price-50")?.value) || 0);
  const c50 = Math.max(0, parseBRLAmount(document.querySelector("#sale-cost-50")?.value) || 0);
  const r50Raw = (document.querySelector("#sale-resell-50")?.value || "").trim();
  const r50 = r50Raw !== "" ? parseBRLAmount(r50Raw) : NaN;

  const q100 = Math.max(0, parseBRLAmount(document.querySelector("#sale-qty-100")?.value) || 0);
  const p100 = Math.max(0, parseBRLAmount(document.querySelector("#sale-price-100")?.value) || 0);
  const c100 = Math.max(0, parseBRLAmount(document.querySelector("#sale-cost-100")?.value) || 0);
  const r100Raw = (document.querySelector("#sale-resell-100")?.value || "").trim();
  const r100 = r100Raw !== "" ? parseBRLAmount(r100Raw) : NaN;

  const sub50 = q50 * p50;
  const cost50 = q50 * c50;
  const profit50 = sub50 - cost50;

  const sub100 = q100 * p100;
  const cost100 = q100 * c100;
  const profit100 = sub100 - cost100;

  const totalRev = sub50 + sub100;
  const totalCost = cost50 + cost100;
  const totalProfit = profit50 + profit100;

  let clientProfit50 = null;
  let clientProfit100 = null;
  if (q50 > 0 && Number.isFinite(r50)) {
    clientProfit50 = q50 * (r50 - p50);
  }
  if (q100 > 0 && Number.isFinite(r100)) {
    clientProfit100 = q100 * (r100 - p100);
  }

  const hasAnyClientResell = clientProfit50 !== null || clientProfit100 !== null;
  const totalClientProfit = (clientProfit50 || 0) + (clientProfit100 || 0);

  const sub50Box = document.querySelector("#sub-50-box");
  if (sub50Box) {
    const c50Text = clientProfit50 !== null
      ? `Lucro cliente 50g: <b class="${clientProfit50 >= 0 ? "profit-pos" : "profit-neg"}">${formatBRL(clientProfit50)}</b>`
      : `Lucro cliente 50g: <span>—</span>`;
    sub50Box.innerHTML = `<span>Subtotal 50g: <b>${formatBRL(sub50)}</b></span><small>${c50Text}</small>`;
  }

  const sub100Box = document.querySelector("#sub-100-box");
  if (sub100Box) {
    const c100Text = clientProfit100 !== null
      ? `Lucro cliente 100g: <b class="${clientProfit100 >= 0 ? "profit-pos" : "profit-neg"}">${formatBRL(clientProfit100)}</b>`
      : `Lucro cliente 100g: <span>—</span>`;
    sub100Box.innerHTML = `<span>Subtotal 100g: <b>${formatBRL(sub100)}</b></span><small>${c100Text}</small>`;
  }

  salePreviewEl.innerHTML = `
    <span>Total da Venda: <b>${formatBRL(totalRev)}</b></span>
    <span>Seu Lucro: <b class="${totalProfit >= 0 ? "profit-pos" : "profit-neg"}">${formatBRL(totalProfit)}</b> (Custo: ${formatBRL(totalCost)})</span>
    <span>Lucro do Cliente: ${
      hasAnyClientResell
        ? `<b class="${totalClientProfit >= 0 ? "profit-pos" : "profit-neg"}">${formatBRL(totalClientProfit)}</b>`
        : `<b>—</b>`
    }</span>
  `;
}

[
  "#sale-qty-50", "#sale-price-50", "#sale-cost-50", "#sale-resell-50",
  "#sale-qty-100", "#sale-price-100", "#sale-cost-100", "#sale-resell-100"
].forEach((sel) => {
  const el = document.querySelector(sel);
  if (el) el.addEventListener("input", updateSalePreview);
});

function resetSaleForm() {
  editingSaleId = null;
  saleItemFormTitle.textContent = "Registrar venda de pacotes";
  btnSaveSaleItem.textContent = "Salvar venda de pacotes ↗";
  btnCancelSaleEdit.hidden = true;
  saleClientSelect.value = "";
  saleMaterialInput.value = "";
  saleDateInput.value = getTodayISO();
  ["#sale-qty-50", "#sale-price-50", "#sale-cost-50", "#sale-resell-50",
   "#sale-qty-100", "#sale-price-100", "#sale-cost-100", "#sale-resell-100"].forEach((sel) => {
    const el = document.querySelector(sel);
    if (el) el.value = "";
  });
  saleNotesInput.value = "";
  if (saleSyncCaixaCheckbox) {
    saleSyncCaixaCheckbox.checked = true;
    saleSyncCaixaCheckbox.disabled = false;
  }
  updateSalePreview();
}

btnCancelSaleEdit.addEventListener("click", () => {
  resetSaleForm();
  saleItemFeedback.textContent = "";
});

saleItemForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser) return;

  const clientId = saleClientSelect.value;
  const foundClient = allClients.find((c) => c.id === clientId);
  const material = saleMaterialInput.value.trim() || "Pele de Porco do Tomé";
  const date = saleDateInput.value;
  const notes = saleNotesInput.value.trim();
  const syncCaixa = Boolean(saleSyncCaixaCheckbox?.checked);

  if (!foundClient) {
    saleItemFeedback.textContent = "Selecione um cliente cadastrado.";
    return;
  }
  if (!date) {
    saleItemFeedback.textContent = "Preencha a data da venda.";
    return;
  }

  const q50 = Math.max(0, parseBRLAmount(document.querySelector("#sale-qty-50")?.value) || 0);
  const p50 = Math.max(0, parseBRLAmount(document.querySelector("#sale-price-50")?.value) || 0);
  const c50 = Math.max(0, parseBRLAmount(document.querySelector("#sale-cost-50")?.value) || 0);
  const r50Raw = (document.querySelector("#sale-resell-50")?.value || "").trim();
  const r50 = r50Raw !== "" ? parseBRLAmount(r50Raw) : null;

  const q100 = Math.max(0, parseBRLAmount(document.querySelector("#sale-qty-100")?.value) || 0);
  const p100 = Math.max(0, parseBRLAmount(document.querySelector("#sale-price-100")?.value) || 0);
  const c100 = Math.max(0, parseBRLAmount(document.querySelector("#sale-cost-100")?.value) || 0);
  const r100Raw = (document.querySelector("#sale-resell-100")?.value || "").trim();
  const r100 = r100Raw !== "" ? parseBRLAmount(r100Raw) : null;

  if (q50 <= 0 && q100 <= 0) {
    saleItemFeedback.textContent = "Informe a quantidade de pacotes de 50g e/ou 100g.";
    return;
  }
  if ((q50 > 0 && p50 <= 0) || (q100 > 0 && p100 <= 0)) {
    saleItemFeedback.textContent = "Informe o seu valor unitário para cada tamanho de pacote vendido.";
    return;
  }
  if ((r50Raw !== "" && (!Number.isFinite(r50) || r50 < 0)) || (r100Raw !== "" && (!Number.isFinite(r100) || r100 < 0))) {
    saleItemFeedback.textContent = "Informe um valor de revenda válido para o cliente.";
    return;
  }

  const rev50 = q50 * p50;
  const cost50 = q50 * c50;
  const profit50 = rev50 - cost50;
  const clientProfit50 = q50 > 0 && r50 !== null ? q50 * (r50 - p50) : null;

  const rev100 = q100 * p100;
  const cost100 = q100 * c100;
  const profit100 = rev100 - cost100;
  const clientProfit100 = q100 > 0 && r100 !== null ? q100 * (r100 - p100) : null;

  const totalPacks = q50 + q100;
  const totalGrams = q50 * 50 + q100 * 100;
  const revenue = rev50 + rev100;
  const costTotal = cost50 + cost100;
  const profit = profit50 + profit100;

  const hasClientProfit = clientProfit50 !== null || clientProfit100 !== null;
  const clientProfitTotal = hasClientProfit ? (clientProfit50 || 0) + (clientProfit100 || 0) : null;

  const partsDesc = [];
  if (q50 > 0) partsDesc.push(`${formatNumberBR(q50, 0)}x 50g`);
  if (q100 > 0) partsDesc.push(`${formatNumberBR(q100, 0)}x 100g`);
  const summaryPacks = partsDesc.join(" + ");

  btnSaveSaleItem.disabled = true;
  saleItemFeedback.textContent = "Salvando venda...";

  try {
    const colRef = collection(db, "empresa", "tome", "vendas_materiais");
    const authorName = currentProfile ? currentProfile.name : currentUser.email;
    const payload = {
      clientId: foundClient.id,
      client: foundClient.name,
      material,
      summaryPacks,
      qty: totalPacks,
      totalGrams,
      qty50: q50,
      unitPrice50: p50,
      unitCost50: c50,
      resellPrice50: r50,
      clientProfit50,
      qty100: q100,
      unitPrice100: p100,
      unitCost100: c100,
      resellPrice100: r100,
      clientProfit100,
      clientProfitTotal,
      unit: "pacotes",
      date,
      revenue,
      costTotal,
      profit,
      notes,
      authorName
    };

    if (editingSaleId) {
      await updateDoc(doc(colRef, editingSaleId), {
        ...payload,
        updatedAt: serverTimestamp()
      });
      saleItemFeedback.textContent = "Venda atualizada com sucesso.";
    } else {
      await addDoc(colRef, {
        ...payload,
        createdAt: serverTimestamp()
      });

      if (syncCaixa && revenue > 0) {
        const cliNote = clientProfitTotal !== null ? ` · Lucro cliente: ${formatBRL(clientProfitTotal)}` : "";
        await addDoc(collection(db, "empresa", "tome", "lancamentos"), {
          type: "venda",
          amount: revenue,
          date,
          title: `${material} (${summaryPacks})`,
          party: foundClient.name,
          clientId: foundClient.id,
          notes: notes
            ? `${notes} [Seu lucro: ${formatBRL(profit)}${cliNote}]`
            : `Venda de pacotes (${summaryPacks}) · Seu lucro: ${formatBRL(profit)}${cliNote}`,
          authorId: currentUser.uid,
          authorName,
          createdAt: serverTimestamp()
        });
        saleItemFeedback.textContent = "Venda registrada e lançada automaticamente no Caixa!";
      } else {
        saleItemFeedback.textContent = "Venda registrada com sucesso.";
      }
    }
    resetSaleForm();
  } catch (err) {
    saleItemFeedback.textContent = "Erro ao salvar venda: " + (err.code || err.message);
  } finally {
    btnSaveSaleItem.disabled = false;
  }
});

function renderRelatorioMensal() {
  const monthSales = getFilteredSalesByMonth();
  const monthEntries = getFilteredEntriesByMonth();
  const term = reportSearchInput.value.trim().toLowerCase();

  const filtered = monthSales.filter((item) => {
    if (!term) return true;
    const hay = `${item.client || ""} ${item.material || ""} ${item.summaryPacks || ""} ${item.notes || ""} ${item.date || ""}`.toLowerCase();
    return hay.includes(term);
  });

  let totalPacks = 0;
  let totalGrams = 0;
  let totalRev = 0;
  let totalCost = 0;
  let totalProfit = 0;
  let totalClientProfit = 0;
  let hasAnyClientProfit = false;

  const clientMap = new Map();

  filtered.forEach((item) => {
    const q50 = Number(item.qty50 ?? (item.unit === "50g" ? item.qty : 0) ?? 0);
    const q100 = Number(item.qty100 ?? (item.unit === "100g" ? item.qty : 0) ?? 0);
    const packs = Number(item.qty ?? (q50 + q100));
    const grams = Number(item.totalGrams ?? (q50 * 50 + q100 * 100));
    const rev = Number(item.revenue ?? 0);
    const cost = Number(item.costTotal ?? 0);
    const profit = Number(item.profit ?? rev - cost);

    const cProf = item.clientProfitTotal !== undefined && item.clientProfitTotal !== null
      ? Number(item.clientProfitTotal)
      : null;

    totalPacks += packs;
    totalGrams += grams;
    totalRev += rev;
    totalCost += cost;
    totalProfit += profit;

    if (cProf !== null && Number.isFinite(cProf)) {
      totalClientProfit += cProf;
      hasAnyClientProfit = true;
    }

    const key = String(item.client || "Cliente não informado").trim();
    const cur = clientMap.get(key) || {
      client: key,
      packs: 0,
      grams: 0,
      revenue: 0,
      cost: 0,
      profit: 0,
      clientProfit: 0,
      hasClientProfit: false,
      orders: 0
    };
    cur.packs += packs;
    cur.grams += grams;
    cur.revenue += rev;
    cur.cost += cost;
    cur.profit += profit;
    if (cProf !== null && Number.isFinite(cProf)) {
      cur.clientProfit += cProf;
      cur.hasClientProfit = true;
    }
    cur.orders += 1;
    clientMap.set(key, cur);
  });

  // Considera também gastos registrados no Caixa do período para o panorama geral ao longo das vendas e gastos
  const caixaGastos = monthEntries
    .filter((e) => e.type === "gasto")
    .reduce((acc, e) => acc + Number(e.amount || 0), 0);

  repTotalQty.textContent = `${formatNumberBR(totalPacks, 0)} pct (${formatNumberBR(totalGrams / 1000, 2)} kg)`;
  repTotalRev.textContent = formatBRL(totalRev);
  repTotalCost.textContent = formatBRL(totalCost + caixaGastos);
  const netAfterExpenses = totalProfit - caixaGastos;
  repTotalProfit.textContent = formatBRL(netAfterExpenses);
  repTotalProfit.className = netAfterExpenses >= 0 ? "profit-pos" : "profit-neg";

  const clientsSorted = [...clientMap.values()].sort((a, b) => b.profit - a.profit);
  if (clientsSorted.length === 0) {
    clientProfitTbody.innerHTML = `<tr><td colspan="6" class="empty-state">Nenhuma venda de pacotes registrada neste período.</td></tr>`;
  } else {
    clientProfitTbody.innerHTML = clientsSorted
      .map((c) => {
        const profitClass = c.profit >= 0 ? "profit-pos" : "profit-neg";
        const cliProfHtml = c.hasClientProfit
          ? `<span class="${c.clientProfit >= 0 ? "profit-pos" : "profit-neg"}"><b>${formatBRL(c.clientProfit)}</b></span>`
          : `<span>—</span>`;
        return `
          <tr>
            <td><b>${escapeHTML(c.client)}</b> <small>(${c.orders})</small></td>
            <td>${formatNumberBR(c.packs, 0)} pct <small>(${formatNumberBR(c.grams / 1000, 2)}kg)</small></td>
            <td>${formatBRL(c.revenue)}</td>
            <td>${formatBRL(c.cost)}</td>
            <td class="${profitClass}"><b>${formatBRL(c.profit)}</b></td>
            <td>${cliProfHtml}</td>
          </tr>
        `;
      })
      .join("");
  }

  if (filtered.length === 0) {
    salesItemsList.innerHTML = `<p class="empty-state">Nenhuma venda de pacotes encontrada para o filtro atual.</p>`;
    return;
  }

  salesItemsList.innerHTML = filtered
    .map((item) => {
      const q50 = Number(item.qty50 ?? 0);
      const q100 = Number(item.qty100 ?? 0);
      const rev = Number(item.revenue ?? 0);
      const cost = Number(item.costTotal ?? 0);
      const profit = Number(item.profit ?? rev - cost);
      const cProf = item.clientProfitTotal !== undefined && item.clientProfitTotal !== null
        ? Number(item.clientProfitTotal)
        : null;

      const dateFmt = item.date ? item.date.split("-").reverse().join("/") : "";
      const profitClass = profit >= 0 ? "profit-pos" : "profit-neg";
      const summary = item.summaryPacks || `${formatNumberBR(item.qty || 0, 0)} pct`;

      const details50 = q50 > 0
        ? `50g: ${formatNumberBR(q50, 0)} pct × ${formatBRL(item.unitPrice50)}` +
          (item.resellPrice50 !== null && item.resellPrice50 !== undefined
            ? ` (Revenda cliente: ${formatBRL(item.resellPrice50)} → Lucro cliente: ${formatBRL(q50 * (Number(item.resellPrice50) - Number(item.unitPrice50)))})`
            : "")
        : "";

      const details100 = q100 > 0
        ? `100g: ${formatNumberBR(q100, 0)} pct × ${formatBRL(item.unitPrice100)}` +
          (item.resellPrice100 !== null && item.resellPrice100 !== undefined
            ? ` (Revenda cliente: ${formatBRL(item.resellPrice100)} → Lucro cliente: ${formatBRL(q100 * (Number(item.resellPrice100) - Number(item.unitPrice100)))})`
            : "")
        : "";

      return `
        <article class="entry-item" data-id="${escapeHTML(item.id)}">
          <div class="entry-head">
            <div class="entry-tags">
              <span class="tag tag-${profit >= 0 ? "profit-pos" : "profit-neg"}">Seu Lucro: ${formatBRL(profit)}</span>
              ${
                cProf !== null && Number.isFinite(cProf)
                  ? `<span class="tag tag-receber">Lucro Cliente: ${formatBRL(cProf)}</span>`
                  : ""
              }
              <span class="entry-date">${escapeHTML(dateFmt)}</span>
            </div>
            <strong class="entry-amount">${formatBRL(rev)}</strong>
          </div>
          <h4 class="entry-title">${escapeHTML(item.material || "Pele de Porco")} — ${escapeHTML(summary)}</h4>
          <div class="entry-party">Cliente: ${escapeHTML(item.client)}</div>
          <div class="entry-metrics-line">
            ${details50 ? `<span>${escapeHTML(details50)}</span>` : ""}
            ${details100 ? `<span>${escapeHTML(details100)}</span>` : ""}
            <span>Seu Custo: ${formatBRL(cost)}</span>
            <span class="${profitClass}">Seu Lucro Líquido: ${formatBRL(profit)}</span>
          </div>
          ${item.notes ? `<p class="entry-notes">${escapeHTML(item.notes)}</p>` : ""}
          <div class="entry-actions">
            <button class="btn-small" type="button" data-sale-action="edit" data-id="${escapeHTML(item.id)}">Editar</button>
            <button class="btn-small delete" type="button" data-sale-action="delete" data-id="${escapeHTML(item.id)}">Excluir</button>
          </div>
        </article>
      `;
    })
    .join("");
}

salesItemsList.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-sale-action]");
  if (!btn || !currentUser) return;

  const action = btn.dataset.saleAction;
  const id = btn.dataset.id;
  const item = allSalesItems.find((x) => x.id === id);
  if (!item) return;

  const docRef = doc(db, "empresa", "tome", "vendas_materiais", id);

  if (action === "edit") {
    editingSaleId = item.id;
    saleItemFormTitle.textContent = "Editar venda de pacotes";
    btnSaveSaleItem.textContent = "Atualizar venda ↗";
    btnCancelSaleEdit.hidden = false;
    const matched = allClients.find((c) => c.id === item.clientId || c.name === item.client);
    saleClientSelect.value = matched ? matched.id : "";
    saleMaterialInput.value = item.material || "";
    saleDateInput.value = item.date || getTodayISO();

    document.querySelector("#sale-qty-50").value = item.qty50 ? String(item.qty50).replace(".", ",") : "";
    document.querySelector("#sale-price-50").value = item.unitPrice50 ? String(item.unitPrice50).replace(".", ",") : "";
    document.querySelector("#sale-cost-50").value = item.unitCost50 ? String(item.unitCost50).replace(".", ",") : "";
    document.querySelector("#sale-resell-50").value =
      item.resellPrice50 !== null && item.resellPrice50 !== undefined ? String(item.resellPrice50).replace(".", ",") : "";

    document.querySelector("#sale-qty-100").value = item.qty100 ? String(item.qty100).replace(".", ",") : "";
    document.querySelector("#sale-price-100").value = item.unitPrice100 ? String(item.unitPrice100).replace(".", ",") : "";
    document.querySelector("#sale-cost-100").value = item.unitCost100 ? String(item.unitCost100).replace(".", ",") : "";
    document.querySelector("#sale-resell-100").value =
      item.resellPrice100 !== null && item.resellPrice100 !== undefined ? String(item.resellPrice100).replace(".", ",") : "";

    saleNotesInput.value = item.notes || "";
    if (saleSyncCaixaCheckbox) {
      saleSyncCaixaCheckbox.checked = false;
      saleSyncCaixaCheckbox.disabled = true;
    }
    saleItemFeedback.textContent = "";
    updateSalePreview();
    saleItemForm.scrollIntoView({ behavior: "smooth", block: "start" });
  } else if (action === "delete") {
    if (window.confirm(`Excluir venda de "${item.summaryPacks || item.material}" para "${item.client}"?`)) {
      if (editingSaleId === id) resetSaleForm();
      await deleteDoc(docRef);
    }
  }
});

btnExportReportCsv.addEventListener("click", () => {
  const rows = getFilteredSalesByMonth();
  const header = [
    "Data",
    "Cliente",
    "Descricao",
    "Pacotes_50g",
    "Valor_Un_50g",
    "Revenda_Cliente_50g",
    "Pacotes_100g",
    "Valor_Un_100g",
    "Revenda_Cliente_100g",
    "Total_Venda",
    "Custo_Total",
    "Seu_Lucro",
    "Lucro_Cliente",
    "Observacoes"
  ];
  const lines = [
    header.join(";"),
    ...rows.map((r) => {
      const rev = Number(r.revenue ?? 0);
      const cost = Number(r.costTotal ?? 0);
      const profit = Number(r.profit ?? rev - cost);
      const cliProf = r.clientProfitTotal !== null && r.clientProfitTotal !== undefined
        ? String(Number(r.clientProfitTotal).toFixed(2)).replace(".", ",")
        : "";
      return [
        r.date || "",
        `"${String(r.client || "").replace(/"/g, '""')}"`,
        `"${String(r.material || "").replace(/"/g, '""')}"`,
        String(Number(r.qty50 || 0)).replace(".", ","),
        String(Number(r.unitPrice50 || 0).toFixed(2)).replace(".", ","),
        r.resellPrice50 !== null && r.resellPrice50 !== undefined ? String(Number(r.resellPrice50).toFixed(2)).replace(".", ",") : "",
        String(Number(r.qty100 || 0)).replace(".", ","),
        String(Number(r.unitPrice100 || 0).toFixed(2)).replace(".", ","),
        r.resellPrice100 !== null && r.resellPrice100 !== undefined ? String(Number(r.resellPrice100).toFixed(2)).replace(".", ",") : "",
        String(rev.toFixed(2)).replace(".", ","),
        String(cost.toFixed(2)).replace(".", ","),
        String(profit.toFixed(2)).replace(".", ","),
        cliProf,
        `"${String(r.notes || "").replace(/"/g, '""').replace(/\r?\n/g, " ")}"`
      ].join(";");
    })
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `relatorio-pacotes-lucro-${monthFilter.value || "completo"}.csv`;
  a.click();
  URL.revokeObjectURL(url);
});

btnPrintReport.addEventListener("click", () => {
  window.print();
});

btnExportCsv.addEventListener("click", () => {
  const rows = getFilteredEntriesByMonth();
  const header = ["Tipo", "Data", "Valor", "Titulo", "Cliente_Comercio", "Lancado_Por", "Anotacoes"];
  const lines = [
    header.join(";"),
    ...rows.map((r) =>
      [
        r.type || "",
        r.date || "",
        String(Number(r.amount || 0).toFixed(2)).replace(".", ","),
        `"${String(r.title || "").replace(/"/g, '""')}"`,
        `"${String(r.party || "").replace(/"/g, '""')}"`,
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

createUserForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser || currentProfile?.role === "operador") return;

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

setFormType("venda");
populateClientSelects();
updateSalePreview();
renderUsersList();
