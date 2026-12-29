// India → Great Britain supply-chain pathway. Single source for the resource page
// AND its PowerPoint (scripts/build-resource-decks.mts). Edit here, then `npm run decks`.
// ponytail: no imports allowed — Node runs this file directly via type stripping.

export type PhaseId = "plan" | "make" | "supply";

export type Phase = { id: PhaseId; label: string; range: string; where: string };

export const phases: Phase[] = [
  { id: "plan", label: "Plan & authorise", range: "01–02", where: "UK / EU" },
  { id: "make", label: "Qualify, make & export", range: "03–06", where: "India" },
  { id: "supply", label: "Import, release & supply", range: "07–11", where: "Great Britain" },
];

export type Stage = { n: number; title: string; phase: PhaseId; items: string[] };

export const stages: Stage[] = [
  {
    n: 1,
    title: "Business & Product Setup",
    phase: "plan",
    items: [
      "Define product portfolio",
      "Confirm UK/EU target market",
      "Establish legal entities",
      "Appoint regulatory lead",
      "Site inspection readiness",
      "Apply for EU/UK GMP certificate",
      "EU/UK inspection",
      "Site approval",
    ],
  },
  {
    n: 2,
    title: "Regulatory Strategy",
    phase: "plan",
    items: [
      "UK/EU legal entity",
      "UK/EU Marketing Authorisation / dossier",
      "Develop a dossier, or buy a dossier or MA",
      "Product classification",
      "UK artwork and leaflet",
      "Pharmacovigilance system",
      "Storage site",
      "QC testing site",
      "QP batch release site (BRS)",
      "Import and distribution licence assessment",
    ],
  },
  {
    n: 3,
    title: "Indian Manufacturing Site",
    phase: "make",
    items: [
      "CDSCO / state licences",
      "GMP-compliant facilities",
      "Approved suppliers (API, excipients, packaging)",
      "Product development",
      "Process validation",
      "Stability studies",
      "BA/BE studies",
      "Batch manufacturing",
      "Quality control testing",
      "Batch documentation",
    ],
  },
  {
    n: 4,
    title: "Supplier & Site Approval",
    phase: "make",
    items: [
      "Technical agreement",
      "Quality agreement",
      "Vendor qualification",
      "GMP audit and certification",
      "Change-control process",
      "Data-integrity review",
      "QP audit",
      "API audit",
      "QP declaration (QPD)",
      "Named on MA / dossier",
    ],
  },
  {
    n: 5,
    title: "Manufacture & Release",
    phase: "make",
    items: [
      "Production planning",
      "Packaging and labelling",
      "QC testing",
      "Stability monitoring",
      "Deviation / CAPA review",
      "Indian batch release",
      "Certificate of Analysis",
    ],
  },
  {
    n: 6,
    title: "Export from India",
    phase: "make",
    items: [
      "Export documentation",
      "Commercial invoice",
      "Packing list",
      "Certificate of Origin",
      "Shipment route map",
      "Customs clearance",
      "Transport study",
      "Customs broker appointment",
    ],
  },
  {
    n: 7,
    title: "Import into Great Britain",
    phase: "supply",
    items: [
      "MIA site",
      "Appoint a QP",
      "UK storage importer identified",
      "MIA / MHRA licence check",
      "Import QC testing",
      "Analytical method transfer (AMT)",
      "Customs and tariff entry",
      "GDP-compliant transport",
      "Receipt and quarantine",
      "Import documentation",
    ],
  },
  {
    n: 8,
    title: "UK Quality Release",
    phase: "supply",
    items: [
      "UK Qualified Person review",
      "Batch certification",
      "Product released from quarantine",
      "Serialisation checks, where applicable",
      "Appoint QPPV",
      "PV monitoring",
    ],
  },
  {
    n: 9,
    title: "UK GDP Warehousing",
    phase: "supply",
    items: [
      "Licensed UK premises",
      "Responsible Person (RP)",
      "FEFO stock rotation",
      "Temperature monitoring",
      "Security and pest control",
      "Stock reconciliation",
    ],
  },
  {
    n: 10,
    title: "UK Distribution",
    phase: "supply",
    items: [
      "Customer qualification",
      "Order processing",
      "Pick, pack and dispatch",
      "GDP transport",
      "Delivery confirmation",
      "Returns and recalls",
    ],
  },
  {
    n: 11,
    title: "Ongoing Compliance",
    phase: "supply",
    items: [
      "Complaints and recalls",
      "Pharmacovigilance reports",
      "Product quality reviews",
      "Audits and self-inspection",
      "Regulatory variations",
      "Continuous improvement",
    ],
  },
];

export type StageGroup = { n: string; title: string; summary: string; stages: number[] };

/** The deck's section slides / the page's chapters — stages paired as in the source deck. */
export const stageGroups: StageGroup[] = [
  { n: "01", title: "Market & regulatory readiness", summary: "Establish the UK proposition and the regulatory route before supply is initiated.", stages: [1, 2] },
  { n: "02", title: "Indian site & supplier qualification", summary: "Confirm that the manufacturing site, suppliers and quality systems are suitable.", stages: [3, 4] },
  { n: "03", title: "Manufacture & export", summary: "Control production, batch disposition and the export hand-off from India.", stages: [5, 6] },
  { n: "04", title: "UK import & quality release", summary: "Manage import controls, receipt, quarantine and Qualified Person certification.", stages: [7, 8] },
  { n: "05", title: "UK storage & distribution", summary: "Maintain compliant storage and deliver product through qualified channels.", stages: [9, 10] },
  { n: "06", title: "Ongoing compliance", summary: "A continuous lifecycle responsibility that remains active after commercial distribution begins.", stages: [11] },
];

export const controlPoints = ["Documented responsibilities", "Quality oversight", "Traceability", "GDP/GMP compliance"];

export const lifecycleActions = [
  "Monitor product quality",
  "Maintain pharmacovigilance",
  "Review audits and variations",
  "Drive continuous improvement",
];

export const supplyChainDeck = {
  file: "/downloads/india-to-great-britain-pharmaceutical-supply-chain.pptx",
  slides: stageGroups.length + 3,
};
