var currentUser = localStorage.getItem("alalay_user") || null;
var isAdmin = currentUser === "admin";

function userInitials(username) {
  var words = username.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "U";
  if (words.length > 1) {
    return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
  }
  return words[0].slice(0, 2).toUpperCase();
}

(function () {
  var loggedIn = localStorage.getItem("alalay_loggedIn") === "true";

  if (!loggedIn) {
    window.location.href = "login.html";
    return;
  }

  document.addEventListener("DOMContentLoaded", function () {
    currentUser = currentUser || "User";
    $("ht").textContent = "Magandang umaga, " + currentUser;
    document.querySelector(".av").textContent = userInitials(currentUser);
    $("account-management-nav").hidden = !isAdmin;
    render();
  });
})();
// ===== Products now come from the backend (MongoDB) =====
var API_PRODUCTS = "http://localhost:3000/api/products";
var API_ACCOUNTS = "http://localhost:3000/api/admin/accounts";
var editingAccountId = null;

// Each row: [name, display ID, category, price, quantity, MongoDB id]
var P = [];

// Sends a request to the backend and returns the JSON reply.
// Throws an Error with the server's message if something goes wrong.
function api(method, url, body) {
  var opts = { method: method, headers: {} };
  if (body) {
    opts.headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(body);
  }
  return fetch(url, opts).then(function (res) {
    return res
      .json()
      .catch(function () {
        return {};
      })
      .then(function (data) {
        if (!res.ok || !data.success) {
          throw new Error(
            data.message || "Request failed (" + res.status + ")",
          );
        }
        return data;
      });
  });
}

// Turns a product from the server into the row format the table uses
function toRow(p) {
  return [
    p.name,
    "PRD-" + p.id.slice(-6).toUpperCase(),
    p.category,
    p.price,
    p.quantity,
    p.id,
  ];
}

// READ: load all products from the server into P
function loadProducts() {
  return api("GET", API_PRODUCTS).then(function (data) {
    P = data.products.map(toRow);
  });
}

// Builds the request body from the form values
function productBody(o, fallbackCategory) {
  return {
    name: o[0],
    category: o[1] || fallbackCategory || "Accessories",
    price: parseFloat(o[2]) || 0,
    quantity: parseInt(o[3], 10) || 0,
  };
}

function serverDown(err) {
  alert(
    err.message === "Failed to fetch"
      ? "Cannot reach the server. Make sure the backend is running at http://localhost:3000."
      : err.message,
  );
}
var T = [
  [
    "TRX-1048",
    "Olivia Martin",
    "Jun 18, 2025",
    "AirWave Pro + 1 item",
    388,
    "Visa •••• 4242",
    "Completed",
  ],
  [
    "TRX-1047",
    "Jackson Lee",
    "Jun 18, 2025",
    "Vertex Smartphone X",
    799,
    "Bank transfer",
    "Completed",
  ],
  [
    "TRX-1046",
    "Sophia Patel",
    "Jun 17, 2025",
    "Pocket Buds 2",
    129,
    "Mastercard •••• 1881",
    "Pending",
  ],
  [
    "TRX-1045",
    "Noah Williams",
    "Jun 17, 2025",
    "UltraView Display",
    429,
    "Visa •••• 6620",
    "Completed",
  ],
  [
    "TRX-1044",
    "Emma Thompson",
    "Jun 16, 2025",
    "Studio Headset + 2 items",
    477,
    "Cash",
    "Refunded",
  ],
];
var S = [
  [
    "Nova Electronics",
    "SUP-001",
    "Marcus Chen",
    "marcus@novaelectronics.co",
    "+1 415 880 2401",
    "San Francisco, CA",
    "Audio, Accessories",
  ],
  [
    "Vertex Distribution",
    "SUP-002",
    "Lena Foster",
    "lena@vertexdist.com",
    "+1 212 440 1890",
    "New York, NY",
    "Mobile, Displays",
  ],
  [
    "Orbit Wholesale",
    "SUP-003",
    "Dylan Brooks",
    "dylan@orbitwholesale.com",
    "+1 312 920 0844",
    "Chicago, IL",
    "Computers, Storage",
  ],
  [
    "Peak Tech Supply",
    "SUP-004",
    "Amara Okafor",
    "amara@peakte.ch",
    "+1 206 330 5721",
    "Seattle, WA",
    "Networking, Audio",
  ],
  [
    "Coastal Components",
    "SUP-005",
    "Eric Davis",
    "eric@coastalcomponents.io",
    "+1 305 720 1338",
    "Miami, FL",
    "Accessories",
  ],
];
var M = [240, 320, 295, 430, 375, 540, 565, 500, 645, 610, 720, 780],
  MN = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
