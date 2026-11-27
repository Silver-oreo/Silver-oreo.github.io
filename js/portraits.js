/* ===========================================================
   portraits.js — 용의자 초상화 SVG 생성기
   같은 화풍(측광·하프바스트)으로 인물별 옵션만 바꿔 그립니다.
   외부 이미지 없이 인라인 SVG로만 동작합니다.
   =========================================================== */
window.PORTRAIT = (function () {
  "use strict";

  function esc(s) { return String(s).replace(/[^a-zA-Z0-9_-]/g, ""); }

  /* ---------- 머리카락 ---------- */
  function hairBack(c) {
    var style = c.hairStyle || "short", col = c.hairColor || "#1c1512";
    if (style === "long") {
      return '<path d="M82 58c-3-27 16-44 38-44s41 17 38 44v56c0 8-6 12-13 12h-8V74c0-7-4-11-9-13-7 3-16 3-22 0-5 2-9 6-9 13v52h-9c-7 0-13-4-13-12z" fill="' + col + '"/>';
    }
    if (style === "wavy") {
      return '<path d="M80 58c-2-27 18-44 40-44s42 17 40 44v44c0 8 4 12 2 18-3 8-9 12-15 12 3-8 4-16 2-24-1-5-4-8-4-14V74c0-7-4-11-9-13-8 3-17 3-24 0-5 2-9 6-9 13v30c0 6-3 9-4 14-2 8-1 16 2 24-6 0-12-4-15-12-2-6 2-10 2-18z" fill="' + col + '"/>';
    }
    if (style === "ponytail") {
      return '<path d="M157 44c9 8 12 22 9 36-2 10-8 18-15 22 6-11 8-23 5-35-2-7-4-14 1-23z" fill="' + col + '"/>' +
             '<path d="M86 60c-2-25 15-41 34-41s36 16 34 41v10c0 5-3 6-5 2-3-12-8-19-14-22-7 3-22 5-31 2-7 3-12 9-14 17-2 4-4 3-4-1z" fill="' + col + '"/>';
    }
    if (style === "bun") {
      return '<circle cx="120" cy="20" r="15" fill="' + col + '"/>' +
             '<ellipse cx="120" cy="22" rx="15" ry="15" fill="none" stroke="#000" stroke-width=".6" opacity=".25"/>' +
             '<path d="M85 62c-2-25 14-40 35-40s37 15 35 40c-1 4-3 4-4 1-2-13-7-20-12-23-8 4-25 6-34 3-7 3-12 9-15 19-1 3-2 3-2 0z" fill="' + col + '"/>';
    }
    return "";
  }

  function hairFront(c) {
    var style = c.hairStyle || "short", col = c.hairColor || "#1c1512";

    if (style === "bald") {
      return '<path d="M86 60c1-12 6-21 13-26-6 8-9 16-9 26 0 6 1 11 3 15-4-4-7-9-7-15z" fill="' + col + '" opacity=".5"/>' +
             '<path d="M154 60c-1-12-6-21-13-26 6 8 9 16 9 26 0 6-1 11-3 15 4-4 7-9 7-15z" fill="' + col + '" opacity=".45"/>';
    }
    if (style === "buzz") {
      return '<path d="M88 60c0-23 14-36 32-36s32 13 32 36c0 4-2 4-3 1-3-9-6-13-10-16-6 4-21 5-30 3-6 2-10 6-13 13-2 3-3 3-3-1z" fill="' + col + '" opacity=".9"/>';
    }
    if (style === "gray" || style === "graySide") {
      return '<path d="M86 60c-1-24 15-38 34-38 17 0 30 10 34 26-10-7-23-8-34-4-9 3-17 8-23 16-3 4-6 12-8 16-2 3-3 2-3-16z" fill="' + col + '"/>' +
             '<path d="M97 26c8-6 18-8 27-7-8 2-16 6-22 11z" fill="#fff" opacity=".14"/>';
    }
    if (style === "swept") {
      return '<path d="M82 58c0-25 17-40 38-40 16 0 28 9 33 23-12-7-27-8-39-2-9 4-17 11-22 22-3 6-5 12-6 16-1 3-4 2-4-19z" fill="' + col + '"/>' +
             '<path d="M120 20c13-2 25 4 31 15-11-6-23-7-34-4z" fill="#fff" opacity=".08"/>';
    }
    /* short */
    return '<path d="M84 58c2-24 17-38 36-38s35 14 37 38c0 4-2 5-3 2-3-11-9-17-16-19-9 4-28 4-35 0-7 2-13 8-16 19-1 3-3 2-3-2z" fill="' + col + '"/>' +
           '<path d="M120 20c14 0 24 8 29 20-10-7-20-9-29-9s-19 2-29 9c5-12 15-20 29-20z" fill="#fff" opacity=".07"/>';
  }

  function headwear(c) {
    var head = c.headwear;
    if (!head) return "";
    if (head === "cap") {
      return '<path d="M76 54c0-24 20-40 44-40s44 16 44 40c0 3-2 4-5 4H81c-3 0-5-1-5-4z" fill="' + (c.capColor || "#2b3a4e") + '"/>' +
             '<path d="M79 54h82c8 0 13 5 12 9-1 4-6 5-12 5H84c-9 0-14-3-13-8 0-3 3-6 8-6z" fill="' + (c.capColor || "#2b3a4e") + '" opacity=".82"/>' +
             '<path d="M120 14c-6 0-11 2-15 6 10-3 21-3 30 1-4-4-9-7-15-7z" fill="#fff" opacity=".1"/>';
    }
    if (head === "beanie") {
      return '<path d="M80 56c0-25 18-42 40-42s40 17 40 42v6H80z" fill="' + (c.capColor || "#3a4a5e") + '"/>' +
             '<rect x="78" y="56" width="84" height="15" rx="7" fill="' + (c.capColor || "#3a4a5e") + '" opacity=".78"/>' +
             '<path d="M84 63h72M84 68h72" stroke="#0a0f16" stroke-width="1.4" opacity=".35"/>' +
             '<circle cx="120" cy="14" r="9" fill="' + (c.capColor || "#3a4a5e") + '"/>' +
             '<circle cx="120" cy="14" r="9" fill="none" stroke="#000" stroke-width=".6" opacity=".2"/>';
    }
    return "";
  }

  /* ---------- 의상 ---------- */
  function body(c) {
    var g = "url(#" + c.uid + "_g)";
    var st = c.garment || "shirt";
    var inner = c.innerColor || "#0e1620";
    var s = '<path d="M24 172c4-34 28-54 58-58h76c30 4 54 24 58 58z" fill="' + g + '"/>';

    if (st === "suit") {
      s += '<path d="M106 114l14 26 14-26 13 7-27 45-27-45z" fill="' + inner + '"/>' +
           '<path d="M120 138l7 18-7 26-7-26z" fill="' + (c.tieColor || "#2b3d52") + '"/>' +
           '<path d="M113 112h14l-4 8h-6z" fill="#cfd8e4" opacity=".85"/>' +
           '<path d="M92 116c8 8 16 14 24 22M148 116c-8 8-16 14-24 22" stroke="#000" stroke-width="1" opacity=".2" fill="none"/>';
    } else if (st === "shirt") {
      s += '<path d="M104 112l16 22 16-22 9 6-25 30-25-30z" fill="#e8eef5" opacity=".92"/>' +
           '<path d="M120 134l-5 38h10z" fill="' + inner + '" opacity=".55"/>' +
           '<circle cx="120" cy="140" r="1.7" fill="#0a0f16" opacity=".5"/>' +
           '<circle cx="120" cy="150" r="1.7" fill="#0a0f16" opacity=".5"/>' +
           '<path d="M96 114c8 10 14 16 24 22M144 114c-8 10-14 16-24 22" stroke="#000" stroke-width=".9" opacity=".18" fill="none"/>';
    } else if (st === "hoodie") {
      s += '<path d="M92 110c8 14 48 14 56 0l12 9c-13 17-67 17-80 0z" fill="' + (c.hoodColor || "#39434f") + '"/>' +
           '<path d="M107 120v34M133 120v34" stroke="#cfd9e4" stroke-width="2" stroke-linecap="round" opacity=".45"/>' +
           '<circle cx="107" cy="155" r="2.2" fill="#cfd9e4" opacity=".55"/><circle cx="133" cy="155" r="2.2" fill="#cfd9e4" opacity=".55"/>' +
           '<path d="M86 150h68" stroke="#000" stroke-width="1.2" opacity=".18"/>';
    } else if (st === "apron") {
      s += '<path d="M84 122h72v50H84z" fill="' + (c.apronColor || "#1f3b36") + '"/>' +
           '<path d="M104 112v14M136 112v14" stroke="' + (c.apronColor || "#1f3b36") + '" stroke-width="4"/>' +
           '<path d="M84 134h72" stroke="#000" stroke-width="1" opacity=".25"/>' +
           '<rect x="92" y="142" width="34" height="16" rx="3" fill="#0b1119" opacity=".55"/>' +
           '<path d="M96 148h20M96 152h12" stroke="#9fb3c9" stroke-width="1.2" opacity=".5"/>' +
           '<path d="M128 144h22M128 150h18" stroke="#000" stroke-width="1.4" opacity=".18"/>';
    } else if (st === "cardigan") {
      s += '<path d="M104 110l16 18 16-18 10 7-26 52-26-52z" fill="' + inner + '"/>' +
           '<path d="M116 118V170M124 118V170" stroke="#000" stroke-width="1.1" opacity=".18"/>' +
           '<circle cx="112" cy="128" r="1.6" fill="#cfd8e4" opacity=".4"/><circle cx="112" cy="140" r="1.6" fill="#cfd8e4" opacity=".4"/><circle cx="112" cy="152" r="1.6" fill="#cfd8e4" opacity=".4"/>';
    } else if (st === "uniform") {
      s += '<path d="M104 110l16 20 16-20 9 6-25 28-25-28z" fill="' + inner + '"/>' +
           '<path d="M120 132l-4 38h8z" fill="#0b1119" opacity=".6"/>' +
           '<path d="M78 118h18M144 118h18" stroke="#dbe6f2" stroke-width="3" opacity=".28"/>' +
           '<circle cx="150" cy="140" r="7" fill="#d8b25a" opacity=".8"/><circle cx="150" cy="140" r="4" fill="#0b1119" opacity=".5"/>';
    } else if (st === "polo") {
      s += '<path d="M105 112l15 16 15-16 8 5-23 24-23-24z" fill="' + inner + '"/>' +
           '<circle cx="120" cy="134" r="1.7" fill="#e8eef5" opacity=".5"/><circle cx="120" cy="142" r="1.7" fill="#e8eef5" opacity=".4"/>';
    } else if (st === "coat") {
      s += '<path d="M100 108l-14 62M140 108l14 62" stroke="#000" stroke-width="1.4" opacity=".3" fill="none"/>' +
           '<path d="M104 110l16 20 16-20 12 8-28 48-28-48z" fill="' + inner + '"/>' +
           '<path d="M120 138l-6 34h12z" fill="' + (c.tieColor || "#3a2a2a") + '"/>' +
           '<path d="M96 112c6 10 12 18 24 26M144 112c-6 10-12 18-24 26" stroke="#fff" stroke-width="1" opacity=".08" fill="none"/>';
    } else {
      s += '<path d="M108 110c4 6 20 6 24 0" stroke="#000" stroke-width="2" opacity=".2" fill="none"/>' +
           '<path d="M92 118c9 8 18 13 28 16M148 118c-9 8-18 13-28 16" stroke="#fff" stroke-width="1" opacity=".05" fill="none"/>';
    }
    return s;
  }

  /* ---------- 얼굴 파츠 ---------- */
  function eyes(c) {
    var kind = c.eyes || "calm";
    var rx = kind === "wide" ? 5.6 : kind === "sharp" ? 4.6 : 4.6;
    var ry = kind === "tired" ? 2.4 : kind === "wide" ? 4.4 : 3;
    var s = '<ellipse cx="105" cy="72" rx="' + rx + '" ry="' + ry + '" fill="#18100f"/>' +
            '<ellipse cx="135" cy="72" rx="' + rx + '" ry="' + ry + '" fill="#18100f"/>' +
            '<circle cx="' + (105 + rx * .3) + '" cy="70.8" r="1.15" fill="#fff" opacity=".82"/>' +
            '<circle cx="' + (135 + rx * .3) + '" cy="70.8" r="1.15" fill="#fff" opacity=".82"/>';
    if (kind === "tired") {
      s += '<path d="M99 76.5c4 1 8 1 12 0M129 76.5c4 1 8 1 12 0" stroke="#7a4a3f" stroke-width="1" opacity=".35" fill="none"/>';
      s += '<path d="M100 68c3-1 7-1 10 0M130 68c3-1 7-1 10 0" stroke="#1d1411" stroke-width="1.2" opacity=".35" fill="none"/>';
    }
    return s;
  }

  function brows(c) {
    var b = c.brows || "flat";
    if (b === "thick") return '<path d="M96 63c4-4 13-3 16 0M128 63c4-3 13-4 16 0" stroke="#241a17" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
    if (b === "arched") return '<path d="M96 64c4-4 12-4 15-1M129 63c4-3 12-3 15 1" stroke="#241a17" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    if (b === "worried") return '<path d="M96 65c4-2 12 0 15 2M129 67c4-2 11-4 15-2" stroke="#241a17" stroke-width="2.1" fill="none" stroke-linecap="round"/>';
    return '<path d="M96 63c4-3 12-2 15 1M129 64c4-3 12-4 15-1" stroke="#241a17" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  }

  function mouth(c) {
    var m = c.mouth || "neutral";
    if (m === "smirk") return '<path d="M109 95c7 6 16 3 21-4" stroke="#7a4a3f" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
    if (m === "tight") return '<path d="M110 97h20" stroke="#7a4a3f" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    if (m === "sad") return '<path d="M110 99c5-5 14-5 20 0" stroke="#7a4a3f" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    if (m === "open") return '<ellipse cx="120" cy="97" rx="7" ry="5" fill="#4a2325"/><path d="M114 95.5h12" stroke="#e8dcd0" stroke-width="2" opacity=".8"/>';
    return '<path d="M110 96c6 3 14 3 20 0" stroke="#7a4a3f" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  }

  function glasses(c) {
    var g = c.glasses;
    if (!g) return "";
    if (g === "sun") {
      return '<g><rect x="94" y="63" width="23" height="17" rx="6" fill="#0a0f16" opacity=".82" stroke="#9fb3c9" stroke-width="1.4"/>' +
             '<rect x="123" y="63" width="23" height="17" rx="6" fill="#0a0f16" opacity=".82" stroke="#9fb3c9" stroke-width="1.4"/>' +
             '<path d="M117 71h6" stroke="#9fb3c9" stroke-width="1.4"/></g>';
    }
    if (g === "round") {
      return '<g stroke="#b9c9da" stroke-width="1.5" fill="none" opacity=".8">' +
             '<circle cx="105" cy="71" r="10.5"/><circle cx="135" cy="71" r="10.5"/><path d="M115.5 71h9"/>' +
             '<path d="M94.5 69l-6-2M145.5 69l6-2"/></g>' +
             '<circle cx="105" cy="71" r="10.5" fill="#63a4ff" opacity=".06"/><circle cx="135" cy="71" r="10.5" fill="#63a4ff" opacity=".06"/>';
    }
    return '<g stroke="#b9c9da" stroke-width="1.4" fill="none" opacity=".72">' +
           '<rect x="94" y="63" width="22" height="16" rx="5"/><rect x="124" y="63" width="22" height="16" rx="5"/><path d="M116 71h8"/></g>';
  }

  function beard(c) {
    var b = c.beard;
    if (!b || b === "none") return "";
    if (b === "mustache") {
      return '<path d="M107 88c4-3 9-3 13 0 4-3 9-3 13 0-4 4-9 5-13 5s-9-1-13-5z" fill="' + (c.hairColor || "#1c1512") + '"/>';
    }
    if (b === "stubble") {
      return '<path d="M93 78c3 14 12 22 27 22s24-8 27-22c3 12-2 26-27 26S90 90 93 78z" fill="' + (c.hairColor || "#1c1512") + '" opacity=".28"/>';
    }
    if (b === "goatee") {
      return '<path d="M110 98c3 6 7 9 10 9s7-3 10-9c1 6-2 12-10 12s-11-6-10-12z" fill="' + (c.hairColor || "#1c1512") + '" opacity=".85"/>' +
             '<path d="M107 88c4-2 9-2 13 0 4-2 9-2 13 0-4 4-9 5-13 5s-9-1-13-5z" fill="' + (c.hairColor || "#1c1512") + '"/>';
    }
    /* full */
    return '<path d="M88 74c-2 18 8 36 32 36s34-18 32-36c3 22-3 40-32 40S85 96 88 74z" fill="' + (c.hairColor || "#1c1512") + '" opacity=".88"/>' +
           '<path d="M107 88c4-2 9-2 13 0 4-2 9-2 13 0-4 4-9 5-13 5s-9-1-13-5z" fill="' + (c.hairColor || "#1c1512") + '"/>';
  }

  function aging(c) {
    if (!c.age) return "";
    var s = "";
    if (c.age >= 1) {
      s += '<path d="M93 56c4-2 8-2 11-1M136 55c3-1 7-1 11 1" stroke="#8a5c46" stroke-width="1" opacity=".3" fill="none"/>' +
           '<path d="M112 84c-2 5-2 8 1 10M128 84c2 5 2 8-1 10" stroke="#8a5c46" stroke-width="1.1" opacity=".35" fill="none"/>';
    }
    if (c.age >= 2) {
      s += '<path d="M99 52c3-1 6-1 9 0M132 52c3-1 6-1 9 0" stroke="#8a5c46" stroke-width="1" opacity=".28" fill="none"/>' +
           '<path d="M88 74c-1 4-1 8 0 11M152 74c1 4 1 8 0 11" stroke="#8a5c46" stroke-width="1" opacity=".25" fill="none"/>';
    }
    return s;
  }

  function extras(c) {
    var s = "";
    if (c.earring) {
      s += '<circle cx="84" cy="83" r="2.6" fill="' + (c.earringColor || "#d8b25a") + '"/>' +
           '<circle cx="156" cy="83" r="2.6" fill="' + (c.earringColor || "#d8b25a") + '"/>';
    }
    if (c.scar) {
      s += '<path d="M139 58l-7 14" stroke="#9a6a52" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>';
    }
    if (c.lanyard) {
      s += '<path d="M104 116l16 30 16-30" stroke="#2f4a6b" stroke-width="3" fill="none" opacity=".8"/>' +
           '<rect x="112" y="140" width="16" height="20" rx="2" fill="#dfe8f4" opacity=".85"/>' +
           '<path d="M115 146h10M115 150h7" stroke="#5f7189" stroke-width="1.2" opacity=".8"/>';
    }
    return s;
  }

  /* ---------- 메인 ---------- */
  function build(cfg, uid) {
    var c = {};
    for (var k in cfg) if (Object.prototype.hasOwnProperty.call(cfg, k)) c[k] = cfg[k];
    c.uid = "pt" + esc(uid);
    var u = c.uid;

    var skin = c.skin || ["#f2d3b2", "#dbae88", "#a87a58"];
    var bgA = (c.bg && c.bg[0]) || "#243244";
    var bgB = (c.bg && c.bg[1]) || "#070b10";
    var cloth = c.cloth || ["#43617f", "#1b2836"];
    var hairColor = c.hairColor || "#1c1512";

    var defs = '<defs>' +
      '<radialGradient id="' + u + '_bg" cx="48%" cy="22%" r="82%">' +
        '<stop offset="0" stop-color="' + bgA + '"/><stop offset="1" stop-color="' + bgB + '"/></radialGradient>' +
      '<linearGradient id="' + u + '_sk" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="' + skin[0] + '"/><stop offset=".55" stop-color="' + skin[1] + '"/>' +
        '<stop offset="1" stop-color="' + skin[2] + '"/></linearGradient>' +
      '<linearGradient id="' + u + '_g" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="' + cloth[0] + '"/><stop offset="1" stop-color="' + cloth[1] + '"/></linearGradient>' +
      '<linearGradient id="' + u + '_fade" x1="0" y1="1" x2="0" y2="0">' +
        '<stop offset="0" stop-color="#04070b" stop-opacity=".55"/><stop offset="1" stop-color="#04070b" stop-opacity="0"/></linearGradient>' +
      '</defs>';

    var head =
      '<ellipse cx="120" cy="178" rx="126" ry="34" fill="#04070b" opacity=".45"/>';

    var face =
      '<path d="M106 92h28v22c0 9-28 9-28 0z" fill="' + skin[1] + '"/>' +
      '<path d="M106 104c9 7 19 7 28 0v9c-9 6-19 6-28 0z" fill="' + skin[2] + '" opacity=".55"/>' +
      '<ellipse cx="120" cy="70" rx="35" ry="41" fill="url(#' + u + '_sk)"/>' +
      '<ellipse cx="84" cy="74" rx="6" ry="9" fill="' + skin[2] + '" opacity=".9"/>' +
      '<ellipse cx="156" cy="74" rx="6" ry="9" fill="' + skin[2] + '" opacity=".95"/>';

    var nose = '<path d="M120 76v11l5 3" stroke="' + skin[2] + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>';

    /* 240x120 와이드 프레임: 상반신 크롭 (원본 도안을 축소·상향 배치) */
    return '<svg viewBox="0 0 240 120" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + (c.alt || "용의자 초상화") + '">' +
      defs +
      '<rect width="240" height="120" fill="url(#' + u + '_bg)"/>' +
      '<path d="M0 0h240v34L0 74z" fill="#ffffff" opacity=".03"/>' +
      '<g transform="translate(120 -2.6) scale(0.78) translate(-120 0)">' +
      head +
      hairBack(c) +
      body(c) +
      face +
      hairFront(c) +
      headwear(c) +
      brows(c) +
      eyes(c) +
      glasses(c) +
      nose +
      mouth(c) +
      beard(c) +
      aging(c) +
      extras(c) +
      '<ellipse cx="120" cy="70" rx="35" ry="41" fill="none" stroke="#000" stroke-width=".5" opacity=".35"/>' +
      '</g>' +
      '<path d="M0 0h96L0 120z" fill="#000" opacity=".12"/>' +
      '<path d="M240 0h-52l52 76z" fill="#000" opacity=".16"/>' +
      '<rect y="84" width="240" height="36" fill="url(#' + u + '_fade)"/>' +
      '</svg>';
  }

  return build;
})();
