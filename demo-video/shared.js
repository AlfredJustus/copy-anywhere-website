// Screens and timing helpers used by film.html and compare.html. The page defines PDF and stage first.
const add = (html, to = stage) => { const t = document.createElement("template"); t.innerHTML = html.trim(); const n = t.content.firstElementChild; to.append(n); return n; };
const tex = (s, displayMode) => katex.renderToString(s, { displayMode });
const L = tex("L"), G = tex("g"), T = tex(String.raw`T=2\pi\sqrt{\frac{L}{g}}`, true), G9 = tex(String.raw`g=9.81\ \text{m/s}^2`);
const table = "<table><tr><th>Length (m)<th>Period (s)<tr><td>0.25<td>1.00<tr><td>0.50<td>1.42<tr><td>1.00<td>2.01</table>";
const raw = (s) => `<span class="raw">${s}</span>`;
// Both bodies are what Notion showed after a real paste of the same ChatGPT answer.
const BROKEN = String.raw`<div class="body broken"><h2>Simple Pendulum</h2><p>For small swings, the period depends only on the length ${raw("\\(L\\)")} and gravity ${raw("\\(g\\)")}.</p><p>${raw("\\[")}<br>${raw("T=2\\pi\\sqrt{\\frac{L}{g}}")}<br>${raw("\\]")}</p><p>For ${raw("\\(g=9.81\\ \\text{m/s}^2\\)")}:</p>${table}</div>`;
const CLEAN = `<div class="body clean"><h2>Simple Pendulum</h2><p>For small swings, the period depends only on the length ${L} and gravity ${G}.</p><div class="eq">${T}</div><p>For ${G9}:</p>${table}</div>`;
// The same PDF page: copied out of a PDF viewer, and through the website.
const PDF_BROKEN = `<div class="body broken"><p>Binary search<br>Each step halves a sorted list, so finding one of n items takes at most:<br>${raw("𝑆(𝑛) =")}<br>${raw("⌈log2 (𝑛 + 1) ⌉")}<br>while low &lt;= high:<br>${["mid = (low + high) // 2", "if items[mid] == target:", "return mid", "if items[mid] &lt; target:", "low = mid + 1", "else:", "high = mid - 1"].map(raw).join("<br>")}</p></div>`;
const PDF_CLEAN = `<div class="body clean doc"><h2>Binary search</h2><p>Each step halves a <b>sorted</b> list, so finding one of ${tex("n")} items takes at most:</p><div class="eq">${tex(String.raw`S(n) = \lceil \log_2(n + 1)\rceil`, true)}</div><pre><u>while</u> low <s>&lt;=</s> high<small>:</small>
    mid <s>=</s> <small>(</small>low <s>+</s> high<small>)</small> <s>//</s> <em>2</em>
    <u>if</u> items<small>[</small>mid<small>]</small> <s>==</s> target<small>:</small>
        <u>return</u> mid
    <u>if</u> items<small>[</small>mid<small>]</small> <s>&lt;</s> target<small>:</small>
        low <s>=</s> mid <s>+</s> <em>1</em>
    <u>else</u><small>:</small>
        high <s>=</s> mid <s>-</s> <em>1</em></pre></div>`;
// What Snip's reading service returned for web/public/slide.png, as Notion shows it.
const cell = (n, unit) => `<td>${tex(String.raw`${n}\text{ ${unit}}`)}`;
const SNIP_CLEAN = `<div class="body clean doc"><h2>The simple pendulum</h2><p>For small swings, the period depends only on the length ${L} and gravity ${G}:</p><div class="eq">${T}</div><p>Measured with ${tex(String.raw`g = 9.81\text{ m/s}^2`)}.</p><table><tr><th>Length<th>Period${[["0.25", "1.00"], ["0.50", "1.42"], ["1.00", "2.01"]].map(([l, p]) => "<tr>" + cell(l, "m") + cell(p, "s")).join("")}</table></div>`;
const ico = (top, d) => `<svg viewBox="0 0 24 24" style="top:${top}px">${d}</svg>`;
const GPT = `<div class="gpt"><div class="side"><img src="assets/openai.svg">${ico(66, '<path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6M9 15l1-4 8-8 3 3-8 8z"/>')}${ico(104, '<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>')}${ico(142, '<path d="M4 20l1.5-4A8.500 8.500 0 1 1 9 19z"/>')}</div>
  <div class="bubble">Explain the simple pendulum for my notes</div>
  <div class="answer"><h2>Simple Pendulum</h2><p>For small swings, the period depends only on the length ${L} and gravity ${G}.</p><div class="eq">${T}</div><p>For ${G9}:</p>${table}</div>
  <div class="ask">Ask ChatGPT<svg viewBox="0 0 24 24"><path d="M12 20V5M5 12l7-7 7 7"/></svg></div></div>`;
const NOTES = PDF ? "Algorithms notes" : "Physics notes";
const NOTION = (body) => `<div class="notion"><div class="crumb"><img src="assets/notion-logo.svg">${NOTES}</div><h1>${NOTES}</h1><div class="empty">Press / to insert blocks</div><div class="caret"></div>${body}</div>`;
const win = (url, content) => { const w = add(`<div class="win"><div class="bar"><i style="left:22px;background:#ff5f57"></i><i style="left:46px;background:#febc2e"></i><i style="left:70px;background:#28c840"></i><div class="url">${url}</div></div><div class="view"><div class="cam">${content}</div></div></div>`); w.cam = w.querySelector(".cam"); return w; };

/* ── Timing helpers ── */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const io = (x) => (x = clamp(x)) < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2;
const soft = (x) => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); };
const out = (x) => 1 - (1 - clamp(x)) ** 4;
const back = (x) => { x = clamp(x); return 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; };
const span = (t, a, b) => clamp((t - a) / (b - a));
const show = (t, a, b, f = .3) => Math.min(span(t, a, a + f), 1 - span(t, b - f, b));
// keys: [time the move starts, time it ends, value]; holds in between
const track = (t, keys, ease = io) => { let v = keys[0][2]; for (const [a, b, to] of keys) { if (t < a) break; const k = ease(b > a ? span(t, a, b) : 1); v = Array.isArray(to) ? to.map((n, i) => v[i] + (n - v[i]) * k) : v + (to - v) * k; } return v; };
