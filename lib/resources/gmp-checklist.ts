// Single source for the GMP checklist page AND its PowerPoint
// (scripts/build-resource-decks.mts). Edit here, then run `npm run decks`.
// ponytail: no imports allowed — Node runs this file directly via type stripping.

export type ChecklistSection = { n: string; title: string; short: string; ref: string; items: string[] };

export const checklistSections: ChecklistSection[] = [
  {
    n: "01",
    title: "Pharmaceutical Quality System (PQS)",
    short: "Quality system",
    ref: "EU GMP Ch.1 · ICH Q10",
    items: [
      "Quality Manual is current, approved and reflects how the site actually operates",
      "Quality policy and measurable quality objectives are defined and communicated",
      "Management review held at a defined frequency with documented, tracked actions",
      "Quality risk management (ICH Q9) is embedded in decisions, not retrofitted",
      "Product Quality Reviews (PQRs/APRs) are complete and on schedule for every product",
      "Quality metrics/KPIs are trended, escalated and acted on",
    ],
  },
  {
    n: "02",
    title: "Documentation & Data Integrity",
    short: "Data integrity",
    ref: "ALCOA+ · Annex 11",
    items: [
      "Document control SOP in place; all SOPs are within their review date",
      "Good documentation practice followed — no uncontrolled forms or loose paper",
      "Data integrity policy applies ALCOA+ to both paper and electronic records",
      "Audit trails are enabled, reviewed and protected on all computerised systems",
      "Unique user logins and role-based access — no shared accounts",
      "Backup, archival and retention are defined and have been restore-tested",
    ],
  },
  {
    n: "03",
    title: "Personnel & Training",
    short: "Personnel & training",
    ref: "EU GMP Ch.2",
    items: [
      "Organisation chart is current; key roles and named deputies are defined",
      "Job descriptions capture GMP responsibilities (including QP duties)",
      "Role-based training matrix; GMP and data-integrity training are current",
      "Training effectiveness is assessed — not just attendance recorded",
      "Hygiene and gowning qualification for production and clean areas",
    ],
  },
  {
    n: "04",
    title: "Premises & Equipment",
    short: "Premises & equipment",
    ref: "Annex 15 · Annex 1",
    items: [
      "Facility layout supports material/personnel flow with no cross-contamination risk",
      "Cleaning and sanitisation SOPs and records; cleaning validation where required",
      "Equipment qualified (URS/DQ/IQ/OQ/PQ) and within calibration",
      "Preventive maintenance is scheduled and recorded",
      "Utilities (HVAC, water, compressed gases) qualified and monitored",
      "Environmental monitoring programme in place where applicable (incl. Annex 1)",
    ],
  },
  {
    n: "05",
    title: "Production & Process Control",
    short: "Production",
    ref: "EU GMP Ch.5 · Annex 15",
    items: [
      "Process validation current; ongoing process verification in place",
      "Batch records reviewed; in-process controls defined and consistently met",
      "Line clearance procedures and records prevent product mix-ups",
      "Yield reconciliation performed and discrepancies investigated",
      "Labelling and packaging controls prevent mix-ups and errors",
    ],
  },
  {
    n: "06",
    title: "Quality Control & Laboratory",
    short: "QC & laboratory",
    ref: "EU GMP Ch.6",
    items: [
      "Specifications and analytical methods are validated or verified",
      "OOS/OOT investigation procedure is followed — no invalidation without cause",
      "Reference standards, reagents and columns are controlled and in date",
      "Stability programme is ongoing and results are trended",
      "Sampling plans and retained/reference samples meet requirements",
    ],
  },
  {
    n: "07",
    title: "Materials & Supplier Management",
    short: "Materials & suppliers",
    ref: "EU GMP Ch.5 & Ch.7",
    items: [
      "Approved Supplier List maintained; suppliers qualified on a risk basis",
      "Supplier/vendor audits scheduled and current (especially APIs and sterile)",
      "Quality/technical agreements in place for all outsourced activities",
      "Incoming identity testing and API GMP evidence in place",
      "Goods received, quarantined and released under defined controls",
    ],
  },
  {
    n: "08",
    title: "Deviations, CAPA & Change Control",
    short: "Deviations & CAPA",
    ref: "ICH Q10",
    items: [
      "Deviation system drives root-cause analysis, not just correction",
      "CAPA effectiveness checks are closed within agreed timelines",
      "Change control assesses regulatory and validation impact before implementation",
      "Open deviation/CAPA backlog is under control and any ageing is justified",
    ],
  },
  {
    n: "09",
    title: "Complaints, Recalls & Returns",
    short: "Complaints & recalls",
    ref: "EU GMP Ch.8",
    items: [
      "Complaint-handling procedure in place; complaints are trended",
      "Recall procedure tested by mock recall; out-of-hours contact confirmed",
      "Returns and falsified-medicine (FMD) procedures are defined",
      "Reporting routes to the MHRA / competent authority are understood",
    ],
  },
  {
    n: "10",
    title: "Self-Inspection & Inspection Readiness",
    short: "Self-inspection",
    ref: "EU GMP Ch.9",
    items: [
      "Self-inspection programme covers every GMP area on a defined cycle",
      "Previous inspection findings and CAPAs are closed and verified effective",
      "Site Master File is current and accurate",
      "Front-room/back-room, SME list and rapid document retrieval are ready",
      "Staff briefed on inspection conduct: answer the question asked, tell the truth, don't speculate",
    ],
  },
];

export const checklistTotal = checklistSections.reduce((n, s) => n + s.items.length, 0);

export const checklistDeck = {
  file: "/downloads/gmp-inspection-readiness-checklist.pptx",
  slides: checklistSections.length + 4,
};
