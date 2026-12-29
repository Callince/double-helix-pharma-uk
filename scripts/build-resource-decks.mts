// Builds the downloadable PowerPoints in public/downloads/ from lib/resources/*.ts,
// so each deck always matches its web page. Run after editing that data:
//   npm run decks        (Node ≥ 22.18 — runs the TypeScript data files directly)
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { checklistSections, checklistTotal, checklistDeck } from "../lib/resources/gmp-checklist.ts";
import {
  phases,
  stages,
  stageGroups,
  controlPoints,
  lifecycleActions,
  supplyChainDeck,
  type PhaseId,
} from "../lib/resources/supply-chain.ts";

const require = createRequire(import.meta.url);
const PptxGenJS = require("pptxgenjs");
const JSZip = require(require.resolve("jszip", { paths: [path.dirname(require.resolve("pptxgenjs"))] }));

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LOGO = path.join(ROOT, "public/logo-email.png"); // 360×118, transparent
const LOGO_AR = 360 / 118;

// Brand tokens — mirror app/globals.css (@theme).
const C = {
  navy: "042A63", deep: "001A45", blue: "2F6FB0", teal: "0AA6E2", tealInk: "136C9C", cyan: "45C7F2",
  green: "47AE3A", greenInk: "237A1F", lime: "8ACE3A", surface: "F3F7FA", line: "E1E8EE",
  ink: "243748", muted: "5F7283", white: "FFFFFF", mist: "C3D2E4", ring: "BFDCEE",
};
const HEAD = "Georgia";
const BODY = "Calibri";
const W = 13.333, H = 7.5, M = 0.6;
const SITE = "https://doublehelixpharma.co.uk";
const CONTACT = "info@doublehelixpharma.co.uk  ·  +44 7909 174355";

// Phase colours: `fill` carries white text (AA), `soft` is decorative, `tint` is a card wash.
const PH: Record<PhaseId, { fill: string; soft: string; tint: string }> = {
  plan: { fill: C.navy, soft: C.blue, tint: "E8EEF7" },
  make: { fill: C.greenInk, soft: C.green, tint: "EAF5E8" },
  supply: { fill: C.tealInk, soft: C.teal, tint: "E4F3FA" },
};
const pad = (n: number) => String(n).padStart(2, "0");

/* ------------------------------ shared frame ------------------------------ */

function newDeck(title: string, footer: string) {
  const pres = new PptxGenJS();
  pres.layout = "LAYOUT_WIDE";
  pres.theme = { headFontFace: HEAD, bodyFontFace: BODY };
  pres.author = "Double Helix Pharma UK Ltd";
  pres.company = "Double Helix Pharma UK Ltd";
  pres.title = title;

  pres.defineSlideMaster({
    title: "DH Content",
    background: { color: C.white },
    objects: [
      { image: { path: LOGO, x: W - M - 1.55, y: 0.4, w: 1.55, h: 1.55 / LOGO_AR } },
      { text: { text: footer, options: { x: M, y: H - 0.5, w: 9.5, h: 0.3, fontFace: BODY, fontSize: 9, bold: true, color: C.muted, charSpacing: 1, margin: 0 } } },
      { placeholder: { options: { name: "title", type: "title", x: M, y: 0.72, w: 9.4, h: 0.72, fontFace: HEAD, fontSize: 30, color: C.navy, margin: 0, valign: "middle", align: "left" }, text: "" } },
    ],
    slideNumber: { x: W - M - 0.6, y: H - 0.5, w: 0.6, h: 0.3, fontFace: BODY, fontSize: 9, bold: true, color: C.muted, align: "right" },
  });
  for (const [name, y, h, size] of [["DH Cover", 2.4, 1.75, 40], ["DH Closing", 1.6, 1.4, 34]] as const) {
    pres.defineSlideMaster({
      title: name,
      background: { color: C.deep },
      objects: [
        { placeholder: { options: { name: "title", type: "title", x: M, y, w: 8.2, h, fontFace: HEAD, fontSize: size, color: C.white, margin: 0, valign: "top", align: "left" }, text: "" } },
      ],
    });
  }
  return pres;
}

