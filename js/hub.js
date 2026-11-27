/* hub.js — 사건 파일 허브: 카드 목록 · 내 최고 등급 배지 · 진행률 */
(function () {
  "use strict";
  var KEY = "det3min.best.v1";
  var IDX = window.CASE_INDEX || {};
  var ORDER = window.CASE_ORDER || Object.keys(IDX);

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; }
  }
  function mmss(ms) {
    ms = Math.max(0, ms || 0);
    var t = Math.ceil(ms / 1000), m = Math.floor(t / 60), s = t % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }
  function stars(n) {
    var s = "";
    for (var i = 1; i <= 3; i++) s += i <= n ? "★" : "☆";
    return s;
  }
  function label(g) {
    return g === "S" ? "완벽한 수사" : g === "A" ? "사건 해결" : g === "B" ? "증거 부족" : "미해결";
  }
  function solved(rec) { return rec && rec.grade && rec.grade !== "F"; }

  var best = load();
  var grid = document.getElementById("caseGrid");
  var solvedCount = 0;

  var html = ORDER.map(function (id) {
    var c = IDX[id] || {};
    var rec = best[id];
    if (solved(rec)) solvedCount++;
    var stamp = rec
      ? '<div class="cc-stamp ' + rec.grade + '"><div>' + rec.grade + "<small>RANK</small></div></div>"
      : "";
    var bestLine = rec
      ? '<b class="' + (solved(rec) ? "cleared" : "") + '">' + (solved(rec) ? "최고 " : "") + rec.grade +
        " · " + mmss(rec.ms) + "</b>"
      : "<b>첫 수사 대기</b>";
    return '<a class="case-card" href="' + c.href + '" style="--accent:' + c.accent + '">' +
      stamp +
      '<div class="cc-top"><span class="cc-no">' + c.noLabel + "</span>" +
        '<span class="cc-diff"><span class="stars">' + stars(c.stars) + "</span>" + c.diff + "</span></div>" +
      '<h3 class="cc-title">' + c.title + "</h3>" +
      '<p class="cc-sum">' + c.summary + "</p>" +
      '<div class="cc-foot"><div class="cc-meta"><span>' + c.place + " · 3분 · 심문 5회</span>" +
        '<span class="cc-best' + (solved(rec) ? " cleared" : "") + '">' + bestLine + "</span></div>" +
        '<span class="cc-go">수사 시작 <span aria-hidden="true">→</span></span>' +
      "</div></a>";
  }).join("");
  if (grid) grid.innerHTML = html;

  /* 진행률 */
  var total = ORDER.length;
  var pct = Math.round((solvedCount / total) * 100);
  var fill = document.getElementById("pbFill");
  var count = document.getElementById("pbCount");
  if (fill) fill.style.width = pct + "%";
  if (count) count.innerHTML = solvedCount + '<span>/' + total + " 사건 해결</span>";

  /* 이어서 수사 CTA */
  var next = ORDER.filter(function (id) { return !solved(best[id]); })[0] || ORDER[0];
  var cta = document.getElementById("ctaMain");
  if (cta && IDX[next]) {
    cta.href = IDX[next].href;
    cta.innerHTML = (solvedCount === 0 ? "EP.01부터 수사 시작" : solvedCount === total ? "다시 처음부터 수사" : "이어서 수사 · EP." + IDX[next].no) +
      ' <span aria-hidden="true">→</span>';
  }

  /* 전체 클리어 배너 */
  var banner = document.getElementById("clearBanner");
  if (banner && solvedCount === total) banner.hidden = false;
})();
