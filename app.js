"use strict";

const HISTORY_SIZE = 10;
const history = [];
const $ = (id) => document.getElementById(id);

// Uniform random integer in [0, n) using the browser's CSPRNG,
// with rejection sampling to avoid modulo bias.
function randomInt(n) {
  const limit = Math.floor(0x100000000 / n) * n;
  const buf = new Uint32Array(1);
  do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
  return buf[0] % n;
}

const pick = (list) => list[randomInt(list.length)];
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);

function makeName() {
  const withDigits = $("digits").checked;
  const max = Number($("maxlen").value);
  const suffixLen = withDigits ? 2 : 0;
  // Keep only words that can still fit the length limit.
  const adjs = max ? ADJECTIVES.filter((a) => a.length + 3 + suffixLen <= max) : ADJECTIVES;
  for (let i = 0; i < 1000; i++) {
    let name = cap(pick(adjs)) + cap(pick(NOUNS));
    if (withDigits) name += String(10 + randomInt(90));
    if (!max || name.length <= max) return name;
  }
  return null;
}

const batchSize = () => Number(document.querySelector('input[name="count"]:checked').value);

function cell(text) {
  const li = document.createElement("li");
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = text;
  b.title = "Click to copy";
  b.addEventListener("click", () => copy(text, b));
  li.append(b);
  return li;
}

function generate() {
  const n = batchSize();
  const single = n === 1;
  $("name").hidden = !single;
  $("copy").hidden = !single;
  $("grid").hidden = single;
  if (!single) {
    const names = new Set();
    for (let i = 0; names.size < n && i < n * 50; i++) {
      const name = makeName();
      if (!name) break;
      names.add(name);
    }
    if (!names.size) { $("status").textContent = "No combination fits that length."; return; }
    $("grid").replaceChildren(...[...names].map(cell));
    $("status").textContent = "Click any name to copy it.";
    return;
  }
  const name = makeName();
  if (!name) { $("status").textContent = "No combination fits that length."; return; }
  const current = $("name").textContent;
  if (current) {
    history.unshift(current);
    if (history.length > HISTORY_SIZE) history.pop();
    renderHistory();
  }
  $("name").textContent = name;
  $("status").textContent = "Click the name to copy it.";
}

function renderHistory() {
  const ol = $("history");
  ol.replaceChildren(...history.map(cell));
  $("history").parentElement.hidden = history.length === 0;
}

// Briefly mark elements as "copied" so the user sees the copy worked.
function flash(...els) {
  for (const el of els) {
    el.classList.remove("copied");
    void el.offsetWidth; // restart the animation
    el.classList.add("copied");
    clearTimeout(el._copiedTimer);
    el._copiedTimer = setTimeout(() => el.classList.remove("copied"), 1500);
  }
}

async function copy(text, ...els) {
  try {
    await navigator.clipboard.writeText(text);
    $("status").textContent = `✓ Copied ${text} to the clipboard`;
    flash($("status"), ...els);
    if (els.includes($("copy"))) {
      $("copy").textContent = "Copied ✓";
      clearTimeout($("copy")._labelTimer);
      $("copy")._labelTimer = setTimeout(() => { $("copy").textContent = "Copy"; }, 1500);
    }
  } catch {
    // Fallback: select the text so the user can copy it manually.
    const r = document.createRange();
    r.selectNodeContents($("name"));
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    $("status").textContent = "Press Ctrl+C (or Cmd+C) to copy.";
  }
}

$("generate").addEventListener("click", generate);
$("copy").addEventListener("click", () => copy($("name").textContent, $("copy"), $("name")));
$("name").addEventListener("click", () => copy($("name").textContent, $("copy"), $("name")));
$("digits").addEventListener("change", generate);
$("maxlen").addEventListener("change", generate);
document.querySelectorAll('input[name="count"]').forEach((r) => r.addEventListener("change", generate));

const combos = ADJECTIVES.length * NOUNS.length;
$("count").textContent = `${combos.toLocaleString("en")} combinations.`;
renderHistory();
generate();
