import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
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
  setDoc,
  query,
  orderBy,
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

// Administradores Full cadastrados (ambos compartilham o mesmo caixa da empresa)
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

// Firebase exige mínimo de 6 caracteres na senha interna;
// este prefixo permite digitar apenas os 4 dígitos ("8521" ou "3103") no login.
function toFirebasePassword(pin) {
  return `tome_${String(pin || "").trim()}`;
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Elementos DOM
const authView = document.querySelector("#auth-view");
const dashboardView = document.querySelector("#dashboard-view");
const sessionBar = document.querySelector("#session-bar");
const userEmailEl = document.querySelector("#user-email");

const loginForm = document.querySelector("#login-form");
const loginUser = document.querySelector("#login-user");
const loginPassword = document.querySelector("#login-password");
const loginError = document.querySelector("#login-error");
const btnLogin = document.querySelector("#btn-login");
const btnLogout = document.querySelector("#btn-logout");

const entryForm = document.querySelector("#entry-form");
const formTitle = document.querySelector("#form-title");
const entryAmount = document.querySelector("#entry-amount");
const entryDate = document.querySelector("#entry-date");
const entryTitle = document.querySelector("#entry-title");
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

let currentUser = null;
let currentProfile = null;
let unsubscribeEntries = null;
let allEntries = [];
let selectedType = "venda";
let activeFilter = "todos";
let editingId = null;

function getTodayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}
entryDate.value = getTodayISO();

function formatBRL(value) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function parseBRLAmount(raw) {
  if (!raw) return NaN;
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
  return Object.values(ADMIN_PROFILES).find((p) => p.email === email) || null;
}

function setFormType(type) {
  selectedType = type;
  document.querySelectorAll(".type-tabs button").forEach((btn) => {
    const active = btn.dataset.type === type;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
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
    renderAll();
  });
});

searchInput.addEventListener("input", renderAll);
monthFilter.addEventListener("change", renderAll);
btnClearMonth.addEventListener("click", () => {
  monthFilter.value = "";
  renderAll();
});

// Popula a caixa de seleção com os administradores
loginUser.innerHTML = Object.values(ADMIN_PROFILES)
  .map((p) => `<option value="${escapeHTML(p.id)}">${escapeHTML(p.name)}</option>`)
  .join("");

// Login / Logout
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.textContent = "";

  const profile = ADMIN_PROFILES[loginUser.value];
  const pin = loginPassword.value.trim();

  if (!profile) {
    loginError.textContent = "Selecione um administrador válido.";
    return;
  }

  if (pin !== profile.expectedPin) {
    loginError.textContent = "Senha incorreta para este administrador.";
    return;
  }

  btnLogin.disabled = true;
  btnLogin.textContent = "Entrando...";

  const fbPassword = toFirebasePassword(pin);

  try {
    await signInWithEmailAndPassword(auth, profile.email, fbPassword);
  } catch (err) {
    // Se a conta ainda não existir no Firebase Auth, cria automaticamente no primeiro acesso
    if (
      err.code === "auth/user-not-found" ||
      err.code === "auth/invalid-credential" ||
      err.code === "auth/invalid-login-credentials"
    ) {
      try {
        const cred = await createUserWithEmailAndPassword(auth, profile.email, fbPassword);
        await updateProfile(cred.user, { displayName: profile.name });
      } catch (createErr) {
        loginError.textContent =
          "Ative o provedor E-mail/Senha no Firebase Authentication (" + (createErr.code || "erro") + ").";
      }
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
  if (unsubscribeEntries) {
    unsubscribeEntries();
    unsubscribeEntries = null;
  }

  if (user) {
    currentProfile = getProfileByEmail(user.email) || {
      name: user.displayName || user.email || "Admin",
      email: user.email,
      role: "admin_full"
    };

    authView.hidden = true;
    dashboardView.hidden = false;
    sessionBar.hidden = false;
    userEmailEl.textContent = `${currentProfile.name} · Admin Full`;

    // Registra/atualiza o perfil de administrador full no Firestore
    try {
      await setDoc(
        doc(db, "empresa", "tome", "admins", user.uid),
        {
          name: currentProfile.name,
          email: currentProfile.email,
          role: "admin_full",
          lastAccess: serverTimestamp()
        },
        { merge: true }
      );
    } catch (_) {
      // Ignora caso as regras restrinjam apenas à coleção de lançamentos
    }

    subscribeEntries();
  } else {
    currentProfile = null;
    authView.hidden = false;
    dashboardView.hidden = true;
    sessionBar.hidden = true;
    loginPassword.value = "";
    allEntries = [];
  }
});

