// Run with node --test scripts/pdf-ratings.test.mjs (Node 22.18+).
import test from "node:test";
import assert from "node:assert/strict";
import { readRatings, restoreRatings } from "../lib/pdf-ratings.ts";

const viewport = { scale: 1, rotation: 0, convertToViewportPoint: (x, y) => [x, y] };
const page = {
  getTextContent: async () => ({ items: [
    { str: "4. Example problem", transform: [16, 0, 0, 16, 10, 90] },
    { str: "⋆⋆⋆", transform: [16, 0, 0, 16, 200, 90], width: 48, height: 16 },
  ] }),
};

test("use printed stars and exercise number only for the corresponding PDF heading", async () => {
  const context = {
    getImageData: (x, y) => {
      assert.equal(y, 83);
      return { data: new Uint8ClampedArray(36).fill(x === 207 ? 0 : 255) };
    },
  };
  const hints = await readRatings(page, viewport, context);
  const wrong = String.raw`1. **Example problem** ( $\bigstar\begin{smallmatrix}z&z\\z&z\end{smallmatrix}\bigstar$)`;
  const equation = String.raw`$A=\begin{smallmatrix}z&z\\z&z\end{smallmatrix}$`;
  const unrelated = wrong.replace("Example problem", "Other problem");
  const tail = "\n\n" + equation + "\n\n" + unrelated;
  assert.equal(restoreRatings(wrong + tail, hints), "**4.** **Example problem** (★☆☆)" + tail);
  assert.equal(restoreRatings(wrong, []), wrong);
  assert.equal(restoreRatings(wrong, [...hints, ...hints]), wrong);
});

test("skip uncertain pixels and rotated text", async () => {
  const context = { getImageData: () => ({ data: new Uint8ClampedArray(36).fill(255, 16) }) };
  assert.deepEqual(await readRatings(page, viewport, context), []);
  assert.deepEqual(await readRatings(page, { ...viewport, rotation: 90 }, context), []);
});
