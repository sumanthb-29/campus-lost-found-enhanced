const API = "/api";
let token = localStorage.getItem("clfp_token") || "";
let currentUser = null;
let authMode = "login";
const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
const dateFmt = value => value ? new Date(value).toLocaleDateString() : "Date not given";

function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2800);
}

async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body && !(options.body instanceof FormData)) headers["Content-Type"] = "application/json";
  const response = await fetch(API + path, { ...options, headers });
  const data = await response.json().catch(() => ({ message: "Unexpected server response" }));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}

function normalizeUser(user) {
  if (!user) return null;
  return { id: String(user.id || user._id), name: user.name, email: user.email, role: user.role };
}

function setUser(user, jwt) {
  currentUser = normalizeUser(user);
  token = jwt;
  localStorage.setItem("clfp_user", JSON.stringify(currentUser));
  localStorage.setItem("clfp_token", token);
  syncAuth();
}

function clearUser() {
  token = "";
  currentUser = null;
  localStorage.removeItem("clfp_token");
  localStorage.removeItem("clfp_user");
  syncAuth();
}

function syncAuth() {
  $("#loginNav").classList.toggle("hidden", !!currentUser);
  $("#logoutBtn").classList.toggle("hidden", !currentUser);
  $("#itemForm").classList.toggle("hidden", !currentUser);
  $("#reportLoginPrompt").classList.toggle("hidden", !!currentUser);
  $("#dashboard").classList.toggle("hidden", !currentUser);
  $("#admin").classList.toggle("hidden", currentUser?.role !== "admin");
  if (currentUser) {
    loadDashboard();
    if (currentUser.role === "admin") loadAdmin();
  }
}

function openAuth(mode = "login") {
  authMode = mode;
  $("#authModal").classList.remove("hidden");
  $("#nameField").classList.toggle("hidden", mode !== "register");
  $("#nameField input").required = mode === "register";
  $("#authTitle").textContent = mode === "login" ? "Welcome back" : "Create your account";
  $("#authSubmit").textContent = mode === "login" ? "Login" : "Register";
  document.querySelectorAll(".auth-tabs button").forEach(button => button.classList.toggle("active", button.dataset.tab === mode));
  $("#authMessage").textContent = "";
}

function closeAuth() { $("#authModal").classList.add("hidden"); }

async function loadItems() {
  const params = new URLSearchParams({
    q: $("#searchInput").value,
    category: $("#categoryFilter").value,
    location: $("#locationFilter").value,
    type: $("#typeFilter").value,
    sort: $("#sortFilter").value
  });
  try {
    const { items } = await api("/items?" + params.toString());
    renderItems(items);
    $("#totalItems").textContent = items.length;
    $("#lostItems").textContent = items.filter(item => item.listingType === "lost").length;
    $("#foundItems").textContent = items.filter(item => item.listingType === "found").length;
  } catch (error) {
    $("#itemsGrid").innerHTML = `<div class="empty-state">${esc(error.message)}. Check the server and MongoDB connection.</div>`;
  }
}

function renderItems(items) {
  if (!items.length) {
    $("#itemsGrid").innerHTML = '<div class="empty-state">No matching reports found. Try changing your filters.</div>';
    return;
  }
  $("#itemsGrid").innerHTML = items.map(item => {
    const ownerId = String(item.owner?._id || item.owner || "");
    const isOwner = currentUser && ownerId === currentUser.id;
    const canClaim = currentUser && !isOwner && item.listingType === "found" && item.status === "open";
    return `<article class="item-card">
      <div class="item-photo">${item.imageUrl ? `<img src="${esc(item.imageUrl)}" alt="${esc(item.title)}">` : "⌕"}</div>
      <div class="item-body">
        <div class="tag-row"><span class="tag ${item.listingType === "lost" ? "lost" : ""}">${esc(item.listingType)} item</span><span class="status">${esc(item.status)}</span></div>
        <h3>${esc(item.title)}</h3><p>${esc(item.description)}</p>
        <div class="item-meta"><span>⌖ ${esc(item.location)}</span><span>▦ ${esc(item.category)}</span><span>◷ ${dateFmt(item.itemDate)}</span></div>
        <div class="item-actions">${canClaim ? `<button class="btn btn-primary" data-claim="${item._id}">Claim item</button>` : ""}${isOwner ? `<button class="btn btn-outline" data-delete="${item._id}">Delete</button>` : ""}</div>
      </div>
    </article>`;
  }).join("");

  document.querySelectorAll("[data-claim]").forEach(button => button.onclick = () => {
    const item = items.find(entry => entry._id === button.dataset.claim);
    openClaim(button.dataset.claim, item?.title);
  });
  document.querySelectorAll("[data-delete]").forEach(button => button.onclick = async () => {
    if (!confirm("Delete this report?")) return;
    try {
      await api("/items/" + button.dataset.delete, { method: "DELETE" });
      toast("Report deleted");
      loadItems();
      loadDashboard();
    } catch (error) { toast(error.message); }
  });
}

