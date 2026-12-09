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

function generate() {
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
  ol.replaceChildren(...history.map((h) => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = h;
    b.title = "Click to copy";
    b.addEventListener("click", () => copy(h));
    li.append(b);
    return li;
  }));
  $("history").parentElement.hidden = history.length === 0;
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    $("status").textContent = `Copied ${text}`;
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
$("copy").addEventListener("click", () => copy($("name").textContent));
$("name").addEventListener("click", () => copy($("name").textContent));
$("digits").addEventListener("change", generate);
$("maxlen").addEventListener("change", generate);

const combos = ADJECTIVES.length * NOUNS.length;
$("count").textContent = `${combos.toLocaleString("en")} combinations.`;
renderHistory();
generate();
