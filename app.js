/* ---------- setup ---------- */
const API = "http://localhost:3000/api";
const API_PRODUCTS = `${API}/products`;
const API_ACCOUNTS = `${API}/admin/accounts`;
const currentUser = localStorage.getItem("alalay_user") || "User";
const isAdmin = currentUser === "admin";
const PER = 5;
let P = [];
let editingAccountId = null;
let pq = "",
  pc = "All categories",
  pp = 1;
let tq = "",
  ts = "All statuses";
let sq = "";

// prettier-ignore
const T = [
  ["TRX-1048", "Olivia Martin", "Jun 18, 2025", "AirWave Pro + 1 item",
    388, "Visa •••• 4242", "Completed"],
  ["TRX-1047", "Jackson Lee", "Jun 18, 2025", "Vertex Smartphone X",
    799, "Bank transfer", "Completed"],
  ["TRX-1046", "Sophia Patel", "Jun 17, 2025", "Pocket Buds 2",
    129, "Mastercard •••• 1881", "Pending"],
  ["TRX-1045", "Noah Williams", "Jun 17, 2025", "UltraView Display",
    429, "Visa •••• 6620", "Completed"],
  ["TRX-1044", "Emma Thompson", "Jun 16, 2025", "Studio Headset + 2 items",
    477, "Cash", "Refunded"],
];
// prettier-ignore
const S = [
  ["Nova Electronics", "SUP-001", "Marcus Chen", "marcus@novaelectronics.co",
    "+1 415 880 2401", "San Francisco, CA", "Audio, Accessories"],
  ["Vertex Distribution", "SUP-002", "Lena Foster", "lena@vertexdist.com",
    "+1 212 440 1890", "New York, NY", "Mobile, Displays"],
  ["Orbit Wholesale", "SUP-003", "Dylan Brooks", "dylan@orbitwholesale.com",
    "+1 312 920 0844", "Chicago, IL", "Computers, Storage"],
  ["Peak Tech Supply", "SUP-004", "Amara Okafor", "amara@peakte.ch",
    "+1 206 330 5721", "Seattle, WA", "Networking, Audio"],
  ["Coastal Components", "SUP-005", "Eric Davis", "eric@coastalcomponents.io",
    "+1 305 720 1338", "Miami, FL", "Accessories"],
];
const M = [240, 320, 295, 430, 375, 540, 565, 500, 645, 610, 720, 780];
const MN = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const V = {
  dashboard: ["Dashboard", "Here's what's happening with our system today."],
  products: ["Products", "Catalog and inventory"],
  sales: ["Sales & transactions", "Sales performance and payment history"],
  suppliers: ["Suppliers", "Vendor and supply management"],
  accounts: ["Account management", "View and manage user accounts"],
};

/* ---------- helpers ---------- */
const $ = (id) => document.getElementById(id);
const ESC = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
const money = (n) =>
  "$" +
  n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const stockStatus = (q) =>
  q === 0
    ? ["out", "Out of stock"]
    : q < 10
      ? ["low", "Low stock"]
      : ["in", "In stock"];
const stat = (label, value) =>
  `<div class="stat"><span>${label}</span><b>${value}</b></div>`;
const emptyRow = (cols, text) =>
  `<tr><td colspan="${cols}" class="empty">${text}</td></tr>`;
const totalSales = () =>
  T.reduce((sum, t) => (t[6] === "Completed" ? sum + t[4] : sum), 0);

const userInitials = (name) => {
  const w = name.trim().split(/\s+/).filter(Boolean);
  if (!w.length) return "U";
  return (w.length > 1 ? w[0][0] + w[1][0] : w[0].slice(0, 2)).toUpperCase();
};

// Edit and delete buttons for a table row (no space between them on purpose)
const iconBtn = (act, i, label, icon) =>
  `<button class="ic" data-act="${act}" data-i="${i}" aria-label="${esc(label)}">${icon}</button>`;