async function loadDashboard() {
  if (!currentUser) return;
  try {
    const [listingData, claimData] = await Promise.all([api("/items/mine"), api("/claims/mine")]);
    const listings = listingData.items || [];
    const claims = claimData.claims || [];
    $("#myListings").innerHTML = listings.length ? listings.map(item => `
      <div class="simple-row"><span><b>${esc(item.title)}</b><br>${esc(item.listingType)} · ${esc(item.status)}</span>
      <span class="row-actions">${item.status !== "closed" && item.status !== "returned" ? `<button class="text-button" data-own-close="${item._id}">Close</button>` : ""}<button class="text-button danger" data-own-delete="${item._id}">Delete</button></span></div>`).join("") : "<p class='muted'>No listings yet.</p>";
    $("#myClaims").innerHTML = claims.length ? claims.map(claim => `
      <div class="simple-row"><span><b>${esc(claim.item?.title || "Removed item")}</b><br>${esc(claim.message)}</span><span class="status">${esc(claim.status)}</span></div>`).join("") : "<p class='muted'>No claims yet.</p>";
    document.querySelectorAll("[data-own-close]").forEach(button => button.onclick = async () => {
      try { await api("/items/" + button.dataset.ownClose, { method: "PATCH", body: JSON.stringify({ status: "closed" }) }); toast("Listing closed"); loadDashboard(); loadItems(); }
      catch (error) { toast(error.message); }
    });
    document.querySelectorAll("[data-own-delete]").forEach(button => button.onclick = async () => {
      if (!confirm("Permanently delete this listing?")) return;
      try { await api("/items/" + button.dataset.ownDelete, { method: "DELETE" }); toast("Listing deleted"); loadDashboard(); loadItems(); }
      catch (error) { toast(error.message); }
    });
  } catch (error) { toast(error.message); }
}

async function loadAdmin() {
  if (currentUser?.role !== "admin") return;
  try {
    const [stats, claimData, itemData] = await Promise.all([api("/admin/stats"), api("/claims"), api("/admin/items")]);
    $("#adminStats").innerHTML = Object.entries(stats).map(([key, value]) => `<div class="admin-stat"><b>${value}</b><span>${esc(key.replace(/[A-Z]/g, letter => " " + letter).toUpperCase())}</span></div>`).join("");
    const claims = claimData.claims || [];
    $("#adminClaims").innerHTML = claims.length ? claims.map(claim => `
      <div class="simple-row"><span><b>${esc(claim.item?.title || "Item")}</b><br>${esc(claim.claimant?.name || "User")} · ${esc(claim.message)}</span>
      <span>${esc(claim.status)} ${claim.status === "pending" ? `<br><button class="text-button" data-approve="${claim._id}">Approve</button> <button class="text-button danger" data-reject="${claim._id}">Reject</button>` : ""}</span></div>`).join("") : "<p class='muted'>No claims submitted.</p>";
    const items = itemData.items || [];
    $("#adminItems").innerHTML = items.length ? items.map(item => `
      <div class="simple-row"><span><b>${esc(item.title)}</b><br>${esc(item.listingType)} · ${esc(item.owner?.name || "User")} · ${esc(item.location)}</span>
      <span class="row-actions"><select aria-label="Status for ${esc(item.title)}" id="status-${item._id}"><option ${item.status === "open" ? "selected" : ""}>open</option><option ${item.status === "claimed" ? "selected" : ""}>claimed</option><option ${item.status === "returned" ? "selected" : ""}>returned</option><option ${item.status === "closed" ? "selected" : ""}>closed</option></select><button class="text-button" data-admin-status="${item._id}">Save</button><button class="text-button danger" data-admin-delete="${item._id}">Delete</button></span></div>`).join("") : "<p class='muted'>No listings yet.</p>";

    document.querySelectorAll("[data-approve],[data-reject]").forEach(button => button.onclick = async () => {
      const claimId = button.dataset.approve || button.dataset.reject;
      const status = button.dataset.approve ? "approved" : "rejected";
      try { await api("/claims/" + claimId, { method: "PATCH", body: JSON.stringify({ status }) }); toast("Claim " + status); loadAdmin(); loadItems(); }
      catch (error) { toast(error.message); }
    });
    document.querySelectorAll("[data-admin-status]").forEach(button => button.onclick = async () => {
      const status = $("#status-" + button.dataset.adminStatus).value;
      try { await api("/items/" + button.dataset.adminStatus + "/status", { method: "PATCH", body: JSON.stringify({ status }) }); toast("Item status updated"); loadAdmin(); loadItems(); }
      catch (error) { toast(error.message); }
    });
    document.querySelectorAll("[data-admin-delete]").forEach(button => button.onclick = async () => {
      if (!confirm("Delete this item and its claims?")) return;
      try { await api("/items/" + button.dataset.adminDelete, { method: "DELETE" }); toast("Item deleted"); loadAdmin(); loadItems(); }
      catch (error) { toast(error.message); }
    });
  } catch (error) { toast(error.message); }
}

