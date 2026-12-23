const TREE_NAMES = [
  "205ばんどうろ南",
  "205ばんどうろ北",
  "206ばんどうろ",
  "207ばんどうろ",
  "208ばんどうろ",
  "209ばんどうろ",
  "210ばんどうろ南",
  "210ばんどうろ北",
  "211ばんどうろ",
  "212ばんどうろ北",
  "212ばんどうろ南",
  "213ばんどうろ",
  "214ばんどうろ",
  "215ばんどうろ",
  "218ばんどうろ",
  "221ばんどうろ",
  "222ばんどうろ",
  "たにまのはつでんしょ",
  "ハクタイのもり (外側)",
  "タタラせいてつじょ",
  "ソノオのはなばたけ",
];

function wrap21(n) {
  return n === 21 ? 0 : n;
}

/** 表ID（TID）から当たりの木2本（C・D）を求める */
function calculate(tid) {
  const tid1 = tid % 256;
  const tid2 = Math.floor(tid / 256);
  let C = tid1 % 21;
  let D = tid2 % 21;
  const steps = [
    `表ID (TID) = ${tid}`,
    `tid1 = ${tid} % 256 = ${tid1}`,
    `tid2 = floor(${tid} / 256) = ${tid2}`,
    `C = ${tid1} % 21 = ${C}`,
    `D = ${tid2} % 21 = ${D}`,
  ];

  // SID なしのため A/B は扱わない。C と D が同じなら D をずらす（21→0）
  if (C === D) {
    D = wrap21(D + 1);
    steps.push(`C == D のため D → ${D}`);
  }

  steps.push(`最終: C=${C}（${TREE_NAMES[C]}）, D=${D}（${TREE_NAMES[D]}）`);

  return { tid1, tid2, C, D, steps };
}

function parseTid(raw) {
  if (raw === "" || raw === null || raw === undefined) {
    return { empty: true };
  }
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 0 || n > 65535) {
    return { error: "表ID は 0〜65535 の整数で入力してください。" };
  }
  return { value: n };
}

function renderTreeList(hitSet) {
  const list = document.getElementById("tree-list");
  list.innerHTML = TREE_NAMES.map((name, i) => {
    const hit = hitSet.has(i) ? " is-hit" : "";
    return `<li class="${hit.trim()}" data-index="${i}">${name}</li>`;
  }).join("");
}

function renderResults(result) {
  const grid = document.getElementById("result-grid");
  const processBody = document.getElementById("process-body");
  const results = document.getElementById("results");

  const entries = [
    { key: "1本目", index: result.C },
    { key: "2本目", index: result.D },
  ];

  grid.innerHTML = entries
    .map(
      ({ key, index }) => `
        <div class="result-item">
          <span class="result-key">${key}</span>
          <span class="result-index">${index}</span>
          <span class="result-name">${TREE_NAMES[index]}</span>
        </div>`
    )
    .join("");

  processBody.textContent = result.steps.join("\n");
  results.hidden = false;
  renderTreeList(new Set([result.C, result.D]));
}

function onSubmit(event) {
  event.preventDefault();
  const errorEl = document.getElementById("form-error");
  errorEl.hidden = true;
  errorEl.textContent = "";

  const tidParsed = parseTid(document.getElementById("tid").value.trim());
  if (tidParsed.empty) {
    errorEl.textContent = "表ID（トレーナーID）を入力してください。";
    errorEl.hidden = false;
    return;
  }
  if (tidParsed.error) {
    errorEl.textContent = tidParsed.error;
    errorEl.hidden = false;
    return;
  }

  renderResults(calculate(tidParsed.value));
}

function applyQueryDefaults() {
  if (typeof location === "undefined") return;
  const tid = new URLSearchParams(location.search).get("tid");
  if (tid !== null) {
    document.getElementById("tid").value = tid;
    document.getElementById("calc-form").requestSubmit();
  }
}

if (typeof document !== "undefined") {
  document.getElementById("calc-form").addEventListener("submit", onSubmit);
  renderTreeList(new Set());
  applyQueryDefaults();
}

const HitTree = { calculate, TREE_NAMES, wrap21 };
if (typeof window !== "undefined") {
  window.HitTree = HitTree;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = HitTree;
}
