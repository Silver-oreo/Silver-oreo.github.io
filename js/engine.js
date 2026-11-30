/* ===========================================================
   engine.js — 3분 컷 심문실 게임 엔진
   각 사건 페이지의 window.EPISODE 데이터를 읽어 화면을 구성합니다.
   =========================================================== */
(function () {
  "use strict";

  var EP = window.EPISODE;
  if (!EP) return;

  window.__errors = [];
  window.addEventListener("error", function (e) { window.__errors.push(String(e.message)); });
  window.addEventListener("unhandledrejection", function (e) { window.__errors.push("rejection: " + String(e.reason)); });

  var LIMIT = 180000;
  var CHANCES = 5;
  var BEST_KEY = "det3min.best.v1";

  var $ = function (id) { return document.getElementById(id); };
  var SVG = window.PORTRAIT;

  /* ---------- 내 기록 ---------- */
  function loadBest() {
    try { return JSON.parse(localStorage.getItem(BEST_KEY) || "{}") || {}; } catch (e) { return {}; }
  }
  function saveBest(rec) {
    var all = loadBest();
    var RANK = { F: 1, B: 2, A: 3, S: 4 };
    var prev = all[EP.id];
    var better = !prev || (RANK[rec.grade] || 0) > (RANK[prev.grade] || 0) ||
      ((RANK[rec.grade] || 0) === (RANK[prev.grade] || 0) && rec.ms < prev.ms);
    if (better) {
      all[EP.id] = rec;
      try { localStorage.setItem(BEST_KEY, JSON.stringify(all)); } catch (e) { /* 무시 */ }
    }
    return better ? (!prev ? "first" : "record") : "kept";
  }

  /* ---------- 상태 ---------- */
  var state = {
    started: false, ended: false,
    deadline: 0, timeLeft: LIMIT,
    chances: CHANCES, wrong: 0, hits: 0,
    active: EP.suspects[0].id,
    selected: null,
    evidence: {},
    tried: {},
    lastLine: {},
    log: [],
    selCulprit: null, selEvidence: null,
    tickId: null
  };

  var el = {
    timer: $("timer"), pips: $("pips"), chanceNum: $("chanceNum"), caseState: $("caseState"),
    tabs: $("tabs"), portrait: $("portrait"), stmt: $("stmt"), stmtLbl: $("stmtLbl"),
    clues: $("clues"), press: $("press"), log: $("log"), toast: $("toast"),
    accSheet: $("accSheet"), endSheet: $("endSheet"), endPanel: $("endPanel")
  };

  function suspect(id) {
    for (var i = 0; i < EP.suspects.length; i++) if (EP.suspects[i].id === id) return EP.suspects[i];
    return null;
  }
  function clueAt(id) {
    for (var i = 0; i < EP.clues.length; i++) if (EP.clues[i].id === id) return EP.clues[i];
    return null;
  }
  function avatar(s, suffix, extraClass) {
    return '<span class="' + (extraClass || "av") + '">' + SVG(s.portrait, EP.id + "-" + s.id + "-" + suffix) + "</span>";
  }

  /* ---------- 브리핑 ---------- */
  function renderBrief() {
    var b = EP.brief;
    var meta = b.meta.map(function (m) { return "<div><span>" + m[0] + "</span>" + m[1] + "</div>"; }).join("");
    var tl = b.timeline.map(function (t) { return "<li><b>" + t[0] + "</b>" + t[1] + "</li>"; }).join("");
    var mini = EP.suspects.map(function (s) {
      return '<div class="mini">' + avatar(s, "mini", "face") +
        "<b>" + s.name + "</b><span>" + s.short + "</span></div>";
    }).join("");

    $("brief").innerHTML =
      '<div class="file">' +
        '<div class="row1"><span class="tag">' + b.tag + '</span><span class="tag red">미제 · 03:00 제한</span></div>' +
        "<h2>" + b.head + "</h2>" +
        '<div class="sub">' + b.sub + "</div>" +
        '<p class="body">' + b.body + "</p>" +
        '<div class="meta">' + meta + "</div>" +
        '<ul class="tl">' + tl + "</ul>" +
      "</div>" +
      '<div class="sec-title">용의자 3인</div>' +
      '<div class="suspects-mini">' + mini + "</div>" +
      '<div class="rulebox"><b>수사 규칙</b> — ' + EP.rule + "</div>" +
      bestLine() +
      '<div class="start-wrap"><button class="btn primary" id="startBtn" type="button">🔦 심문 시작 <span style="font-weight:700;font-size:12px;opacity:.7">(03:00)</span></button></div>';

    $("startBtn").addEventListener("click", startGame);
  }

  function bestLine() {
    var best = loadBest()[EP.id];
    if (!best) return '<div class="bestline"><span class="bs">MY RECORD</span> 아직 수사 기록이 없습니다 — 첫 기록을 세워 보세요.</div>';
    return '<div class="bestline"><span class="bs">MY BEST</span>' +
      '<span class="b-grade" style="color:' + gradeColor(best.grade) + '">' + best.grade + "</span>" +
      "<span>최고 등급 <b>" + gradeLabel(best.grade) + "</b> · " + mmss(best.ms) + " · 오답 " + best.wrong + "회</span></div>";
  }
  function gradeColor(g) {
    return g === "S" ? "#ffd166" : g === "A" ? "#5fe0a6" : g === "B" ? "#7fb3ff" : "#ff7588";
  }
  function gradeLabel(g) {
    return g === "S" ? "완벽한 수사" : g === "A" ? "사건 해결" : g === "B" ? "증거 부족" : "미해결";
  }

  /* ---------- HUD ---------- */
  function mmss(ms) {
    ms = Math.max(0, ms);
    var total = Math.ceil(ms / 1000);
    var m = Math.floor(total / 60), s = total % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }
  function renderHUD() {
    el.timer.textContent = mmss(state.timeLeft);
    el.timer.classList.toggle("danger", state.started && !state.ended && state.timeLeft <= 30000);
    var html = "";
    for (var i = 0; i < CHANCES; i++) html += '<span class="pip ' + (i < state.chances ? "on" : "off") + '"></span>';
    el.pips.innerHTML = html;
    el.chanceNum.textContent = state.chances + "회";
    if (!state.started) el.caseState.textContent = "STANDBY";
    else if (state.ended) el.caseState.textContent = "CASE CLOSED";
    else el.caseState.textContent = "INTERROGATION";
  }

  /* ---------- 탭 / 인물 패널 ---------- */
  function renderTabs() {
    var html = EP.suspects.map(function (s) {
      var cracked = state.lastLine[s.id] && state.lastLine[s.id].fresh;
      return '<button class="tab' + (state.active === s.id ? " active" : "") + (cracked ? " cracked" : "") +
        '" data-id="' + s.id + '" type="button" aria-label="' + s.name + ' 심문">' +
        (cracked ? '<span class="crack">⚡</span>' : "") +
        avatar(s, "tab") +
        '<span class="nm">' + s.name + "</span></button>";
    }).join("");
    el.tabs.innerHTML = html;
    Array.prototype.forEach.call(el.tabs.querySelectorAll(".tab"), function (b) {
      b.addEventListener("click", function () { setSuspect(b.getAttribute("data-id")); });
    });
  }

  function renderPanel() {
    var s = suspect(state.active);
    el.portrait.innerHTML = SVG(s.portrait, EP.id + "-" + s.id + "-panel") +
      '<div class="case-no">SUSPECT ' + (EP.suspects.indexOf(s) + 1) + "/3</div>" +
      '<div class="who"><b>' + s.name + "</b><span>" + s.role + "</span></div>";
    var fresh = state.lastLine[s.id];
    el.stmt.textContent = fresh ? fresh.text : s.statement;
    el.stmt.className = fresh ? "fresh" : "";
    el.stmtLbl.textContent = fresh ? "방금 진술 · " + (fresh.hit ? "모순 발견" : "반응 없음") : "초기 진술";
  }

  function setSuspect(id) {
    if (!state.started || state.ended) return;
    state.active = id;
    renderTabs(); renderPanel(); renderClues(); renderPress();
  }

  /* ---------- 단서 ---------- */
  function renderClues() {
    var html = EP.clues.map(function (c) {
      var key = state.active + ":" + c.id;
      var tried = state.tried[key];
      var badge = tried === "hit" ? '<span class="badge hit">모순</span>' :
        tried === "miss" ? '<span class="badge miss">반응없음</span>' : "";
      return '<button class="clue' + (state.selected === c.id ? " sel" : "") + '" data-id="' + c.id + '" type="button">' +
        '<span class="ic">' + c.icon + "</span>" +
        '<span class="tx"><span class="tt">' + c.title + '</span><span class="dd">' + c.desc + "</span></span>" +
        badge + "</button>";
    }).join("");
    el.clues.innerHTML = html;
    Array.prototype.forEach.call(el.clues.querySelectorAll(".clue"), function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-id");
        state.selected = (state.selected === id) ? null : id;
        renderClues(); renderPress();
      });
    });
  }

  function renderPress() {
    var s = suspect(state.active);
    var c = state.selected ? clueAt(state.selected) : null;
    if (!state.started) { el.press.textContent = "심문을 시작하세요"; el.press.disabled = true; return; }
    if (state.chances <= 0) { el.press.textContent = "심문 기회를 모두 사용했습니다"; el.press.disabled = true; return; }
    if (!c) { el.press.textContent = "단서를 선택하세요"; el.press.disabled = true; return; }
    if (state.tried[state.active + ":" + c.id]) {
      el.press.textContent = "이미 심문한 조합입니다";
      el.press.disabled = true;
      return;
    }
    el.press.disabled = false;
    el.press.innerHTML = "🔦 " + s.name + "에게 들이대기<span class='sub'> · " + c.title + "</span>";
  }

  /* ---------- 로그 ---------- */
  function addLog(type, who, text, extra) {
    state.log.push({ type: type, who: who, text: text, extra: extra });
    renderLog();
  }
  function renderLog() {
    el.log.innerHTML = state.log.map(function (m) {
      if (m.type === "ev") return '<div class="msg ev"><span class="spk">EVIDENCE</span><b>' + m.text + "</b> — " + (m.extra || "") + "</div>";
      if (m.type === "sys") return '<div class="msg sys"><span class="spk">SYSTEM</span>' + m.text + "</div>";
      if (m.type === "me") return '<div class="msg me"><span class="spk">YOU</span>' + m.text + "</div>";
      return '<div class="msg them"><span class="spk">' + m.who + "</span>" + m.text + "</div>";
    }).join("");
    el.log.scrollTop = el.log.scrollHeight;
  }

  /* ---------- 심문 ---------- */
  function press() {
    if (!state.started || state.ended) return;
    if (state.chances <= 0) { toast("심문 기회를 모두 사용했습니다"); return; }
    if (!state.selected) { toast("먼저 단서를 선택하세요"); return; }
    var key = state.active + ":" + state.selected;
    if (state.tried[key]) { toast("이미 심문한 조합입니다"); return; }

    var s = suspect(state.active);
    var c = clueAt(state.selected);
    var hit = EP.hits[key];
    var missLine = EP.misses[key];

    if (!hit && !missLine) return;

    addLog("me", "YOU", "[" + c.title + "] 이걸 설명해 보세요.");

    if (hit) {
      state.tried[key] = "hit";
      state.hits++;
      state.lastLine[s.id] = { text: hit.line, hit: true, fresh: true };
      addLog("them", s.name, hit.line);
      var ev = EP.evidence[hit.ev];
      if (ev && !state.evidence[hit.ev]) {
        state.evidence[hit.ev] = true;
        addLog("ev", "EVIDENCE", ev.title, ev.desc);
        toast("새 증거 확보 · " + ev.title);
      } else {
        toast("모순 발견! 증거가 정리됐습니다");
      }
    } else {
      state.tried[key] = "miss";
      state.chances--;
      state.wrong++;
      state.lastLine[s.id] = { text: missLine, hit: false, fresh: false };
      addLog("them", s.name, missLine);
      addLog("sys", "SYSTEM", "엉뚱한 조합이었습니다. 심문 기회 1회 소모 (" + state.chances + "회 남음)");
      toast("반응이 없습니다 · 기회 1회 소모");
    }

    state.selected = null;
    renderHUD(); renderTabs(); renderPanel(); renderClues(); renderPress();
    if (state.hits >= 3) addLog("sys", "SYSTEM", "증거가 충분합니다. 범인을 지목할 수 있습니다.");
  }

  /* ---------- 지목 ---------- */
  function openAccuse() {
    if (!state.started || state.ended) return;
    hideToast();
    state.selCulprit = null;
    state.selEvidence = null;
    buildAccuse();
    el.accSheet.classList.add("on");
  }

  function buildAccuse() {
    $("culpritOpts").innerHTML = EP.suspects.map(function (s) {
      return '<button class="opt' + (state.selCulprit === s.id ? " sel" : "") + '" data-c="' + s.id + '" type="button">' +
        avatar(s, "opt") +
        "<span><span class=\"nm\">" + s.name + "</span><span class=\"ro\">" + s.role + "</span></span>" +
        '<span class="rd"></span></button>';
    }).join("");

    var evIds = Object.keys(EP.evidence);
    var eh = evIds.map(function (k) {
      var e = EP.evidence[k], got = !!state.evidence[k];
      return '<button class="opt' + (state.selEvidence === k ? " sel" : "") + (got ? "" : " lock") + '" data-e="' + k + '" type="button">' +
        '<span class="ico">' + (got ? e.icon : "🔒") + "</span>" +
        "<span><span class=\"tt\">" + (got ? e.title : "미확보 증거") + "</span>" +
        '<span class="dd">' + (got ? e.desc : "아직 확보하지 못한 증거입니다") + "</span></span>" +
        (got ? '<span class="rd"></span>' : '<span class="lk">잠김</span>') + "</button>";
    }).join("");
    eh += '<button class="opt' + (state.selEvidence === "none" ? " sel" : "") + '" data-e="none" type="button">' +
      '<span class="ico">—</span><span><span class="tt">증거 없이 지목한다</span>' +
      '<span class="dd">확보한 증거를 제시하지 않고 이름만 대는 것</span></span>' +
      '<span class="rd"></span></button>';
    $("evidenceOpts").innerHTML = eh;

    Array.prototype.forEach.call($("culpritOpts").querySelectorAll(".opt"), function (b) {
      b.addEventListener("click", function () {
        state.selCulprit = b.getAttribute("data-c"); buildAccuse();
      });
    });
    Array.prototype.forEach.call($("evidenceOpts").querySelectorAll(".opt"), function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-e");
        if (k !== "none" && !state.evidence[k]) { toast("확보하지 못한 증거입니다"); return; }
        state.selEvidence = (state.selEvidence === k) ? null : k;
        buildAccuse();
      });
    });
  }

  function confirmAccuse() {
    if (!state.selCulprit) { toast("범인을 선택하세요"); return; }
    if (!state.selEvidence) { toast("결정적 증거를 선택하세요"); return; }
    el.accSheet.classList.remove("on");
    finish("accuse");
  }

  /* ---------- 결과 ---------- */
  function computeGrade() {
    if (state.selCulprit !== EP.culprit) return "F";
    if (state.selEvidence !== EP.decisive) return "B";
    if (state.wrong === 0 && state.timeLeft >= 60000) return "S";
    if (state.wrong <= 1 && state.timeLeft >= 20000) return "A";
    return "B";
  }

  function finish(reason) {
    if (state.ended) return;
    state.ended = true;
    if (state.tickId) { clearInterval(state.tickId); state.tickId = null; }

    var elapsed = LIMIT - Math.max(0, state.timeLeft);
    var culprit = state.selCulprit ? suspect(state.selCulprit) : null;
    var grade, verdict, title, sub;

    if (reason === "timeout") {
      grade = "F"; verdict = "TIME OVER"; title = "시간 초과";
      sub = EP.ending.timeoutSub;
    } else if (!culprit) {
      grade = "F"; verdict = "CASE OPEN"; title = "사건 미해결";
      sub = "범인을 지목하지 않았습니다.";
    } else if (state.selCulprit !== EP.culprit) {
      grade = "F"; verdict = "WRONG MAN"; title = "사건 미해결";
      sub = culprit.name + EP.ending.wrongSub;
    } else if (state.selEvidence !== EP.decisive) {
      grade = "B"; verdict = "CASE CLOSED"; title = "사건 해결 · 증거 부족";
      sub = EP.ending.weakSub;
    } else {
      grade = computeGrade();
      verdict = "CASE CLOSED";
      title = grade === "S" ? "완벽한 3분 수사" : grade === "A" ? "사건 해결" : "사건 해결 · 시간 초과 직전";
      sub = EP.ending.solvedSub;
    }

    var result = { grade: grade, ms: elapsed, wrong: state.wrong, at: Date.now() };
    var recordState = saveBest(result);

    var ev = state.selEvidence && state.selEvidence !== "none" ? EP.evidence[state.selEvidence] : null;
    var evBlock = ev
      ? '<div class="block"><div class="bt">결정적 증거</div><div class="ev-row"><span class="ico">' + ev.icon + "</span><div class=\"txt\"><b>" + ev.title + "</b><span>" + ev.desc + "</span></div></div></div>"
      : '<div class="block"><div class="bt">결정적 증거</div><div class="big" style="color:#8ea2b8">제시하지 못함</div></div>';

    var culpritBlock = culprit
      ? '<div class="block"><div class="bt">지목한 범인</div><div class="big">' + culprit.name +
        ' <span>' + culprit.role + "</span></div><div class=\"sm\">" + culprit.note + "</div></div>"
      : '<div class="block"><div class="bt">지목한 범인</div><div class="big" style="color:#8ea2b8">없음</div></div>';

    var truthBlock = '<div class="block"><div class="bt">사건의 진상</div><ul>' +
      EP.truth.map(function (t) { return "<li>" + t + "</li>"; }).join("") +
      "</ul></div>";

    var recordNote = recordState === "record"
      ? '<div class="sm" style="color:#ffd463;font-size:9.5px;text-align:center;margin-top:6px">🏅 내 최고 기록을 갱신했습니다</div>'
      : recordState === "first"
        ? '<div class="sm" style="color:#7fb3ff;font-size:9.5px;text-align:center;margin-top:6px">첫 수사 기록을 저장했습니다</div>'
        : "";

    var nextHtml;
    if (EP.next) {
      var nx = window.CASE_INDEX && window.CASE_INDEX[EP.next];
      nextHtml = '<div class="next"><div class="tx"><b>' + (nx ? nx.noLabel + " " + nx.title : "다음 사건") +
        "</b><span>다음 사건 · 3분 · 심문 기회 5회</span></div>" +
        '<a href="' + EP.next + '.html">다음 사건 →</a></div>';
    } else {
      var KO_NUM = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열"];
      var total = (window.CASE_ORDER && window.CASE_ORDER.length) || 6;
      nextHtml = '<div class="next"><div class="tx"><b>시리즈 완결 — ' + (KO_NUM[total] || total) + ' 사건을 모두 지나왔습니다</b>' +
        "<span>사건 파일로 돌아가 기록을 확인하세요</span></div>" +
        '<a href="../index.html">사건 파일 →</a></div>';
    }

    el.endPanel.innerHTML =
      '<div class="end-head">' +
        '<div class="verdict ' + (grade === "F" ? "open" : "closed") + '">' + verdict + "</div>" +
        '<div class="grade-wrap"><div class="stamp ' + grade + '"><div><div class="g">' + grade + '</div><div class="t">RANK</div></div></div>' +
        '<div><div class="end-title">' + title + '</div><div class="end-sub">' + sub + "</div></div></div>" +
      "</div>" +
      '<div class="chips">' +
        '<div class="chip"><div class="v">' + mmss(elapsed) + '</div><div class="k">소요 시간</div></div>' +
        '<div class="chip"><div class="v">' + state.wrong + '회</div><div class="k">오답 심문</div></div>' +
        '<div class="chip"><div class="v">' + state.chances + "/" + CHANCES + '</div><div class="k">남은 기회</div></div>' +
      "</div>" +
      recordNote +
      culpritBlock + evBlock + truthBlock + nextHtml +
      '<div class="sheet-actions" style="margin-top:12px">' +
        '<button class="btn dark sm" id="copyBtn" type="button">📋 결과 복사</button>' +
        '<button class="btn primary sm" id="againBtn" type="button">다시 수사</button>' +
      "</div>" +
      '<div style="text-align:center;margin-top:8px"><a href="../index.html" style="font-size:10px;color:#7d90a6">← 사건 파일로</a></div>' +
      '<div class="end-foot">3분 컷 심문실 · EP.' + EP.no + " · " + EP.title + "</div>";

    el.endSheet.classList.add("on");
    hideToast();
    renderHUD();

    $("copyBtn").addEventListener("click", function () { copyResult(grade, culprit, ev, elapsed, title); });
    $("againBtn").addEventListener("click", function () {
      el.endSheet.classList.remove("on");
      resetGame();
    });
  }

  function copyResult(grade, culprit, ev, elapsed, title) {
    var lines = [
      "🕵️ 3분 컷 심문실 — EP." + EP.no + " " + EP.title,
      "결과: " + title + " (" + grade + " 등급)",
      "범인: " + (culprit ? culprit.name + " (" + culprit.role + ")" : "지목 실패"),
      "결정적 증거: " + (ev ? ev.title : "없음"),
      "소요 시간: " + mmss(elapsed) + " · 오답 심문 " + state.wrong + "회",
      "#3분추리 #심문실 #범인은누구"
    ];
    var text = lines.join("\n");
    function done() { toast("결과를 복사했어요"); }
    function fail() { toast("복사가 막혔어요. 길게 눌러 복사해 주세요"); }
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        var ok = document.execCommand("copy");
        ta.remove();
        ok ? done() : fail();
      } catch (e) { fail(); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else fallback();
  }

  /* ---------- 타이머 ---------- */
  function tick() {
    if (!state.started || state.ended) return;
    state.timeLeft = Math.max(0, state.deadline - Date.now());
    renderHUD();
    if (state.timeLeft <= 0) { state.timeLeft = 0; finish("timeout"); }
  }

  function startGame() {
    if (state.started) return;
    state.started = true;
    state.deadline = Date.now() + LIMIT;
    state.timeLeft = LIMIT;
    $("viewBrief").classList.remove("on");
    $("viewInterro").classList.add("on");
    addLog("sys", "SYSTEM", "심문을 시작합니다. 3분 안에 범인과 결정적 증거를 지목하세요.");
    addLog("sys", "SYSTEM", "단서를 골라 용의자에게 들이대면, 모순이 있으면 튀어나옵니다. 오답이면 기회 1회 소모.");
    renderHUD(); renderTabs(); renderPanel(); renderClues(); renderPress();
    state.tickId = setInterval(tick, 200);
  }

  function resetGame() {
    if (state.tickId) { clearInterval(state.tickId); state.tickId = null; }
    state.started = false; state.ended = false;
    state.deadline = 0; state.timeLeft = LIMIT;
    state.chances = CHANCES; state.wrong = 0; state.hits = 0;
    state.active = EP.suspects[0].id; state.selected = null;
    state.evidence = {}; state.tried = {}; state.lastLine = {}; state.log = [];
    state.selCulprit = null; state.selEvidence = null;
    el.accSheet.classList.remove("on"); el.endSheet.classList.remove("on");
    $("viewInterro").classList.remove("on");
    $("viewBrief").classList.add("on");
    el.log.innerHTML = "";
    renderBrief();
    renderHUD(); renderPress();
  }

  /* ---------- 토스트 ---------- */
  var toastTimer = null;
  function hideToast() {
    clearTimeout(toastTimer);
    el.toast.classList.remove("on");
  }
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.classList.remove("on"); }, 2100);
  }

  /* ---------- 사건 아래 읽을거리 ---------- */
  function renderEssay() {
    var box = $("essay");
    if (!box || !EP.essay) return;
    var e = EP.essay;
    var html = '<div class="eyebrow"><span class="dot"></span>CASE NOTE · EP.' + EP.no + "</div>" +
      "<h2>" + EP.title + " — 수사 노트</h2>" +
      '<p class="essay-lead">' + e.lead + "</p>";
    e.blocks.forEach(function (b) { html += "<h3>" + b.h + "</h3><p>" + b.p + "</p>"; });
    if (e.tips && e.tips.length) {
      html += "<h3>이 사건의 추리 포인트</h3><ul>" + e.tips.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>";
    }
    html += '<div class="essay-links">' +
      '<a href="../guide.html">전체 플레이 가이드</a>' +
      '<a href="../guide.html#archive">해설 아카이브</a>' +
      '<a href="../index.html">다른 사건 보기</a>' +
      "</div>";
    box.innerHTML = html;
  }

  /* ---------- 초기화 ---------- */
  $("caseTitle").innerHTML = '<span class="no">' + EP.no + "</span>" + EP.title;
  renderBrief();
  renderHUD();
  renderPress();
  renderEssay();

  $("press").addEventListener("click", press);
  $("accuseBtn").addEventListener("click", openAccuse);
  $("accCancel").addEventListener("click", function () { el.accSheet.classList.remove("on"); });
  $("accConfirm").addEventListener("click", confirmAccuse);
  $("resetStmt").addEventListener("click", function () {
    state.lastLine[state.active] = null;
    renderPanel(); renderTabs();
  });
  el.accSheet.addEventListener("click", function (e) { if (e.target === el.accSheet) el.accSheet.classList.remove("on"); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { el.accSheet.classList.remove("on"); }
  });

  /* 자동 검증용 훅 */
  window.__detective = {
    state: state,
    episode: EP,
    start: startGame,
    setSuspect: setSuspect,
    selectClue: function (id) { state.selected = id; renderClues(); renderPress(); },
    press: press,
    openAccuse: openAccuse,
    choose: function (c, e) { state.selCulprit = c; state.selEvidence = e; },
    confirm: confirmAccuse,
    finish: finish,
    grade: computeGrade,
    mmss: mmss
  };
})();
