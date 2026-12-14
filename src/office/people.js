// The employees and how they are drawn, one small picture per pose.
export const PEOPLE = [
  { id: "manager", name: "Jun", shirt: "#e8e6df", pants: "#2f3b57", hair: "#cfcac0", skin: "#b97f55", style: "short", tie: "#b03a48" },
  { id: "operations", name: "Inday", shirt: "#38a3a5", pants: "#33415c", hair: "#3b2a20", skin: "#e0a878", style: "long" },
  { id: "developer", name: "Dodong", shirt: "#4c8f4f", pants: "#2b2f3a", hair: "#23252e", skin: "#c98d5e", style: "messy" },
  { id: "reviewer", name: "Tess", shirt: "#c2504a", pants: "#3a3f55", hair: "#6b3f26", skin: "#f0c39a", style: "bun", glasses: true },
  { id: "marketer", name: "Jepoy", shirt: "#d98032", pants: "#4a3a52", hair: "#23252e", skin: "#e0a878", style: "cap", cap: "#f1d04b" },
  { id: "support", name: "Weng", shirt: "#d3b03c", pants: "#3c5068", hair: "#70421f", skin: "#c98d5e", style: "long", headset: true },
  { id: "librarian", name: "Bong", shirt: "#8465b8", pants: "#40354f", hair: "#34343f", skin: "#f0c39a", style: "short", glasses: true },
];

export const W = 20;
export const H = 28;
const cache = new Map();

function shade(hex, by) {
  const n = parseInt(hex.slice(1), 16);
  const part = (s) => Math.max(0, Math.min(255, ((n >> s) & 255) + by));
  return `rgb(${part(16)},${part(8)},${part(0)})`;
}