/** Text box with the deck's defaults; always a fresh options object (pptxgenjs mutates them). */
const tx = (slide: any, text: any, o: Record<string, unknown>) =>
  slide.addText(text, { isTextBox: true, margin: 0, fontFace: BODY, color: C.ink, ...o });

function header(slide: any, kicker: string, title: string, sub?: string, subW = 7.7) {
  tx(slide, kicker.toUpperCase(), { x: M, y: 0.42, w: 9.4, h: 0.3, fontSize: 11, bold: true, color: C.tealInk, charSpacing: 2 });
  slide.addText(title, { placeholder: "title" });
  if (sub) tx(slide, sub, { x: M, y: 1.46, w: subW, h: 0.42, fontSize: 14, color: C.muted });
}

/** Progress dots under the logo — the deck's repeating "you are here" motif. */
function tracker(pres: any, slide: any, total: number, active: number[], colorOf: (i: number) => string) {
  const d = 0.3, gap = 0.08, w = total * d + (total - 1) * gap, x0 = W - M - w, y = 1.5;
  slide.addShape(pres.shapes.LINE, { x: x0 + d / 2, y: y + d / 2, w: w - d, h: 0, line: { color: C.line, width: 1.5 } });
  for (let i = 1; i <= total; i++) {
    const on = active.includes(i);
    slide.addText(String(i), {
      shape: pres.shapes.OVAL, x: x0 + (i - 1) * (d + gap), y, w: d, h: d, margin: 0,
      fill: { color: on ? colorOf(i) : C.white }, line: { color: on ? colorOf(i) : C.line, width: 1 },
      fontFace: BODY, fontSize: 9, bold: true, align: "center", valign: "middle", color: on ? C.white : C.muted,
    });
  }
}

/** A vector double helix from native shapes — crisp at any size, brand-coloured. */
function helix(pres: any, slide: any, { x, y, w, h, n = 17, turn = 0.55 }: { x: number; y: number; w: number; h: number; n?: number; turn?: number }) {
  const cx = x + w / 2, A = w / 2 - 0.2, step = (h - 0.4) / (n - 1);
  for (let i = 0; i < n; i++) {
    const t = i * turn, s = Math.sin(t), depth = Math.cos(t);
    const yy = y + 0.2 + i * step, xa = cx + A * s, xb = cx - A * s;
    const node = (nx: number, z: number, color: string) => {
      const r = 0.08 + 0.07 * (z + 1) / 2;
      slide.addShape(pres.shapes.OVAL, { x: nx - r, y: yy - r, w: r * 2, h: r * 2, fill: { color, transparency: z < 0 ? 45 : 0 }, line: { type: "none" } });
    };
    // draw the far node first so the near one overlaps it
    const far = depth >= 0 ? [xb, -depth, C.cyan] : [xa, depth, C.lime];
    const near = depth >= 0 ? [xa, depth, C.lime] : [xb, -depth, C.cyan];
    node(far[0] as number, far[1] as number, far[2] as string);
    if (Math.abs(xa - xb) > 0.06) {
      slide.addShape(pres.shapes.LINE, { x: Math.min(xa, xb), y: yy, w: Math.abs(xa - xb), h: 0, line: { color: C.blue, width: 1.5, transparency: 25 } });
    }
    node(near[0] as number, near[1] as number, near[2] as string);
  }
}

function logoChip(pres: any, slide: any) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 0.55, w: 2.15, h: 0.8, rectRadius: 0.12, fill: { color: C.white }, line: { type: "none" } });
  slide.addImage({ path: LOGO, x: M + 0.17, y: 0.55 + 0.105, w: 1.8, h: 1.8 / LOGO_AR, altText: "Double Helix Pharma" });
}

