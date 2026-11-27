// Black Friday Real Deal Finder: search, filters, sort and deal detail.
// Pure client-side logic. No network requests: every deal lives in data.js.
(function () {
  "use strict";

  var deals = window.DEALS || [];
  var state = { q: "", category: "All", store: "All", minOff: 0, sort: "biggest" };

  function money(n) {
    return "$" + n.toFixed(2).replace(/\.00$/, "");
  }

  function pct(d) {
    return Math.round((1 - d.salePrice / d.regularPrice) * 100);
  }

  function saved(d) {
    return d.regularPrice - d.salePrice;
  }

  function verdictClass(v) {
    if (v === "Real deal") return "v-real";
    if (v === "Good deal") return "v-good";
    return "v-bundle";
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function dealCard(d) {
    var p = pct(d);
    return (
      '<article class="card" data-id="' + esc(d.id) + '">' +
      '<a class="card-link" href="#/deal/' + esc(d.id) + '">' +
      '<div class="thumb thumb-' + esc(d.category.toLowerCase().replace(/[^a-z]+/g, "-")) + '">' +
      '<span class="thumb-pct">-' + p + '%</span>' +
      '<span class="thumb-cat">' + esc(d.category) + '</span>' +
      "</div>" +
      '<div class="card-body">' +
      '<span class="verdict ' + verdictClass(d.verdict) + '">' + esc(d.verdict) + '</span>' +
      '<h3>' + esc(d.product) + '</h3>' +
      '<p class="store">' + esc(d.store) + '</p>' +
      '<p class="prices"><span class="sale">' + money(d.salePrice) + '</span> ' +
      '<span class="regular">' + money(d.regularPrice) + '</span> ' +
      '<span class="save">save ' + money(saved(d)) + '</span></p>' +
      '<p class="checked">Checked ' + esc(d.checked) + '</p>' +
      "</div></a></article>"
    );
  }

  function filtered() {
    var q = state.q.trim().toLowerCase();
    var list = deals.filter(function (d) {
      if (state.category !== "All" && d.category !== state.category) return false;
      if (state.store !== "All" && d.store !== state.store) return false;
      if (pct(d) < state.minOff) return false;
      if (q && (d.product + " " + d.store + " " + d.category + " " + d.blurb).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    if (state.sort === "biggest") list.sort(function (a, b) { return pct(b) - pct(a); });
    else if (state.sort === "saving") list.sort(function (a, b) { return saved(b) - saved(a); });
    else if (state.sort === "price-low") list.sort(function (a, b) { return a.salePrice - b.salePrice; });
    else if (state.sort === "price-high") list.sort(function (a, b) { return b.salePrice - a.salePrice; });
    return list;
  }

  function renderStats() {
    var total = deals.reduce(function (s, d) { return s + saved(d); }, 0);
    var best = deals.reduce(function (m, d) { return pct(d) > pct(m) ? d : m; }, deals[0]);
    var stores = {};
    deals.forEach(function (d) { stores[d.store] = true; });
    document.getElementById("stat-deals").textContent = deals.length;
    document.getElementById("stat-saved").textContent = money(total);
    document.getElementById("stat-best").textContent = "-" + pct(best) + "%";
    document.getElementById("stat-stores").textContent = Object.keys(stores).length;
  }

  function renderChips() {
    var cats = ["All"];
    var stores = ["All"];
    deals.forEach(function (d) {
      if (cats.indexOf(d.category) === -1) cats.push(d.category);
      if (stores.indexOf(d.store) === -1) stores.push(d.store);
    });
    document.getElementById("cat-chips").innerHTML = cats.map(function (c) {
      return '<button type="button" class="chip' + (state.category === c ? " on" : "") + '" data-cat="' + esc(c) + '">' + esc(c) + "</button>";
    }).join("");
    document.getElementById("store-chips").innerHTML = stores.map(function (s) {
      return '<button type="button" class="chip' + (state.store === s ? " on" : "") + '" data-store="' + esc(s) + '">' + esc(s) + "</button>";
    }).join("");
  }

  function renderList() {
    var list = filtered();
    var grid = document.getElementById("grid");
    var count = document.getElementById("count");
    if (!list.length) {
      grid.innerHTML = '<p class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</p>';
    } else {
      grid.innerHTML = list.map(dealCard).join("");
    }
    count.textContent = list.length + " of " + deals.length + " deals";
  }

  function renderDetail(id) {
    var d = null;
    deals.forEach(function (x) { if (x.id === id) d = x; });
    var listView = document.getElementById("list-view");
    var detailView = document.getElementById("detail-view");
    if (!d) {
      detailView.innerHTML = "";
      detailView.hidden = true;
      listView.hidden = false;
      return;
    }
    var p = pct(d);
    listView.hidden = true;
    detailView.hidden = false;
    detailView.innerHTML =
      '<p class="back"><a href="#/">&larr; All deals</a></p>' +
      '<article class="detail">' +
      '<div class="thumb thumb-' + esc(d.category.toLowerCase().replace(/[^a-z]+/g, "-")) + ' thumb-big">' +
      '<span class="thumb-pct">-' + p + '%</span>' +
      '<span class="thumb-cat">' + esc(d.category) + '</span></div>' +
      '<div class="detail-body">' +
      '<span class="verdict ' + verdictClass(d.verdict) + '">' + esc(d.verdict) + '</span>' +
      "<h2>" + esc(d.product) + "</h2>" +
      '<p class="detail-store">Sold by <strong>' + esc(d.store) + '</strong></p>' +
      '<p class="detail-blurb">' + esc(d.blurb) + "</p>" +
      '<p class="prices prices-big"><span class="sale">' + money(d.salePrice) + '</span> ' +
      '<span class="regular">' + money(d.regularPrice) + '</span> ' +
      '<span class="save">you save ' + money(saved(d)) + " (" + p + '%)</span></p>' +
      '<p class="checked">Price checked ' + esc(d.checked) + "</p>" +
      '<h3>Why this is a ' + esc(d.verdict.toLowerCase()) + "</h3>" +
      '<p class="why">' + esc(d.verdictNote) + "</p>" +
      '<p class="source">Verified via ' + esc(d.sourceName) + ': <a href="' + esc(d.sourceUrl) + '" target="_blank" rel="noopener">read the report</a></p>' +
      '<p><a class="buy" href="' + esc(d.storeUrl) + '" target="_blank" rel="noopener">View at ' + esc(d.store) + " &rarr;</a></p>" +
      '<p class="fine">Prices move fast on Black Friday. The store page has the final price; this page only records what the store charged when we checked.</p>' +
      "</div></article>";
    window.scrollTo(0, 0);
  }

  function route() {
    var m = window.location.hash.match(/^#\/deal\/([\w-]+)$/);
    if (m) renderDetail(m[1]);
    else {
      document.getElementById("detail-view").hidden = true;
      document.getElementById("detail-view").innerHTML = "";
      document.getElementById("list-view").hidden = false;
    }
  }

  function bind() {
    document.getElementById("search").addEventListener("input", function (e) {
      state.q = e.target.value;
      renderList();
    });
    document.getElementById("cat-chips").addEventListener("click", function (e) {
      var b = e.target.closest("[data-cat]");
      if (!b) return;
      state.category = b.getAttribute("data-cat");
      renderChips();
      renderList();
    });
    document.getElementById("store-chips").addEventListener("click", function (e) {
      var b = e.target.closest("[data-store]");
      if (!b) return;
      state.store = b.getAttribute("data-store");
      renderChips();
      renderList();
    });
    document.getElementById("min-off").addEventListener("change", function (e) {
      state.minOff = parseInt(e.target.value, 10) || 0;
      renderList();
    });
    document.getElementById("sort").addEventListener("change", function (e) {
      state.sort = e.target.value;
      renderList();
    });
    document.getElementById("clear").addEventListener("click", function () {
      state = { q: "", category: "All", store: "All", minOff: 0, sort: "biggest" };
      document.getElementById("search").value = "";
      document.getElementById("min-off").value = "0";
      document.getElementById("sort").value = "biggest";
      renderChips();
      renderList();
    });
    window.addEventListener("hashchange", route);
  }

  function init() {
    document.getElementById("checked-note").textContent = window.CHECKED_NOTE;
    var rules = document.getElementById("verdict-rules");
    rules.innerHTML = (window.VERDICT_RULES || []).map(function (r) {
      return '<li><strong>' + esc(r.badge) + ":</strong> " + esc(r.rule) + "</li>";
    }).join("");
    renderStats();
    renderChips();
    renderList();
    bind();
    route();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