function openClaim(itemId, title) {
  if (!currentUser) return openAuth();
  $("#claimForm").elements.itemId.value = itemId;
  $("#claimItemName").textContent = title || "";
  $("#claimModal").classList.remove("hidden");
  $("#claimMessage").textContent = "";
}

$("#loginNav").onclick = () => openAuth("login");
$("#reportLogin").onclick = () => openAuth("login");
$("#reportTop").onclick = () => document.querySelector("#report").scrollIntoView({ behavior: "smooth" });
$("#logoutBtn").onclick = () => { clearUser(); toast("Logged out"); loadItems(); };
$("#closeModal").onclick = closeAuth;
$("#closeClaim").onclick = () => $("#claimModal").classList.add("hidden");
document.querySelectorAll(".auth-tabs button").forEach(button => button.onclick = () => openAuth(button.dataset.tab));

$("#authForm").onsubmit = async event => {
  event.preventDefault();
  const body = Object.fromEntries(new FormData(event.currentTarget).entries());
  try {
    const data = await api("/auth/" + authMode, { method: "POST", body: JSON.stringify(body) });
    setUser(data.user, data.token);
    closeAuth();
    event.currentTarget.reset();
    toast("Welcome, " + data.user.name);
    loadItems();
  } catch (error) { $("#authMessage").textContent = error.message; }
};

$("#itemForm").onsubmit = async event => {
  event.preventDefault();
  const form = event.currentTarget;
  try {
    const data = await api("/items", { method: "POST", body: new FormData(form) });
    $("#reportMessage").textContent = data.possibleDuplicates.length ? "Report saved. Possible duplicate reports found — review the listings." : "Your report was submitted successfully.";
    form.reset();
    loadItems();
    loadDashboard();
  } catch (error) { $("#reportMessage").textContent = error.message; }
};

$("#claimForm").onsubmit = async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const body = Object.fromEntries(new FormData(form).entries());
  try {
    await api("/claims", { method: "POST", body: JSON.stringify(body) });
    $("#claimMessage").textContent = "Claim submitted for review.";
    form.reset();
    setTimeout(() => $("#claimModal").classList.add("hidden"), 1000);
    loadDashboard();
  } catch (error) { $("#claimMessage").textContent = error.message; }
};

$("#searchBtn").onclick = loadItems;
["searchInput", "locationFilter"].forEach(id => $("#" + id).addEventListener("keydown", event => { if (event.key === "Enter") loadItems(); }));
["categoryFilter", "typeFilter", "sortFilter"].forEach(id => $("#" + id).onchange = loadItems);

async function initialize() {
  if (token) {
    try {
      const data = await api("/auth/me");
      currentUser = normalizeUser(data.user);
      localStorage.setItem("clfp_user", JSON.stringify(currentUser));
    } catch { clearUser(); }
  }
  syncAuth();
  loadItems();
}
initialize();