function closingFooter(slide: any, disclaimer: string) {
  tx(slide, [
    { text: "doublehelixpharma.co.uk/contact", options: { hyperlink: { url: `${SITE}/contact` }, color: C.cyan, bold: true } },
    { text: `   ·   ${CONTACT}`, options: { color: C.mist } },
  ], { x: M, y: 6.3, w: 8.2, h: 0.35, fontSize: 13 });
  tx(slide, disclaimer, { x: M, y: 6.78, w: 8.2, h: 0.4, fontSize: 9, color: "8FA3BD" });
}

function serviceRows(slide: any, rows: { name: string; desc: string }[], y0: number) {
  rows.forEach((r, i) => {
    const y = y0 + i * 0.6;
    slide.addShape("rect", { x: M, y: y + 0.11, w: 0.16, h: 0.16, fill: { color: C.lime }, line: { type: "none" } });
    tx(slide, [
      { text: r.name, options: { bold: true, color: C.white } },
      { text: `  —  ${r.desc}`, options: { color: C.mist } },
    ], { x: M + 0.35, y, w: 7.6, h: 0.38, fontSize: 15, valign: "middle" });
  });
}

async function save(pres: any, publicPath: string) {
  const file = path.join(ROOT, "public", publicPath);
  mkdirSync(path.dirname(file), { recursive: true });
  await pres.writeFile({ fileName: file });
  // pptxgenjs hard-codes Office's palette; write the brand palette into the theme so
  // shapes users add in PowerPoint pick up Double Helix colours.
  const zip = await JSZip.loadAsync(readFileSync(file));
  const part = "ppt/theme/theme1.xml";
  const xml: string = await zip.file(part).async("string");
  const c = (n: string, v: string) => `<a:${n}><a:srgbClr val="${v}"/></a:${n}>`;
  const scheme = `<a:clrScheme name="Double Helix">${c("dk1", C.ink)}${c("lt1", C.white)}${c("dk2", C.navy)}${c("lt2", C.surface)}${c("accent1", C.teal)}${c("accent2", C.green)}${c("accent3", C.blue)}${c("accent4", C.lime)}${c("accent5", C.tealInk)}${c("accent6", C.muted)}${c("hlink", C.tealInk)}${c("folHlink", C.blue)}</a:clrScheme>`;
  const next = xml.replace(/<a:clrScheme[\s\S]*?<\/a:clrScheme>/, scheme).replace(/(<a:theme\b[^>]*?\sname=")[^"]*"/, '$1Double Helix"');
  if (!next.includes('name="Double Helix"')) throw new Error("theme colour scheme not found");
  zip.file(part, next);
  const out = new JSZip(); // copy files only — folder entries break OneDrive/SharePoint previews
  for (const [name, entry] of Object.entries<any>(zip.files)) if (!entry.dir) out.file(name, await entry.async("uint8array"), { createFolders: false });
  writeFileSync(file, await out.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  console.log("wrote", path.relative(ROOT, file));
}

/* ----------------------- India → Great Britain deck ----------------------- */

async function buildSupplyChain() {
  const pres = newDeck("India to Great Britain Pharmaceutical Supply Chain", "DOUBLE HELIX PHARMA UK LTD   ·   INDIA → GREAT BRITAIN PHARMACEUTICAL SUPPLY CHAIN");
  const stageColor = (n: number) => PH[stages[n - 1].phase].fill;

  // 1 — Cover
  pres.addSection({ title: "Introduction" });
  let s = pres.addSlide({ masterName: "DH Cover", sectionTitle: "Introduction" });
  logoChip(pres, s);
  helix(pres, s, { x: 9.2, y: 0.3, w: 3.4, h: 6.9 });
  tx(s, "END-TO-END OPERATING MODEL", { x: M, y: 2.0, w: 7.6, h: 0.3, fontSize: 12, bold: true, color: C.cyan, charSpacing: 3 });
  s.addText([{ text: "India to Great Britain", options: { breakLine: true } }, { text: "Pharmaceutical Supply Chain" }], { placeholder: "title" });
  tx(s, "A practical 11-step pathway from product setup and Indian manufacture to UK release, distribution and ongoing compliance.", { x: M, y: 4.05, w: 6.9, h: 0.85, fontSize: 17, color: C.mist });
  const stepX = (i: number) => M + 0.12 + i * 1.75;
  s.addShape(pres.shapes.LINE, { x: stepX(0), y: 5.62, w: stepX(3) - stepX(0), h: 0, line: { color: "3B5378", width: 1.5 } });
  ["Set up", "Make", "Move", "Release"].forEach((label, i) => {
    s.addShape(pres.shapes.OVAL, { x: stepX(i) - 0.13, y: 5.49, w: 0.26, h: 0.26, fill: { color: [C.blue, C.green, C.teal, C.lime][i] }, line: { color: C.deep, width: 2 } });
    tx(s, label.toUpperCase(), { x: stepX(i) - 0.12, y: 5.85, w: 1.4, h: 0.28, fontSize: 11, bold: true, color: C.white, charSpacing: 2 });
  });
  tx(s, [
    { text: "doublehelixpharma.co.uk", options: { hyperlink: { url: SITE }, color: C.cyan, bold: true } },
    { text: "   ·   11 STAGES   ·   3 PHASES", options: { color: "8FA3BD", bold: true, charSpacing: 1 } },
  ], { x: M, y: 6.75, w: 7.6, h: 0.3, fontSize: 11 });

  // 2 — Overview: three phase columns
  s = pres.addSlide({ masterName: "DH Content", sectionTitle: "Introduction" });
  header(s, "Overview", "The 11-stage journey", "A sequential operating pathway linking UK market readiness, Indian supply, import, release and distribution.", 10.2);
  const colW = (W - 2 * M - 2 * 0.5) / 3, top = 2.15, colH = 4.0;
  phases.forEach((p, i) => {
    const x = M + i * (colW + 0.5), c = PH[p.id];
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: top, w: colW, h: colH, rectRadius: 0.12, fill: { color: c.tint }, line: { type: "none" } });
    s.addText(p.range, { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.16, x: x + 0.3, y: top + 0.3, w: 0.85, h: 0.32, margin: 0, fill: { color: c.fill }, line: { type: "none" }, fontFace: BODY, fontSize: 11, bold: true, color: C.white, align: "center", valign: "middle" });
    tx(s, p.where.toUpperCase(), { x: x + 1.3, y: top + 0.3, w: colW - 1.5, h: 0.32, fontSize: 11, bold: true, color: c.fill, charSpacing: 2, valign: "middle" });
    tx(s, p.label, { x: x + 0.3, y: top + 0.72, w: colW - 0.5, h: 0.45, fontFace: HEAD, fontSize: 18, color: C.navy, valign: "middle" });
    stages.filter((st) => st.phase === p.id).forEach((st, j) => {
      const y = top + 1.4 + j * 0.5;
      s.addText(pad(st.n), { shape: pres.shapes.OVAL, x: x + 0.3, y, w: 0.38, h: 0.38, margin: 0, fill: { color: c.fill }, line: { type: "none" }, fontFace: BODY, fontSize: 11, bold: true, color: C.white, align: "center", valign: "middle" });
      tx(s, st.title, { x: x + 0.85, y, w: colW - 1.05, h: 0.38, fontSize: 14, color: C.ink, valign: "middle" });
    });
    if (i < phases.length - 1) {
      s.addShape(pres.shapes.CHEVRON, { x: x + colW + 0.15, y: top + colH / 2 - 0.2, w: 0.2, h: 0.4, fill: { color: C.mist }, line: { type: "none" } });
    }
  });
  tx(s, "CONTROL POINTS THROUGHOUT", { x: M, y: 6.36, w: 2.5, h: 0.36, fontSize: 10, bold: true, color: C.muted, charSpacing: 1, valign: "middle" });
  const pillW = (W - M - 3.2 - 3 * 0.15) / 4;
  controlPoints.forEach((cp, i) => {
    s.addText(cp, { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.18, x: 3.2 + i * (pillW + 0.15), y: 6.36, w: pillW, h: 0.36, margin: 0, fill: { color: C.white }, line: { color: C.line, width: 1 }, fontFace: BODY, fontSize: 12, color: C.ink, align: "center", valign: "middle" });
  });

  // 3–7 — Stage pairs
  pres.addSection({ title: "Stages" });
  for (const g of stageGroups.filter((x) => x.stages.length === 2)) {
    const pair = g.stages.map((n) => stages[n - 1]);
    const phase = phases.find((p) => p.id === pair[0].phase)!;
    s = pres.addSlide({ masterName: "DH Content", sectionTitle: "Stages" });
    header(s, `Stages ${pad(g.stages[0])}–${pad(g.stages[1])}   ·   ${phase.label}`, g.title, g.summary);
    tracker(pres, s, stages.length, g.stages, stageColor);
    const cardW = (W - 2 * M - 0.4) / 2;
    pair.forEach((st, i) => {
      const x = M + i * (cardW + 0.4), y = 2.15, c = PH[st.phase];
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: cardW, h: 4.45, rectRadius: 0.12, fill: { color: C.surface }, line: { type: "none" } });
      s.addText(pad(st.n), { shape: pres.shapes.OVAL, x: x + 0.35, y: y + 0.33, w: 0.7, h: 0.7, margin: 0, fill: { color: c.fill }, line: { type: "none" }, fontFace: HEAD, fontSize: 20, color: C.white, align: "center", valign: "middle" });
      tx(s, st.title, { x: x + 1.25, y: y + 0.3, w: cardW - 1.55, h: 0.45, fontFace: HEAD, fontSize: 20, color: C.navy, valign: "middle" });
      tx(s, `STAGE ${pad(st.n)}   ·   ${st.items.length} KEY ACTIVITIES`, { x: x + 1.25, y: y + 0.76, w: cardW - 1.55, h: 0.26, fontSize: 10, bold: true, color: C.muted, charSpacing: 1 });
      st.items.forEach((item, j) => {
        const ry = y + 1.28 + j * 0.3;
        s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.42, y: ry + 0.065, w: 0.17, h: 0.17, rectRadius: 0.03, fill: { color: C.white }, line: { color: c.soft, width: 1.25 } });
        tx(s, item, { x: x + 0.78, y: ry, w: cardW - 1.1, h: 0.3, fontSize: 14, valign: "middle" });
      });
    });
  }

  // 8 — Ongoing compliance (lifecycle)
  const life = stages[10], g11 = stageGroups[stageGroups.length - 1];
  s = pres.addSlide({ masterName: "DH Content", sectionTitle: "Stages" });
  header(s, `Stage 11   ·   Lifecycle`, g11.title, g11.summary);
  tracker(pres, s, stages.length, [11], stageColor);
  const cx = 3.56, cy = 4.4, rx = 2.15, ry = 1.9;
  s.addShape(pres.shapes.OVAL, { x: cx - rx, y: cy - ry, w: rx * 2, h: ry * 2, fill: { type: "none" } as any, line: { color: C.ring, width: 2, dashType: "dash" } });
  s.addText([
    { text: "11", options: { fontFace: HEAD, fontSize: 26, breakLine: true } },
    { text: "Ongoing compliance", options: { fontSize: 11, bold: true } },
  ], { shape: pres.shapes.OVAL, x: cx - 0.7, y: cy - 0.7, w: 1.4, h: 1.4, margin: 0.05, fill: { color: PH.supply.fill }, line: { type: "none" }, fontFace: BODY, color: C.white, align: "center", valign: "middle" });
  life.items.forEach((item, i) => {
    const a = (-90 + i * 60) * (Math.PI / 180), nw = 2.2, nh = 0.6;
    s.addText(item, { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.12, x: cx + rx * Math.cos(a) - nw / 2, y: cy + ry * Math.sin(a) - nh / 2, w: nw, h: nh, margin: 0.05, fill: { color: C.white }, line: { color: PH.supply.soft, width: 1.25 }, fontFace: BODY, fontSize: 13, color: C.ink, align: "center", valign: "middle" });
  });
  const px = 6.95, pw = W - M - px;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: px, y: 2.15, w: pw, h: 4.45, rectRadius: 0.14, fill: { color: C.deep }, line: { type: "none" } });
  tx(s, "AFTER FIRST SUPPLY", { x: px + 0.5, y: 2.6, w: pw - 1, h: 0.3, fontSize: 11, bold: true, color: C.cyan, charSpacing: 2 });
  tx(s, "Keep the system in control", { x: px + 0.5, y: 2.95, w: pw - 1, h: 0.6, fontFace: HEAD, fontSize: 26, color: C.white, valign: "middle" });
  lifecycleActions.forEach((act, i) => {
    const y = 3.95 + i * 0.6;
    s.addText(String(i + 1), { shape: pres.shapes.OVAL, x: px + 0.5, y, w: 0.38, h: 0.38, margin: 0, fill: { color: C.lime }, line: { type: "none" }, fontFace: BODY, fontSize: 12, bold: true, color: C.deep, align: "center", valign: "middle" });
    tx(s, act, { x: px + 1.08, y, w: pw - 1.5, h: 0.38, fontSize: 16, color: C.white, valign: "middle" });
  });

  // 9 — Closing
  pres.addSection({ title: "Next steps" });
  s = pres.addSlide({ masterName: "DH Closing", sectionTitle: "Next steps" });
  logoChip(pres, s);
  helix(pres, s, { x: 9.2, y: 0.3, w: 3.4, h: 6.9 });
  s.addText([{ text: "Bringing a medicine", options: { breakLine: true } }, { text: "from India to the UK?" }], { placeholder: "title" });
  tx(s, "We support the stages that carry the most regulatory risk — from Indian site and supplier qualification to QP certification and GDP distribution.", { x: M, y: 2.85, w: 7.6, h: 0.8, fontSize: 16, color: C.mist });
  serviceRows(s, [
    { name: "Supplier & Vendor Management", desc: "stages 03–04" },
    { name: "Contract QP, RP & RPi", desc: "stages 07–09" },
    { name: "Site Readiness (MIA / WDA)", desc: "stages 07 & 09" },
    { name: "GDP Transport & Supply Chain", desc: "stages 06 & 10" },
  ], 3.85);
  closingFooter(s, "A guide only — confirm against current MHRA guidance, EudraLex Vol. 4 and your own licence conditions. © Double Helix Pharma UK Ltd.");

  await save(pres, supplyChainDeck.file);
}