const actions = (i, name) =>
  `<td style="white-space:nowrap">${iconBtn("edit", i, "Edit " + name, "✎")}` +
  `${iconBtn("del", i, "Delete " + name, "🗑")}</td>`;

async function api(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

const toRow = (p) => [
  p.name,
  "PRD-" + p.id.slice(-6).toUpperCase(),
  p.category,
  p.price,
  p.quantity,
  p.id,
];
const loadProducts = async () => {
  P = (await api("GET", API_PRODUCTS)).products.map(toRow);
};
const productBody = (o, fallback = "Accessories") => ({
  name: o[0],
  category: o[1] || fallback,
  price: parseFloat(o[2]) || 0,
  quantity: parseInt(o[3], 10) || 0,
});
const serverDown = (err) =>
  alert(
    err.message === "Failed to fetch"
      ? "Cannot reach the server. Make sure the backend is running at http://localhost:3000."
      : err.message,
  );

// Add/edit dialog. fields = labels, vals = current values, cb(values) saves them.
function form(title, fields, vals, cb) {
  $("dt").textContent = title;
  $("df").innerHTML = fields
    .map((f, i) => {
      const value = esc(vals[i] ?? "");
      return `<label for="f${i}">${f}</label><input id="f${i}" value="${value}">`;
    })
    .join("");
  $("ds").onclick = () => {
    const o = fields.map((_, i) => $("f" + i).value.trim());
    if (!o[0]) return;
    Promise.resolve(cb(o))
      .then(() => {
        $("dlg").close();
        render();
      })
      .catch(serverDown);
  };
  $("dlg").showModal();
}

/* ---------- dashboard ---------- */
function chart() {
  const W = 700,
    H = 300,
    l = 44,
    b = 270,
    t = 20;
  const x = (i) => l + (i * (W - l - 10)) / 11;
  const y = (v) => b - (v / 800) * (b - t);
  const d = M.map((v, i) => {
    if (!i) return `M${x(0)},${y(v)}`;
    const cx = (x(i - 1) + x(i)) / 2;
    return `C${cx},${y(M[i - 1])} ${cx},${y(v)} ${x(i)},${y(v)}`;
  }).join(" ");
  const label = (tx, ty, anchor, text) =>
    `<text x="${tx}" y="${ty}" text-anchor="${anchor}" font-size="12" ` +
    `fill="currentColor" opacity=".7">${text}</text>`;
  const grid = [0, 200, 400, 600, 800]
    .map(
      (v) =>
        `<line x1="${l}" x2="${W - 10}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" ` +
        `stroke-opacity=".18" stroke-dasharray="4 4"/>${label(l - 8, y(v) + 4, "end", v + "k")}`,
    )
    .join("");
  const months = MN.map((m, i) => label(x(i), 292, "middle", m)).join("");
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img"
  aria-label="Monthly revenue rising from 240k in January to 780k in December">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2563eb" stop-opacity=".38"/>
      <stop offset="1" stop-color="#2563eb" stop-opacity=".02"/>
    </linearGradient>
  </defs>
  ${grid}
  <path d="${d} L${x(11)},${b} L${x(0)},${b}Z" fill="url(#g)"/>
  <path d="${d}" fill="none" stroke="#2563eb" stroke-width="3"/>
  ${months}
</svg>`;
}

function dash() {
  const low = P.filter((p) => p[4] < 10);
  const lowList = low.map((p) => `<li>${esc(p[0])}</li>`).join("");
  return `<div class="stats">
  ${stat("Total products", P.length)}
  ${stat("Total sales", money(totalSales()))}
  ${stat("Low stock items", low.length)}
  ${stat("Total suppliers", S.length)}
</div>
<div class="two">
  <div class="panel">
    <div class="ch">
      <div><h3>Sales overview</h3><small>Monthly revenue performance</small></div>
      <select aria-label="Period"><option>This year</option><option>Last year</option></select>
    </div>
    <div class="big">$762.4k <span class="delta">↑ 42.2%</span></div>
    ${chart()}
  </div>
  <div class="panel low">
    <h3>Low stock</h3>
    <p>Items requiring attention</p>
    <ul>${lowList}</ul>
    <a class="btn" href="#products"
       style="display:block;text-align:center;text-decoration:none">View inventory</a>
  </div>
</div>`;
}

/* ---------- products ---------- */
function prods() {
  const cats = ["All categories", ...new Set(P.map((p) => p[2]))];
  const options = cats.map((c) => `<option>${esc(c)}</option>`).join("");
  return `<div class="top">
  <div>
    <h2>Product management</h2>
    <p class="sub">Manage your catalog, pricing, and inventory levels.</p>
  </div>
  <button class="btn" id="ap">+ &nbsp; Add product</button>
</div>
<div class="filters">
  <input id="q" type="search" placeholder="Search by product name or ID..."
         aria-label="Search products">
  <select id="c" aria-label="Category">${options}</select>
</div>
<div class="tw">
  <table>
    <thead><tr>
      <th>PRODUCT</th><th>PRODUCT ID</th><th>CATEGORY</th><th>PRICE</th>
      <th class="r">QUANTITY</th><th>STATUS</th><th></th>
    </tr></thead>
    <tbody id="pb"></tbody>
  </table>
  <div class="pager">
    <span id="pi"></span>
    <span><button id="pv">‹ Prev</button><button id="nx">Next ›</button></span>
  </div>
</div>`;
}

function prodRows() {
  const q = pq.toLowerCase();
  const L = P.filter(
    (p) =>
      (pc === "All categories" || p[2] === pc) &&
      (!q || p[0].toLowerCase().includes(q) || p[1].toLowerCase().includes(q)),
  );
  const pages = Math.max(1, Math.ceil(L.length / PER));
  pp = Math.min(pp, pages);
  const start = (pp - 1) * PER;
  const rows = L.slice(start, start + PER);

  $("pb").innerHTML = rows.length
    ? rows
        .map((p) => {
          const [cls, label] = stockStatus(p[4]);
          return `<tr>
  <td class="pn">${esc(p[0])}</td><td>${esc(p[1])}</td><td class="m">${esc(p[2])}</td>
  <td><b>${money(p[3])}</b></td><td class="m r">${p[4]}</td>
  <td class="st ${cls}">${label}</td>${actions(P.indexOf(p), p[0])}
</tr>`;
        })
        .join("")
    : emptyRow(
        7,
        "No products match. Clear the search or choose another category.",
      );

  $("pi").textContent = L.length
    ? `Showing ${start + 1}–${start + rows.length} of ${L.length}`
    : "Showing 0 of 0";
  $("pv").disabled = pp <= 1;
  $("nx").disabled = pp >= pages;
}

function initProducts() {
  const fields = ["Product name", "Category", "Price (USD)", "Quantity"];
  prodRows();
  $("q").value = pq;
  $("c").value = pc;
  $("q").oninput = (e) => ((pq = e.target.value), (pp = 1), prodRows());
  $("c").onchange = (e) => ((pc = e.target.value), (pp = 1), prodRows());
  $("pv").onclick = () => (pp--, prodRows());
  $("nx").onclick = () => (pp++, prodRows());

  // CREATE
  $("ap").onclick = () =>
    form("Add product", fields, [], (o) =>
      api("POST", API_PRODUCTS, productBody(o)).then(loadProducts),
    );

  $("pb").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const p = P[+b.dataset.i];
    if (b.dataset.act === "del") {
      // DELETE
      if (!confirm("Delete this product?")) return;
      api("DELETE", `${API_PRODUCTS}/${p[5]}`)
        .then(loadProducts)
        .then(prodRows)
        .catch(serverDown);
    } else {
      // UPDATE
      form("Edit product", fields, [p[0], p[2], p[3], p[4]], (o) =>
        api("PUT", `${API_PRODUCTS}/${p[5]}`, productBody(o, p[2])).then(
          loadProducts,
        ),
      );
    }
  };
}

/* ---------- sales ---------- */
function sales() {
  return `<div class="top">
  <div>
    <h2>Sales & transactions</h2>
    <p class="sub">Track payments, review orders, and monitor sales performance.</p>
  </div>
  <button class="btn g" id="ex">Export</button>
</div>
<div class="sum">
  ${stat("Total sales", money(totalSales()))}
  ${stat("Total transactions", T.length)}
</div>
<div class="filters">
  <input id="tq" type="search" placeholder="Search customer or transaction ID..."
         aria-label="Search transactions">
  <input id="td" type="date" aria-label="Date" style="flex:1 1 150px">
  <select id="ts" aria-label="Status">
    <option>All statuses</option><option>Completed</option>
    <option>Pending</option><option>Refunded</option>
  </select>
</div>
<div class="tw sales">
  <table>
    <thead><tr>
      <th>Transaction</th><th>Customer</th><th>Date</th><th>Products</th>
      <th class="r">Amount</th><th>Payment</th><th>Status</th><th>Action</th>
    </tr></thead>
    <tbody id="tb"></tbody>
  </table>
</div>`;
}

function saleRows() {
  const q = tq.toLowerCase();
  const L = T.filter(
    (t) =>
      (ts === "All statuses" || t[6] === ts) &&
      (!q || t[0].toLowerCase().includes(q) || t[1].toLowerCase().includes(q)),
  );
  $("tb").innerHTML = L.length
    ? L.map((t) => {
        const initials = t[1]
          .split(" ")
          .map((w) => w[0])
          .join("");
        const cls = t[6] === "Completed" ? "c" : t[6] === "Pending" ? "p" : "x";
        return `<tr>
  <td><b>${esc(t[0])}</b></td>
  <td><div class="cu"><i>${esc(initials)}</i>${esc(t[1])}</div></td>
  <td><span class="chip">${esc(t[2])}</span></td>
  <td class="m">${esc(t[3])}</td>
  <td class="r"><b>${money(t[4])}</b></td>
  <td class="m">${esc(t[5])}</td>
  <td class="tag ${cls}">${esc(t[6])}</td>
  <td><button class="ic" data-code="${esc(t[0])}" aria-label="View ${esc(t[0])}">👁</button></td>
</tr>`;
      }).join("")
    : emptyRow(8, "No transactions match those filters.");
}

function initSales() {
  saleRows();
  $("tq").value = tq;
  $("ts").value = ts;
  $("tq").oninput = (e) => ((tq = e.target.value), saleRows());
  $("ts").onchange = (e) => ((ts = e.target.value), saleRows());

  $("ex").onclick = () => {
    const header = "Transaction,Customer,Date,Products,Amount,Payment,Status";
    const lines = T.map((t) => t.map((c) => `"${c}"`).join(","));
    alert("Export preview:\n\n" + header + "\n" + lines.join("\n"));
  };
  $("tb").onclick = (e) => {
    const b = e.target.closest("button");
    const t = b && T.find((x) => x[0] === b.dataset.code);
    if (t) {
      alert(
        `${t[0]}\n${t[1]} · ${t[2]}\n${t[3]}\n${money(t[4])} · ${t[5]}\nStatus: ${t[6]}`,
      );
    }
  };
}

/* ---------- suppliers ---------- */
function sups() {
  return `<div class="top">
  <div>
    <h2>Supplier management</h2>
    <p class="sub">Organize vendor details and supplier relationships.</p>
  </div>
  <button class="btn" id="as">+ &nbsp; Add supplier</button>
</div>
<div class="filters">
  <input id="sq" type="search" placeholder="Search suppliers, contacts, or products..."
         aria-label="Search suppliers">
</div>
<div class="tw sup">
  <table>
    <thead><tr>
      <th>Supplier</th><th>Contact person</th><th>Contact details</th>
      <th>Address</th><th>Supplied products</th><th>Actions</th>
    </tr></thead>
    <tbody id="sb"></tbody>
  </table>
</div>`;
}

function supRows() {
  const q = sq.toLowerCase();
  const L = S.filter((s) => !q || s.join(" ").toLowerCase().includes(q));
  $("sb").innerHTML = L.length
    ? L.map(
        (s) => `<tr>
  <td class="nm"><b>${esc(s[0])}</b><span>${esc(s[1])}</span></td>
  <td class="pe">${esc(s[2])}</td>
  <td class="ct">${esc(s[3])}<br>${esc(s[4])}</td>
  <td class="ad">${esc(s[5])}</td>
  <td class="pr">${esc(s[6])}</td>${actions(S.indexOf(s), s[0])}
</tr>`,
      ).join("")
    : emptyRow(6, "No suppliers match your search.");
}

function initSuppliers() {
  const fields = [
    "Supplier name",
    "Contact person",
    "Email",
    "Phone",
    "Address",
    "Supplied products",
  ];
  supRows();
  $("sq").value = sq;
  $("sq").oninput = (e) => ((sq = e.target.value), supRows());

  $("as").onclick = () =>
    form("Add supplier", fields, [], (o) => {
      const next =
        Math.max(0, ...S.map((s) => parseInt(s[1].slice(4), 10) || 0)) + 1;
      S.push([o[0], "SUP-" + String(next).padStart(3, "0"), ...o.slice(1)]);
    });

  $("sb").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const i = +b.dataset.i;
    const s = S[i];
    if (b.dataset.act === "del") {
      if (confirm("Delete this supplier?")) {
        S.splice(i, 1);
        supRows();
      }
    } else {
      form("Edit supplier", fields, [s[0], ...s.slice(2)], (o) => {
        s[0] = o[0];
        s.splice(2, 5, ...o.slice(1));
      });
    }
  };
}

/* ---------- account management (admin only) ---------- */
function accountManagementView() {
  return `<div class="top">
  <div>
    <h2>Account management</h2>
    <p class="sub">View, edit, or remove user accounts.</p>
  </div>
</div>
<form class="filters account-access" id="account-access-form">
  <label for="admin-password">Admin password</label>
  <input id="admin-password" type="password" autocomplete="current-password" required>
  <button class="btn" type="submit">Load accounts</button>
</form>
<div class="tw accounts" id="accounts-list">
  <p class="empty">Enter the admin password to view user accounts.</p>
</div>`;
}

function renderAccounts(accounts) {
  const btn = (cls, attr, a, label) =>
    `<button class="ic${cls}" type="button" ${attr}="${esc(a.id)}" ` +
    `data-username="${esc(a.username)}" aria-label="${label} user ${esc(a.username)}">` +
    `${label}</button>`;

  const row = (a) => {
    const created = a.createdAt
      ? new Date(a.createdAt).toLocaleDateString()
      : "";
    const action =
      a.username.toLowerCase() === "admin"
        ? '<span class="chip">Administrator</span>'
        : `<div class="account-actions">${btn("", "data-edit-user-id", a, "Edit")}` +
          `${btn(" danger", "data-user-id", a, "Delete")}</div>`;
    return `<tr><td>${esc(a.username)}</td><td>${esc(created)}</td><td>${action}</td></tr>`;
  };

  $("accounts-list").innerHTML = accounts.length
    ? `<table>
  <thead><tr><th>Username</th><th>Created</th><th>Action</th></tr></thead>
  <tbody>${accounts.map(row).join("")}</tbody>
</table>`
    : '<p class="empty">No user accounts found.</p>';
}

function initAccounts() {
  const adminCreds = () => ({
    adminUsername: currentUser,
    adminPassword: $("admin-password").value,
  });

  $("account-access-form").onsubmit = function (e) {
    e.preventDefault();
    const submit = this.querySelector('button[type="submit"]');
    submit.disabled = true;
    api("POST", API_ACCOUNTS, adminCreds())
      .then((data) => renderAccounts(data.accounts))
      .catch(serverDown)
      .finally(() => (submit.disabled = false));
  };

  $("accounts-list").onclick = (e) => {
    const edit = e.target.closest("[data-edit-user-id]");
    if (edit) {
      editingAccountId = edit.dataset.editUserId;
      $("edit-account-username").value = edit.dataset.username;
      $("edit-account-password").value = "";
      $("account-edit-dialog").showModal();
      $("edit-account-username").focus();
      return;
    }

    const del = e.target.closest("[data-user-id]");
    if (!del) return;
    const name = del.dataset.username;
    if (!confirm(`Delete user ${name}? This action cannot be undone.`)) return;
    del.disabled = true;
    const url = `${API_ACCOUNTS}/${encodeURIComponent(del.dataset.userId)}`;
    api("DELETE", url, adminCreds())
      .then((data) => {
        alert(data.message);
        $("account-access-form").requestSubmit();
      })
      .catch(serverDown);
  };
}

/* ---------- router ---------- */
const views = {
  dashboard: [dash],
  products: [prods, initProducts],
  sales: [sales, initSales],
  suppliers: [sups, initSuppliers],
  accounts: [accountManagementView, initAccounts],
};

function render() {
  let v = (location.hash || "#dashboard").slice(1);
  if (!V[v] || (v === "accounts" && !isAdmin)) v = "dashboard";
  document.querySelectorAll("nav a").forEach((a) => {
    a.classList.toggle("on", a.dataset.v === v);
  });
  $("ht").textContent = `Magandang umaga, ${currentUser}`;
  $("hs").textContent = V[v][1];
  document.title = `ALALAY – ${V[v][0]}`;
  const [html, init] = views[v];
  $("pg").innerHTML = html();
  if (init) init();
  window.scrollTo(0, 0);
}

/* ---------- page start ---------- */
function start() {
  document.querySelector(".av").textContent = userInitials(currentUser);
  $("account-management-nav").hidden = !isAdmin;

  $("dc").onclick = () => $("dlg").close();
  $("gs").onclick = () => {
    const el = document.querySelector("#q,#tq,#sq");
    if (el) el.focus();
    else location.hash = "#products";
  };

  // account menu and logout
  const setMenu = (open) => {
    $("account-menu").hidden = !open;
    $("account-button").setAttribute("aria-expanded", String(open));
  };
  $("account-button").onclick = () => setMenu($("account-menu").hidden);
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#account-button, #account-menu")) setMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });
  $("logout-button").onclick = () => {
    localStorage.removeItem("alalay_loggedIn");
    localStorage.removeItem("alalay_user");
    location.replace("login.html");
  };

  // edit-account dialog
  $("cancel-account-edit").onclick = () => {
    $("account-edit-dialog").close();
    editingAccountId = null;
  };
  $("account-edit-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const save = $("save-account-edit");
    save.disabled = true;
    api("PUT", `${API_ACCOUNTS}/${encodeURIComponent(editingAccountId)}`, {
      adminUsername: currentUser,
      adminPassword: $("admin-password").value,
      username: $("edit-account-username").value.trim(),
      newPassword: $("edit-account-password").value,
    })
      .then((data) => {
        $("account-edit-dialog").close();
        editingAccountId = null;
        alert(data.message);
        $("account-access-form").requestSubmit();
      })
      .catch(serverDown)
      .finally(() => (save.disabled = false));
  });

  window.addEventListener("hashchange", render);
  loadProducts().catch(serverDown).then(render); // render once the products have loaded
}

if (localStorage.getItem("alalay_loggedIn") === "true") start();
else location.href = "login.html";