// Coleção compartilhada entre os dois administradores full: empresa/tome/lancamentos
function toMillis(val) {
  if (!val) return 0;
  if (typeof val.toMillis === "function") return val.toMillis();
  if (typeof val.seconds === "number") return val.seconds * 1000;
  const parsed = Date.parse(String(val));
  return Number.isFinite(parsed) ? parsed : 0;
}

function sortEntries(list) {
  return [...list].sort((a, b) => {
    const dateA = String(a.date || "");
    const dateB = String(b.date || "");
    if (dateA !== dateB) return dateB.localeCompare(dateA);
    return toMillis(b.createdAt) - toMillis(a.createdAt);
  });
}

function subscribeEntries() {
  // Consulta simples sem exigir índice composto no Firestore; ordenação feita no cliente
  const q = query(collection(db, "empresa", "tome", "lancamentos"));

  unsubscribeEntries = onSnapshot(
    q,
    (snapshot) => {
      const raw = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data()
      }));
      allEntries = sortEntries(raw);
      renderAll();
    },
    (err) => {
      console.error("Erro Firestore lancamentos:", err);
      entriesList.innerHTML = `<p class="empty-state">Erro ao carregar anotações (${escapeHTML(err.code || "Firestore")}). Verifique as regras de segurança.</p>`;
    }
  );
}

function getFilteredByMonth() {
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

function renderEntries(monthEntries) {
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
      const dateFormatted = item.date
        ? item.date.split("-").reverse().join("/")
        : "";
      const authorBadge = item.authorName
        ? ` · por ${escapeHTML(item.authorName)}`
        : "";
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

function renderAll() {
  const monthEntries = getFilteredByMonth();
  updateKPIs(monthEntries);
  renderEntries(monthEntries);
}

function resetForm() {
  editingId = null;
  formTitle.textContent = "Novo lançamento";
  btnSaveEntry.textContent = "Salvar anotação ↗";
  btnCancelEdit.hidden = true;
  entryAmount.value = "";
  entryDate.value = getTodayISO();
  entryTitle.value = "";
  entryParty.value = "";
  entryNotes.value = "";
  setFormType("venda");
}

btnCancelEdit.addEventListener("click", () => {
  resetForm();
  entryFeedback.textContent = "";
});

entryForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser) return;

  const amount = parseBRLAmount(entryAmount.value);
  const date = entryDate.value;
  const title = entryTitle.value.trim();
  const party = entryParty.value.trim();
  const notes = entryNotes.value.trim();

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
        notes,
        updatedBy: currentProfile ? currentProfile.name : currentUser.email,
        updatedAt: serverTimestamp()
      });
      entryFeedback.textContent = "Anotação atualizada.";
    } else {
      await addDoc(colRef, {
        type: selectedType,
        amount,
        date,
        title,
        party,
        notes,
        authorId: currentUser.uid,
        authorName: currentProfile ? currentProfile.name : currentUser.email,
        createdAt: serverTimestamp()
      });
      entryFeedback.textContent = "Anotação salva no banco.";
    }
    resetForm();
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
    btnSaveEntry.textContent = "Atualizar anotação ↗";
    btnCancelEdit.hidden = false;
    setFormType(item.type || "venda");
    entryAmount.value = String(item.amount || "").replace(".", ",");
    entryDate.value = item.date || getTodayISO();
    entryTitle.value = item.title || "";
    entryParty.value = item.party || "";
    entryNotes.value = item.notes || "";
    entryFeedback.textContent = "";
    entryForm.scrollIntoView({ behavior: "smooth", block: "start" });
  } else if (action === "delete") {
    const ok = window.confirm(`Excluir "${item.title}"?`);
    if (ok) {
      await deleteDoc(docRef);
    }
  }
});

btnExportCsv.addEventListener("click", () => {
  const rows = getFilteredByMonth();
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
  const blob = new Blob(["\uFEFF" + lines.join("\n")], {
    type: "text/csv;charset=utf-8;"
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `tome-financeiro-${monthFilter.value || "completo"}.csv`;
  a.click();
  URL.revokeObjectURL(url);
});