/** dir: down | up | left | right. pose: stand | walk | sit | type. */
export function sprite(p, dir, pose, frame, eyes = "open") {
  const key = [p.id, dir, pose, frame, eyes].join();
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (dir === "left") { g.translate(W, 0); g.scale(-1, 1); }
  const side = dir === "left" || dir === "right";
  const step = pose === "walk" ? frame : 0;
  const bob = step % 2 ? -1 : 0;
  const drop = pose === "sit" || pose === "type" ? 3 : 0;
  const r = (color, x, y, w, h) => { g.fillStyle = color; g.fillRect(x + 2, y + 3, w, h); };
  const up = bob + drop;

  // Legs
  const shoe = "#1d1f29";
  if (drop) {
    if (side) { r(p.pants, 6, 19, 7, 3); r(shoe, 11, 21, 3, 1); }
    else if (dir === "down") { r(p.pants, 4, 19, 8, 3); r(shoe, 4, 22, 3, 1); r(shoe, 9, 22, 3, 1); }
  } else if (side) {
    const a = step === 1 ? 2 : step === 3 ? -2 : 0;
    r(shade(p.pants, -18), 6 - a, 17, 3, 5); r(shoe, 6 - a, 21, 4, 1);
    r(p.pants, 7 + a, 17, 3, 5); r(shoe, 7 + a, 21, 4, 1);
  } else {
    r(p.pants, 5, 17, 3, step === 1 ? 4 : 5); r(shoe, 5, step === 1 ? 20 : 21, 3, 1);
    r(p.pants, 8, 17, 3, step === 3 ? 4 : 5); r(shoe, 8, step === 3 ? 20 : 21, 3, 1);
  }

  // Body and arms
  const dark = shade(p.shirt, -28);
  const tap = pose === "type" ? (frame % 2 ? 1 : 0) : 0;
  if (side) {
    r(p.shirt, 5, 11 + up, 6, 7);
    if (pose === "type") { r(dark, 8, 13 + up, 4, 2); r(p.skin, 12, 13 + up + tap, 2, 2); }
    else {
      const swing = step === 1 ? -2 : step === 3 ? 2 : 0;
      r(dark, 7 + swing / 2, 12 + up, 2, 4); r(p.skin, 7 + swing, 16 + up, 2, 2);
    }
  } else {
    r(p.shirt, 4, 11 + up, 8, 7);
    const raise = pose === "type" ? -3 : 0;
    r(dark, 2, 12 + up, 2, 4 + raise); r(dark, 12, 12 + up, 2, 4 + raise);
    r(p.skin, 2, 16 + up + raise - tap, 2, 2); r(p.skin, 12, 16 + up + raise - (pose === "type" ? 1 - tap : 0), 2, 2);
    if (p.tie && dir === "down") r(p.tie, 7, 11 + up, 2, 5);
  }

  // Head
  const hair = p.hair, light = shade(p.hair, 22);
  r(p.skin, 3, 2 + up, 10, 9);
  if (dir === "up") {
    r(hair, 3, 0 + up, 10, 9); r(light, 5, 1 + up, 4, 1);
    if (p.style === "long") r(hair, 3, 8 + up, 10, 6);
  } else if (side) {
    r(hair, 3, 0 + up, 10, 4); r(hair, 3, 3 + up, 4, 6); r(light, 6, 1 + up, 4, 1);
    if (p.style === "long") r(hair, 2, 7 + up, 4, 7);
    r(p.skin, 6, 7 + up, 1, 2);
  } else {
    r(hair, 3, 0 + up, 10, 4); r(hair, 3, 3 + up, 1, 4); r(hair, 12, 3 + up, 1, 4); r(light, 5, 1 + up, 4, 1);
    if (p.style === "long") { r(hair, 2, 4 + up, 2, 9); r(hair, 12, 4 + up, 2, 9); }
  }
  if (p.style === "messy") { r(hair, 4, -1 + up, 2, 1); r(hair, 8, -1 + up, 3, 1); if (dir === "down") r(hair, 6, 4 + up, 2, 1); }
  if (p.style === "bun") r(hair, side ? 2 : 6, -2 + up, 4, 3);
  if (p.style === "cap") {
    r(p.cap, 3, -1 + up, 10, 4);
    if (dir === "down") r(shade(p.cap, -35), 3, 3 + up, 10, 1);
    if (side) r(shade(p.cap, -35), 10, 2 + up, 5, 1);
  }

  // Face
  const ink = "#23202b";
  if (dir !== "up") {
    const open = eyes === "open";
    const eye = (x) => (open ? r(ink, x, 5 + up, 1, 2) : r(shade(p.skin, -60), x - 0, 6 + up, 2, 1));
    if (side) eye(10); else { eye(5); eye(open ? 10 : 9); }
    if (p.glasses) {
      const lens = "rgba(225,240,255,.55)";
      if (side) { r(lens, 9, 5 + up, 3, 2); r(ink, 6, 5 + up, 3, 1); if (open) eye(10); }
      else { r(lens, 4, 5 + up, 3, 2); r(lens, 9, 5 + up, 3, 2); r(ink, 7, 5 + up, 2, 1); eye(5); eye(open ? 10 : 9); }
    }
    if (!side) r(shade(p.skin, -38), 7, 9 + up, 2, 1);
  }
  if (p.headset) {
    r("#2c303c", 3, -1 + up, 10, 1);
    if (side) r("#2c303c", 6, 4 + up, 2, 3); else { r("#2c303c", 2, 4 + up, 1, 3); r("#2c303c", 13, 4 + up, 1, 3); }
  }

  // Thin dark outline, so people stand out from the furniture
  const image = g.getImageData(0, 0, W, H);
  const src = image.data.slice();
  const solid = (x, y) => x >= 0 && y >= 0 && x < W && y < H && src[(y * W + x) * 4 + 3] > 120;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) {
      image.data.set([27, 24, 36, 255], (y * W + x) * 4);
    }
  }
  g.putImageData(image, 0, 0);
  cache.set(key, c);
  return c;
}