var V = {
  dashboard: ["Dashboard", "Here's what's happening with our system today."],
  products: ["Products", "Catalog and inventory"],
  sales: ["Sales & transactions", "Sales performance and payment history"],
  suppliers: ["Suppliers", "Vendor and supply management"],
  accounts: ["Account management", "View and manage user accounts"],
};
var $ = function (i) {
  return document.getElementById(i);
};
function esc(s) {
  return String(s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
}
function status(q) {
  return q === 0
    ? ["out", "Out of stock"]
    : q < 10
      ? ["low", "Low stock"]
      : ["in", "In stock"];
}
function money(n) {
  return (
    "$" +
    n.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}
function chart() {
  var W = 700,
    H = 300,
    l = 44,
    b = 270,
    t = 20,
    x = function (i) {
      return l + (i * (W - l - 10)) / 11;
    },
    y = function (v) {
      return b - (v / 800) * (b - t);
    };
  var d = "M" + x(0) + "," + y(M[0]);
  for (var i = 1; i < M.length; i++) {
    var cx = (x(i - 1) + x(i)) / 2;
    d +=
      " C" +
      cx +
      "," +
      y(M[i - 1]) +
      " " +
      cx +
      "," +
      y(M[i]) +
      " " +
      x(i) +
      "," +
      y(M[i]);
  }
  var s =
    '<svg class="chart" viewBox="0 0 ' +
    W +
    " " +
    H +
    '" role="img" aria-label="Monthly revenue rising from 240k in January to 780k in December"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2563eb" stop-opacity=".38"/><stop offset="1" stop-color="#2563eb" stop-opacity=".02"/></linearGradient></defs>';
  [0, 200, 400, 600, 800].forEach(function (v) {
    s +=
      '<line x1="' +
      l +
      '" x2="' +
      (W - 10) +
      '" y1="' +
      y(v) +
      '" y2="' +
      y(v) +
      '" stroke="currentColor" stroke-opacity=".18" stroke-dasharray="4 4"/><text x="' +
      (l - 8) +
      '" y="' +
      (y(v) + 4) +
      '" text-anchor="end" font-size="12" fill="currentColor" opacity=".7">' +
      (v ? v + "k" : "0k") +
      "</text>";
  });
  s +=
    '<path d="' +
    d +
    " L" +
    x(11) +
    "," +
    b +
    " L" +
    x(0) +
    "," +
    b +
    'Z" fill="url(#g)"/><path d="' +
    d +
    '" fill="none" stroke="#2563eb" stroke-width="3"/>';
  MN.forEach(function (m, i) {
    s +=
      '<text x="' +
      x(i) +
      '" y="292" text-anchor="middle" font-size="12" fill="currentColor" opacity=".7">' +
      m +
      "</text>";
  });
  return s + "</svg>";
}
function dash() {
  var low = P.filter(function (p) {
    return p[4] < 10;
  });
  return (
    '<div class="stats"><div class="stat"><span>Total products</span><b>1,248</b></div><div class="stat"><span>Total sales</span><b>$286,421</b></div><div class="stat"><span>Low stock items</span><b>18</b></div><div class="stat"><span>Total suppliers</span><b>64</b></div></div>' +
    '<div class="two"><div class="panel"><div class="ch"><div><h3>Sales overview</h3><small>Monthly revenue performance</small></div><select aria-label="Period"><option>This year</option><option>Last year</option></select></div><div class="big">$762.4k <span class="delta">↑ 42.2%</span></div>' +
    chart() +
    "</div>" +
    '<div class="panel low"><h3>Low stock</h3><p>Items requiring attention</p><ul>' +
    P.filter(function (p) {
      return p[4] < 10 || p[4] === 0;
    })
      .map(function (p) {
        return "<li>" + esc(p[0]) + "</li>";
      })
      .join("") +
    '</ul><a class="btn" href="#products" style="display:block;text-align:center;text-decoration:none">View inventory</a></div></div>'
  );
}
var pq = "",
  pc = "All categories",
  pp = 1,
  PER = 5;
function prodRows() {
  var q = pq.toLowerCase(),
    L = P.filter(function (p) {
      return (
        (pc === "All categories" || p[2] === pc) &&
        (!q ||
          p[0].toLowerCase().indexOf(q) > -1 ||
          p[1].toLowerCase().indexOf(q) > -1)
      );
    });
  var pages = Math.max(1, Math.ceil(L.length / PER));
  if (pp > pages) pp = pages;
  var sl = L.slice((pp - 1) * PER, pp * PER);
  $("pb").innerHTML = sl.length
    ? sl
        .map(function (p) {
          var s = status(p[4]),
            i = P.indexOf(p);
          return (
            '<tr><td class="pn">' +
            esc(p[0]) +
            "</td><td>" +
            p[1] +
            '</td><td class="m">' +
            p[2] +
            "</td><td><b>" +
            money(p[3]) +
            '</b></td><td class="m r">' +
            p[4] +
            '</td><td class="st ' +
            s[0] +
            '">' +
            s[1] +
            '</td><td style="white-space:nowrap"><button class="ic" data-e="' +
            i +
            '" aria-label="Edit ' +
            esc(p[0]) +
            '">✎</button><button class="ic" data-d="' +
            i +
            '" aria-label="Delete ' +
            esc(p[0]) +
            '">🗑</button></td></tr>'
          );
        })
        .join("")
    : '<tr><td colspan="7" class="empty">No products match. Clear the search or choose another category.</td></tr>';
  $("pi").textContent = L.length
    ? "Showing " +
      ((pp - 1) * PER + 1) +
      "–" +
      ((pp - 1) * PER + sl.length) +
      " of " +
      L.length
    : "Showing 0 of 0";
  $("pv").disabled = pp <= 1;
  $("nx").disabled = pp >= pages;
}
function prods() {
  var cats = ["All categories"].concat(
    P.map(function (p) {
      return p[2];
    }).filter(function (v, i, a) {
      return a.indexOf(v) === i;
    }),
  );
  return (
    '<div class="top"><div><h2>Product management</h2><p class="sub">Manage your catalog, pricing, and inventory levels.</p></div><button class="btn" id="ap">+ &nbsp; Add product</button></div>' +
    '<div class="filters"><input id="q" type="search" placeholder="Search by product name or ID..." aria-label="Search products"><select id="c" aria-label="Category">' +
    cats
      .map(function (c) {
        return "<option>" + c + "</option>";
      })
      .join("") +
    "</select></div>" +
    '<div class="tw"><table><thead><tr><th>PRODUCT</th><th>PRODUCT ID</th><th>CATEGORY</th><th>PRICE</th><th class="r">QUANTITY</th><th>STATUS</th><th></th></tr></thead><tbody id="pb"></tbody></table><div class="pager"><span id="pi"></span><span><button id="pv">‹ Prev</button><button id="nx">Next ›</button></span></div></div>'
  );
}
var tq = "",
  ts = "All statuses";
function saleRows() {
  var q = tq.toLowerCase(),
    L = T.filter(function (t) {
      return (
        (ts === "All statuses" || t[6] === ts) &&
        (!q ||
          t[0].toLowerCase().indexOf(q) > -1 ||
          t[1].toLowerCase().indexOf(q) > -1)
      );
    });
  $("tb").innerHTML = L.length
    ? L.map(function (t) {
        var ini = t[1]
            .split(" ")
            .map(function (w) {
              return w[0];
            })
            .join(""),
          c = t[6] === "Completed" ? "c" : t[6] === "Pending" ? "p" : "x";
        return (
          "<tr><td><b>" +
          t[0] +
          '</b></td><td><div class="cu"><i>' +
          ini +
          "</i>" +
          esc(t[1]) +
          '</div></td><td><span class="chip">' +
          t[2] +
          '</span></td><td class="m">' +
          esc(t[3]) +
          '</td><td class="r"><b>' +
          money(t[4]) +
          '</b></td><td class="m">' +
          esc(t[5]) +
          '</td><td class="tag ' +
          c +
          '">' +
          t[6] +
          '</td><td><button class="ic" data-v2="' +
          t[0] +
          '" aria-label="View ' +
          t[0] +
          '">👁</button></td></tr>'
        );
      }).join("")
    : '<tr><td colspan="8" class="empty">No transactions match those filters.</td></tr>';
}
function sales() {
  return (
    '<div class="top"><div><h2>Sales & transactions</h2><p class="sub">Track payments, review orders, and monitor sales performance.</p></div><button class="btn g" id="ex">Export</button></div>' +
    '<div class="sum"><div class="stat"><span>Total sales</span><b>$286,421.80</b></div><div class="stat"><span>Total transactions</span><b>3,842</b></div></div>' +
    '<div class="filters"><input id="tq" type="search" placeholder="Search customer or transaction ID..." aria-label="Search transactions"><input id="td" type="date" aria-label="Date" style="flex:1 1 150px"><select id="ts" aria-label="Status"><option>All statuses</option><option>Completed</option><option>Pending</option><option>Refunded</option></select></div>' +
    '<div class="tw sales"><table><thead><tr><th>Transaction</th><th>Customer</th><th>Date</th><th>Products</th><th class="r">Amount</th><th>Payment</th><th>Status</th><th>Action</th></tr></thead><tbody id="tb"></tbody></table></div>'
  );
}
var sq = "";
function supRows() {
  var q = sq.toLowerCase(),
    L = S.filter(function (s) {
      return !q || s.join(" ").toLowerCase().indexOf(q) > -1;
    });
  $("sb").innerHTML = L.length
    ? L.map(function (s) {
        var i = S.indexOf(s);
        return (
          '<tr><td class="nm"><b>' +
          esc(s[0]) +
          "</b><span>" +
          s[1] +
          '</span></td><td class="pe">' +
          esc(s[2]) +
          '</td><td class="ct">' +
          esc(s[3]) +
          "<br>" +
          s[4] +
          '</td><td class="ad">' +
          s[5] +
          '</td><td class="pr">' +
          s[6] +
          '</td><td style="white-space:nowrap"><button class="ic" data-se="' +
          i +
          '" aria-label="Edit ' +
          esc(s[0]) +
          '">✎</button><button class="ic" data-sd="' +
          i +
          '" aria-label="Delete ' +
          esc(s[0]) +
          '">🗑</button></td></tr>'
        );
      }).join("")
    : '<tr><td colspan="6" class="empty">No suppliers match your search.</td></tr>';
}
function sups() {
  return (
    '<div class="top"><div><h2>Supplier management</h2><p class="sub">Organize vendor details and supplier relationships.</p></div><button class="btn" id="as">+ &nbsp; Add supplier</button></div>' +
    '<div class="filters"><input id="sq" type="search" placeholder="Search suppliers, contacts, or products..." aria-label="Search suppliers"></div>' +
    '<div class="tw sup"><table><thead><tr><th>Supplier</th><th>Contact person</th><th>Contact details</th><th>Address</th><th>Supplied products</th><th>Actions</th></tr></thead><tbody id="sb"></tbody></table></div>'
  );
}
function accountManagementView() {
  return (
    '<div class="top"><div><h2>Account management</h2><p class="sub">View, edit, or remove user accounts.</p></div></div>' +
    '<form class="filters account-access" id="account-access-form"><label for="admin-password">Admin password</label><input id="admin-password" type="password" autocomplete="current-password" required><button class="btn" type="submit">Load accounts</button></form>' +
    '<div class="tw accounts" id="accounts-list"><p class="empty">Enter the admin password to view user accounts.</p></div>'
  );
}
function renderAccounts(accounts) {
  $("accounts-list").innerHTML = accounts.length
    ? '<table><thead><tr><th>Username</th><th>Created</th><th>Action</th></tr></thead><tbody>' +
      accounts
        .map(function (account) {
          var createdAt = account.createdAt
            ? new Date(account.createdAt).toLocaleDateString()
            : "";
          var action =
            account.username.toLowerCase() === "admin"
              ? '<span class="chip">Administrator</span>'
              : '<div class="account-actions"><button class="ic" type="button" data-edit-user-id="' +
                esc(account.id) +
                '" data-username="' +
                esc(account.username) +
                '" aria-label="Edit user ' +
                esc(account.username) +
                '">Edit</button><button class="ic danger" type="button" data-user-id="' +
                esc(account.id) +
                '" data-username="' +
                esc(account.username) +
                '" aria-label="Delete user ' +
                esc(account.username) +
                '">Delete</button></div>';
          return (
            "<tr><td>" +
            esc(account.username) +
            "</td><td>" +
            esc(createdAt) +
            "</td><td>" +
            action +
            "</td></tr>"
          );
        })
        .join("") +
      "</tbody></table>"
    : '<p class="empty">No user accounts found.</p>';
}
function form(title, fields, vals, cb) {
  $("dt").textContent = title;
  $("df").innerHTML = fields
    .map(function (f, i) {
      return (
        '<label for="f' +
        i +
        '">' +
        f +
        '</label><input id="f' +
        i +
        '" value="' +
        esc(vals[i] || "") +
        '">'
      );
    })
    .join("");
  $("ds").onclick = function () {
    var o = fields.map(function (f, i) {
      return $("f" + i).value.trim();
    });
    if (!o[0]) return;
    // cb may return a Promise (server request); close only when it succeeds
    Promise.resolve(cb(o))
      .then(function () {
        $("dlg").close();
        render();
      })
      .catch(serverDown);
  };
  $("dlg").showModal();
}
function render() {
  var v = (location.hash || "#dashboard").slice(1);
  if (v === "accounts" && !isAdmin) v = "dashboard";
  if (!V[v]) v = "dashboard";
  document.querySelectorAll("nav a").forEach(function (a) {
    a.classList.toggle("on", a.dataset.v === v);
  });
  $("ht").textContent = "Magandang umaga, " + (currentUser || "User");
  $("hs").textContent = V[v][1];
  document.title = "ALALAY – " + V[v][0];
  $("pg").innerHTML = {
    dashboard: dash,
    products: prods,
    sales: sales,
    suppliers: sups,
    accounts: accountManagementView,
  }[v]();
  if (v === "dashboard") {
    document.querySelectorAll("nav a").forEach(function (a) {
      a.classList.toggle("on", a.dataset.v === v);
    });
    $("ht").textContent = "Magandang umaga, " + (currentUser || "User");
    $("hs").textContent = "Here's what's happening with our system today.";
    document.title = "ALALAY – Dashboard";
  }
  if (v === "products") {
    prodRows();
    $("q").value = pq;
    $("c").value = pc;
    $("q").oninput = function (e) {
      pq = e.target.value;
      pp = 1;
      prodRows();
    };
    $("c").onchange = function (e) {
      pc = e.target.value;
      pp = 1;
      prodRows();
    };
    $("pv").onclick = function () {
      pp--;
      prodRows();
    };
    $("nx").onclick = function () {
      pp++;
      prodRows();
    };
    $("ap").onclick = function () {
      form(
        "Add product",
        ["Product name", "Category", "Price (USD)", "Quantity"],
        [],
        function (o) {
          // CREATE
          return api("POST", API_PRODUCTS, productBody(o)).then(loadProducts);
        },
      );
    };
    $("pb").onclick = function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.d !== undefined) {
        if (confirm("Delete this product?")) {
          // DELETE
          api("DELETE", API_PRODUCTS + "/" + P[+b.dataset.d][5])
            .then(loadProducts)
            .then(prodRows)
            .catch(serverDown);
        }
      } else if (b.dataset.e !== undefined) {
        var p = P[+b.dataset.e];
        form(
          "Edit product",
          ["Product name", "Category", "Price (USD)", "Quantity"],
          [p[0], p[2], p[3], p[4]],
          function (o) {
            // UPDATE
            return api(
              "PUT",
              API_PRODUCTS + "/" + p[5],
              productBody(o, p[2]),
            ).then(loadProducts);
          },
        );
      }
    };
  }
  if (v === "sales") {
    saleRows();
    $("tq").oninput = function (e) {
      tq = e.target.value;
      saleRows();
    };
    $("ts").onchange = function (e) {
      ts = e.target.value;
      saleRows();
    };
    $("ex").onclick = function () {
      var csv =
        "Transaction,Customer,Date,Products,Amount,Payment,Status\n" +
        T.map(function (t) {
          return t
            .map(function (c) {
              return '"' + c + '"';
            })
            .join(",");
        }).join("\n");
      alert("Export preview:\n\n" + csv);
    };
    $("tb").onclick = function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      var t = T.filter(function (x) {
        return x[0] === b.dataset.v2;
      })[0];
      alert(
        t[0] +
          "\n" +
          t[1] +
          " · " +
          t[2] +
          "\n" +
          t[3] +
          "\n" +
          money(t[4]) +
          " · " +
          t[5] +
          "\nStatus: " +
          t[6],
      );
    };
  }
  if (v === "suppliers") {
    supRows();
    $("sq").oninput = function (e) {
      sq = e.target.value;
      supRows();
    };
    var f = [
      "Supplier name",
      "Contact person",
      "Email",
      "Phone",
      "Address",
      "Supplied products",
    ];
    $("as").onclick = function () {
      form("Add supplier", f, [], function (o) {
        S.push([
          o[0],
          "SUP-" + String(S.length + 1).padStart(3, "0"),
          o[1],
          o[2],
          o[3],
          o[4],
          o[5],
        ]);
      });
    };
    $("sb").onclick = function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.sd !== undefined) {
        if (confirm("Delete this supplier?")) {
          S.splice(+b.dataset.sd, 1);
          supRows();
        }
      } else if (b.dataset.se !== undefined) {
        var s = S[+b.dataset.se];
        form(
          "Edit supplier",
          f,
          [s[0], s[2], s[3], s[4], s[5], s[6]],
          function (o) {
            s[0] = o[0];
            s[2] = o[1];
            s[3] = o[2];
            s[4] = o[3];
            s[5] = o[4];
            s[6] = o[5];
          },
        );
      }
    };
  }
  if (v === "accounts") {
    $("account-access-form").onsubmit = function (event) {
      event.preventDefault();
      var submitButton = this.querySelector('button[type="submit"]');
      submitButton.disabled = true;
      api("POST", API_ACCOUNTS, {
        adminUsername: currentUser,
        adminPassword: $("admin-password").value,
      })
        .then(function (data) {
          renderAccounts(data.accounts);
          submitButton.disabled = false;
        })
        .catch(function (err) {
          submitButton.disabled = false;
          serverDown(err);
        });
    };
    $("accounts-list").onclick = function (event) {
      var editButton = event.target.closest("[data-edit-user-id]");
      if (editButton) {
        editingAccountId = editButton.dataset.editUserId;
        $("edit-account-username").value = editButton.dataset.username;
        $("edit-account-password").value = "";
        $("account-edit-dialog").showModal();
        $("edit-account-username").focus();
        return;
      }

      var button = event.target.closest("[data-user-id]");
      if (!button) return;
      if (
        !confirm(
          "Delete user " +
            button.dataset.username +
            "? This action cannot be undone.",
        )
      ) {
        return;
      }

      button.disabled = true;
      api(
        "DELETE",
        API_ACCOUNTS + "/" + encodeURIComponent(button.dataset.userId),
        {
          adminUsername: currentUser,
          adminPassword: $("admin-password").value,
        },
      )
        .then(function (data) {
          alert(data.message);
          $("account-access-form").requestSubmit();
        })
        .catch(serverDown);
    };
  }
  window.scrollTo(0, 0);
}
$("dc").onclick = function () {
  $("dlg").close();
};
$("account-button").onclick = function () {
  var menu = $("account-menu");
  menu.hidden = !menu.hidden;
  this.setAttribute("aria-expanded", String(!menu.hidden));
};
function closeAccountMenu() {
  $("account-menu").hidden = true;
  $("account-button").setAttribute("aria-expanded", "false");
}
document.addEventListener("click", function (event) {
  if (
    !$("account-button").contains(event.target) &&
    !$("account-menu").contains(event.target)
  ) {
    closeAccountMenu();
  }
});
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") closeAccountMenu();
});
$("logout-button").onclick = function () {
  localStorage.removeItem("alalay_loggedIn");
  localStorage.removeItem("alalay_user");
  window.location.replace("login.html");
};
$("cancel-account-edit").onclick = function () {
  $("account-edit-dialog").close();
  editingAccountId = null;
};
$("account-edit-form").addEventListener("submit", function (event) {
  event.preventDefault();
  var submitButton = $("save-account-edit");
  submitButton.disabled = true;
  api(
    "PUT",
    API_ACCOUNTS + "/" + encodeURIComponent(editingAccountId),
    {
      adminUsername: currentUser,
      adminPassword: $("admin-password").value,
      username: $("edit-account-username").value.trim(),
      newPassword: $("edit-account-password").value,
    },
  )
    .then(function (data) {
      $("account-edit-dialog").close();
      editingAccountId = null;
      alert(data.message);
      $("account-access-form").requestSubmit();
      submitButton.disabled = false;
    })
    .catch(function (err) {
      submitButton.disabled = false;
      serverDown(err);
    });
});
$("gs").onclick = function () {
  var v = (location.hash || "#dashboard").slice(1);
  var el = document.querySelector("#q,#tq,#sq");
  if (el) el.focus();
  else location.hash = "#products";
};
window.addEventListener("hashchange", render);
render();

loadProducts().then(render).catch(serverDown);
