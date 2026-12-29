// Integration test against a local build. Uses the extension test harness's Playwright installation.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const source = resolve(process.env.COPY_ANYWHERE_EXTENSION || "../../Chrome Extensions/copy-anywhere-main");
const { chromium } = createRequire(resolve(source, "tests/parser/package.json"))("playwright-core");
const origin = "http://127.0.0.1:" + (process.env.PORT || "3000");
const browser = await chromium.launch({ channel: "chrome", headless: true });
const input = `<h2>Copy exercise</h2>
<p>Value <img data-latex="x%5E2" alt="x²"> for $3 and $4. <u>Check</u> <s>removed</s></p>
<ol start="3"><li>Item<ul><li>First line</li></ul></li><li>Final</li></ol>
<ul><li><input type="checkbox" checked>Done</li></ul>
<pre><code class="language-python">if True:
    print(2)</code></pre>
<table><thead><tr><th>Test</th><th>Value</th></tr></thead>
<tbody><tr><td>Sample</td><td>Result</td></tr></tbody></table>`;

async function interceptCopy(page) {
  await page.evaluate(() => {
    document.execCommand = cmd => {
      if (cmd !== "copy") return false;
      const clipboardData = new DataTransfer();
      document.dispatchEvent(new ClipboardEvent("copy", { clipboardData, bubbles: true, cancelable: true }));
      window.copyResult = Object.fromEntries(clipboardData.types.map(t => [t, clipboardData.getData(t)]));
      return true;
    };
  });
}

async function checkPaste(route, viewport, buttons) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  // Use the bundled MathJax script for a reproducible, offline test.
  await page.route("https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-svg-full.js", route =>
    route.fulfill({ path: resolve(source, "lib/tex-svg-full.js"), contentType: "text/javascript" }));
  await page.goto(origin + route);
  await page.getByRole("button", { name: "Decline", exact: true }).click();

  // Exercise the site's paste and copy listeners without changing the computer's clipboard.
  await interceptCopy(page);
  await page.evaluate(html => {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text/html", html);
    document.dispatchEvent(new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }));
  }, input);
  const preview = page.locator(".result .notionsesh-preview");
  await preview.waitFor();
  assert.deepEqual(await preview.locator(".ob-num").allInnerTexts(), ["3.", "4.", "☑"]);
  assert.equal(await preview.locator("u").innerText(), "Check");
  assert.equal(await preview.locator("s").innerText(), "removed");
  assert.equal(await preview.locator(".katex").count(), 1);
  assert.equal(await preview.locator("table td").count(), 2);
  assert.equal(await preview.locator("pre").innerText(), "if True:\n    print(2)");

  for (const button of buttons) {
    await page.evaluate(() => { window.copyResult = null; });
    await page.getByRole("button", { name: button, exact: true }).click();
    const result = await page.waitForFunction(() => window.copyResult);
    const data = await result.jsonValue();
    const md = data["text/markdown"];
    assert.equal(data["text/plain"], md);
    assert.ok(md.includes("$x^2$") && md.includes("4. Final") && md.includes("[x] Done"));
    assert.ok(md.includes("if True:\n    print(2)"));
    if (button === "Copy for Notion") {
      const { blocks } = JSON.parse(data["text/_notion-blocks-v3-production"]);
      const types = blocks.map(b => b.blockSubtree.block[b.blockId].value.type);
      assert.ok(types.includes("to_do") && types.includes("table"));
    }
    if (button === "Copy for Google Docs") {
      const rich = data["text/html"];
      assert.match(rich, /<table/);
      assert.match(rich, /<s>removed<\/s>/);
      // Docs converts $x^2$ itself. Prices must not form a pair of delimiters.
      assert.ok(rich.includes("<span>$x^{2}$</span>") && !rich.includes("data-latex"));
      assert.ok(rich.includes("for <span>$</span>3 and <span>$</span>4."));
    }
    console.log("ok", route, button);
  }
  assert.deepEqual(errors, []);
  await page.close();
}

async function checkOcr() {
  const page = await browser.newPage();
  const markdown = String.raw`**Exercise** ($\bigstar\textwangerhat\textwangerhat$) ($\bigstar\bigstar\wasystar$)

**Difficulty ($\star\wasyarsep\circ\circ$) ($\star\star\circ$) ($\star\star\star$)**

$$x=y$$ (2.3)
where \(x\) is known.
---
$$
z=3
$$ (2.4)
Symbol $\madeUp{z}$.
$$a & b$$

| Label | Value |
| --- | --- |
| $\bigstar\text{\textwasystar}\text{\textwasystar}$ | $\frac{1}{2}$ |
| fallback | $\unknowncmd$ |`;
  await page.route("**/api/ocr", route => route.fulfill({
    json: route.request().method() === "GET" ? { remainingImage: 1 } : { markdown },
  }));
  await page.route("https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-svg-full.js", route =>
    route.fulfill({ path: resolve(source, "lib/tex-svg-full.js"), contentType: "text/javascript" }));
  await page.goto(origin + "/");
  await page.getByRole("button", { name: "Decline", exact: true }).click();
  await interceptCopy(page);
  await page.locator('input[type="file"]').setInputFiles("public/slide.png");
  const preview = page.locator(".result .notionsesh-preview");
  await preview.waitFor({ timeout: 10000 });
  assert.match(await preview.innerText(), /Difficulty \(★☆☆\) \(★★☆\) \(★★★\)/);
  assert.equal(await preview.locator(".katex-error, [style*='color:#cc0000']").count(), 0);
  assert.equal(await preview.locator(".ob-equation-block .katex").count(), 2);
  assert.equal(await preview.locator(".katex .tag").count(), 2);
  assert.equal(await preview.locator(".katex").count(), 4);
  assert.equal(await preview.locator("pre").innerText(), "a & b");
  assert.equal(await preview.locator("table code").innerText(), "\\unknowncmd");
  assert.match(await preview.locator("table").innerText(), /★☆☆/);
  await page.getByRole("button", { name: "Copy for Notion", exact: true }).click();
  const result = await page.waitForFunction(() => window.copyResult);
  const data = await result.jsonValue();
  assert.ok(data["text/markdown"].includes("where $x$ is known."));
  assert.ok(data["text/markdown"].includes("`\\madeUp{z}`"));
  const { blocks } = JSON.parse(data["text/_notion-blocks-v3-production"]);
  const values = blocks.map(b => b.blockSubtree.block[b.blockId].value);
  assert.deepEqual(values.filter(v => v.type === "equation").map(v => v.properties.title[0][0]),
    ["x=y\\tag{2.3}", "z=3\\tag{2.4}"]);
  assert.ok(values.some(v => v.type === "divider"));
  console.log("ok OCR preview and clipboard");
  await page.close();
}

try {
  await checkOcr();
  await checkPaste("/", { width: 1280, height: 900 }, ["Copy for Obsidian", "Copy for Notion", "Copy for Google Docs"]);
  await checkPaste("/convert/chatgpt/markdown", { width: 390, height: 844 }, ["Copy for Obsidian"]);
} finally {
  await browser.close();
}