/* ------------------------- GMP readiness checklist ------------------------- */

async function buildChecklist() {
  const pres = newDeck("GMP Inspection-Readiness Checklist", "DOUBLE HELIX PHARMA UK LTD   ·   GMP INSPECTION-READINESS CHECKLIST");
  const total = checklistSections.length;

  // 1 — Cover
  pres.addSection({ title: "Introduction" });
  let s = pres.addSlide({ masterName: "DH Cover", sectionTitle: "Introduction" });
  logoChip(pres, s);
  helix(pres, s, { x: 9.2, y: 0.3, w: 3.4, h: 6.9 });
  tx(s, "FREE RESOURCE   ·   QP-BUILT", { x: M, y: 2.0, w: 7.6, h: 0.3, fontSize: 12, bold: true, color: C.cyan, charSpacing: 3 });
  s.addText([{ text: "GMP Inspection-Readiness", options: { breakLine: true } }, { text: "Checklist" }], { placeholder: "title" });
  tx(s, "The areas an MHRA inspector examines, and the checkpoints to work through before they arrive.", { x: M, y: 4.05, w: 6.9, h: 0.85, fontSize: 17, color: C.mist });
  [[String(total), "AREAS"], [String(checklistTotal), "CHECKPOINTS"], ["3", "SCORES: MET · PARTIAL · GAP"]].forEach(([big, label], i) => {
    const x = M + i * 1.75;
    tx(s, big, { x, y: 5.3, w: 1.5, h: 0.62, fontFace: HEAD, fontSize: 36, color: C.white });
    tx(s, label, { x, y: 5.95, w: i === 2 ? 3.2 : 1.6, h: 0.28, fontSize: 10, bold: true, color: "8FA3BD", charSpacing: 1 });
  });
  tx(s, [{ text: "doublehelixpharma.co.uk", options: { hyperlink: { url: `${SITE}/resources/gmp-inspection-readiness-checklist` }, color: C.cyan, bold: true } }], { x: M, y: 6.75, w: 7.6, h: 0.3, fontSize: 11 });

  // 2 — The ten areas
  s = pres.addSlide({ masterName: "DH Content", sectionTitle: "Introduction" });
  header(s, "Overview", `${total} areas an inspector examines`, "Work area by area. Score every checkpoint, then turn the gaps into CAPA.", 10.2);
  const tw = (W - 2 * M - 4 * 0.25) / 5, th = 1.9;
  checklistSections.forEach((sec, i) => {
    const x = M + (i % 5) * (tw + 0.25), y = 2.15 + Math.floor(i / 5) * (th + 0.2);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: tw, h: th, rectRadius: 0.1, fill: { color: C.surface }, line: { type: "none" } });
    tx(s, sec.n, { x: x + 0.2, y: y + 0.18, w: 1, h: 0.4, fontFace: HEAD, fontSize: 22, color: C.tealInk });
    tx(s, sec.title, { x: x + 0.2, y: y + 0.6, w: tw - 0.35, h: 0.72, fontSize: 13, bold: true, color: C.navy, valign: "top" });
    tx(s, sec.ref, { x: x + 0.2, y: y + 1.32, w: tw - 0.35, h: 0.24, fontSize: 10, color: C.muted });
    tx(s, `${sec.items.length} CHECKPOINTS`, { x: x + 0.2, y: y + 1.56, w: tw - 0.35, h: 0.22, fontSize: 9, bold: true, color: C.greenInk, charSpacing: 1 });
  });
  tx(s, "HOW TO SCORE", { x: M, y: 6.36, w: 1.5, h: 0.36, fontSize: 10, bold: true, color: C.muted, charSpacing: 1, valign: "middle" });
  [["Met", "evidence in place and current", "47AE3A"], ["Partial", "incomplete or out of date", "E0A100"], ["Gap", "missing; prioritise for CAPA", "D64545"]].forEach(([k, v, dot], i) => {
    const x = 2.2 + i * 3.55;
    s.addShape(pres.shapes.OVAL, { x, y: 6.45, w: 0.18, h: 0.18, fill: { color: dot }, line: { type: "none" } });
    tx(s, [{ text: k, options: { bold: true } }, { text: ` — ${v}`, options: { color: C.muted } }], { x: x + 0.28, y: 6.36, w: 3.2, h: 0.36, fontSize: 12, valign: "middle" });
  });

  // 3–12 — One slide per area, as a working table
  pres.addSection({ title: "Checklist" });
  const cols = [0.6, 6.4, 1.25, 1.5, W - 2 * M - 0.6 - 6.4 - 1.25 - 1.5];
  const cell = (text: string, o: Record<string, unknown> = {}) => ({ text, options: { fontFace: BODY, fontSize: 14, color: C.ink, valign: "middle", margin: [0.04, 0.1, 0.04, 0.1], border: { type: "solid", pt: 0.75, color: C.line }, ...o } });
  checklistSections.forEach((sec, i) => {
    s = pres.addSlide({ masterName: "DH Content", sectionTitle: "Checklist" });
    header(s, `Area ${sec.n} of ${pad(total)}   ·   ${sec.ref}`, sec.title, `${sec.items.length} checkpoints — mark each one M (met), P (partial) or G (gap).`);
    tracker(pres, s, total, [i + 1], () => C.tealInk);
    const head = ["#", "Checkpoint", "Status", "Owner", "Evidence / notes"].map((t) => cell(t, { fontSize: 11, bold: true, color: C.white, fill: { color: C.navy }, charSpacing: 1 }));
    const rows = sec.items.map((item, j) => {
      const fill = { color: j % 2 ? C.surface : C.white };
      return [
        cell(`${Number(sec.n)}.${j + 1}`, { fill, fontSize: 12, bold: true, color: C.tealInk }),
        cell(item, { fill }),
        cell("M · P · G", { fill, fontSize: 11, color: "A3B2C2", align: "center" }),
        cell("", { fill }),
        cell("", { fill }),
      ];
    });
    s.addTable([head, ...rows], { x: M, y: 2.15, w: W - 2 * M, colW: cols, rowH: [0.42, ...rows.map(() => 0.66)] });
  });

  // 13 — Scorecard
  pres.addSection({ title: "Scorecard & next steps" });
  s = pres.addSlide({ masterName: "DH Content", sectionTitle: "Scorecard & next steps" });
  header(s, "Summary", "Readiness scorecard", "Total each area, then focus CAPA effort where the gaps cluster.", 10.2);
  const sc = [5.6, 1.5, 1.05, 1.05, 1.05, W - 2 * M - 5.6 - 1.5 - 3.15];
  const sHead = ["Area", "Checkpoints", "Met", "Partial", "Gap", "Priority actions"].map((t, k) => cell(t, { fontSize: 11, bold: true, color: C.white, fill: { color: C.navy }, charSpacing: 1, align: k && k < 5 ? "center" : "left" }));
  const sRows = checklistSections.map((sec, j) => {
    const fill = { color: j % 2 ? C.surface : C.white };
    return [
      cell([{ text: `${sec.n}   `, options: { bold: true, color: C.tealInk } }, { text: sec.title }] as any, { fill }),
      cell(String(sec.items.length), { fill, align: "center" }),
      cell("", { fill }), cell("", { fill }), cell("", { fill }), cell("", { fill }),
    ];
  });
  const sTotal = [cell("Total", { bold: true, fill: { color: C.white } }), cell(String(checklistTotal), { bold: true, align: "center" }), cell(""), cell(""), cell(""), cell("")];
  s.addTable([sHead, ...sRows, sTotal], { x: M, y: 2.1, w: W - 2 * M, colW: sc, rowH: [0.42, ...sRows.map(() => 0.38), 0.38] });

  // 14 — Closing
  s = pres.addSlide({ masterName: "DH Closing", sectionTitle: "Scorecard & next steps" });
  logoChip(pres, s);
  helix(pres, s, { x: 9.2, y: 0.3, w: 3.4, h: 6.9 });
  s.addText([{ text: "Turn the gaps into an", options: { breakLine: true } }, { text: "inspection-ready operation" }], { placeholder: "title" });
  tx(s, "Found items you can't confidently tick? That's exactly where we work.", { x: M, y: 3.0, w: 7.6, h: 0.5, fontSize: 16, color: C.mist });
  serviceRows(s, [
    { name: "GMP & GDP Audits", desc: "gap assessment & mock inspection" },
    { name: "Contract QP / RP / RPi", desc: "QP cover and batch release" },
    { name: "QMS Implementation", desc: "PQS, SOPs and data integrity" },
    { name: "MIA / WDA Site Readiness", desc: "to a clean first inspection" },
  ], 3.75);
  closingFooter(s, "A guide only — confirm against the current EudraLex Vol. 4, MHRA guidance and your own licence conditions. © Double Helix Pharma UK Ltd.");

  await save(pres, checklistDeck.file);
}

await buildSupplyChain();
await buildChecklist();
