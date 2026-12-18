/**
 * VERIFIED DATA LAYER — 16bedlimit.com
 *
 * GROUND RULE: every number in this file carries `source` (a live URL) and
 * `retrieved` (ISO date it was fetched). Nothing is estimated, interpolated,
 * or remembered. If a figure has no primary/secondary source it does not
 * appear on the site.
 *
 * ONE DELIBERATE EXCEPTION (added 2026-12-18): src/deaths.ts. Its ledger holds
 * MODELED and DERIVED figures (for example deaths inside state hospitals, which
 * nobody published). Each is labelled COUNTED, MODELED, DERIVED or MIXED on the page,
 * shows its method beside the number, and is asserted in data.test.ts. The
 * no-estimates rule still holds for everything else in this file.
 *
 * All entries below were fetched and cross-checked on 2026-08-26.
 */

import {
  DEATHS_CAUSATION,
  DEATHS_LEDGER,
  DEATHS_LIMITS,
  DEATHS_SECTION,
  DEATHS_SOURCES,
  DEATHS_VERDICTS,
  WAR_DEATHS,
} from './deaths';

export const RETRIEVED = '2026-08-26';

/**
 * The day this page's rendered CONTENT last changed — a different fact from
 * RETRIEVED, which is when the underlying figures were fetched.
 *
 * They were the same constant until 2026-09-01, and that was a bug: the
 * sitemap's <lastmod> for "/" was RETRIEVED, so publishing the whole
 * accountability record onto the page would have told crawlers nothing had
 * changed on exactly the page that had changed most. Bump this whenever the
 * page's visible content changes; leave RETRIEVED alone unless the data
 * itself was re-fetched.
 */
export const PAGE_UPDATED = '2026-12-18';

export interface Sourced<T> {
  value: T;
  label: string;
  source: string;
  sourceName: string;
  retrieved: string;
  note?: string;
}

/* ------------------------------------------------------------------ *
 * 1. THE STATUTE
 * ------------------------------------------------------------------ */

export const STATUTE = {
  definitionText:
    'a hospital, nursing facility, or other institution of more than 16 beds, that is primarily engaged in providing diagnosis, treatment, or care of persons with mental diseases, including medical attention, nursing care, and related services',
  definitionCite: '42 U.S.C. §1396d(i) — Social Security Act §1905(i)',
  definitionSource: 'https://www.ssa.gov/OP_Home/ssact/title19/1905.htm',

  exclusionText:
    'any such payments with respect to care or services for any individual who has not attained 65 years of age and who is a patient in an institution for mental diseases',
  // NOTE ON CITATION: the exclusion lives in the concluding ("flush") language
  // of SSA §1905(a), after the enumerated list of covered services. Because
  // Congress keeps appending services to that list, the paragraph number the
  // flush text follows has drifted over time — current law runs through
  // paragraph (32). CRS IF10222 (Feb 2025) still cites "§1905(a)(30)(B)".
  // We cite the stable US Code locator instead.
  exclusionCite: '42 U.S.C. §1396d(a), concluding paragraph, clause (B)',
  exclusionSource:
    'https://uscode.house.gov/view.xhtml?req=granuleid:USC-prelim-title42-section1396d&num=0&edition=prelim',
  citationCaveat:
    'The exclusion sits in the flush language after the §1905(a) service list. That list now runs to paragraph (32), so older citations such as §1905(a)(30)(B) reflect earlier numbering.',
  retrieved: RETRIEVED,
} as const;

/**
 * The headline's own footnote. Added 2026-09-06 as a small superscript mark
 * on the hero, not a rewrite of it — the owner asked to keep "Medicaid stops
 * paying at 16 beds" exactly as written and instead name, once, the precise
 * legal mechanism the hero prose already gestures at without spelling out:
 * this is an age rule (21-64) that attaches through a bed-count DEFINITION,
 * and the bar on payment is not absolute.
 *
 * DSH is the one claim here that is new rather than restated from elsewhere
 * on the page. Confirmed 2026-09-06 against Medicaid.gov's own DSH page and
 * CRS R42865: SSA §1923(h) sets a separate, capped "IMD DSH" allotment for
 * each state, distinct from the general disproportionate-share pool, so an
 * IMD can receive some DSH payment despite §1905(a)'s exclusion of ordinary
 * per-patient claims. That is a different mechanism from the §1115 waivers
 * and the managed-care carve-in, which is why it is named separately here.
 */
export const HEADLINE_FOOTNOTE = {
  lede: 'The bar applies only to adults aged 21-64 treated in a facility that meets Medicaid’s statutory definition of an “institution for mental diseases” (IMD) — the 16-bed line this site is named for is part of that definition, not a separate rule.',
  exceptions:
    'It is not absolute. States can route around it for some patients through a section 1115 waiver, a 15-day managed-care carve-in, and a 30-day substance-use-disorder option — see Waivers and Who decides — and IMDs can receive a separate, capped share of Medicaid disproportionate-share (DSH) payments under 42 U.S.C. §1396r-4(h), a different mechanism from the exclusion itself.',
  dshSource:
    'https://www.medicaid.gov/medicaid/financial-management/medicaid-disproportionate-share-hospital-dsh-payments',
  dshSourceName: 'Medicaid.gov, Disproportionate Share Hospital (DSH) Payments',
  retrieved: '2026-09-06',
} as const;

/* ------------------------------------------------------------------ *
 * 1b. THE ORDER AND THE STATUTE
 *
 * Added 2026-09-02. The order's operative text was pulled from the White
 * House page that day — everything between "By the authority vested" and
 * the signature, so the site's own menus are excluded — and each term
 * counted inside it.
 *
 * Counting only the operative text is not fussiness. A count over the
 * whole page reports "residential" ten times, and nine of those are the
 * substring sitting inside "Presidential" in the navigation. The one
 * "Medicaid" on the page is a headline in the same navigation, not a word
 * in the order. The non-zero counts below are the control: a search that
 * returned nothing and nothing else would be a fact about the instrument
 * rather than about the document.
 * ------------------------------------------------------------------ */

export interface OrderProvision {
  cite: string;
  what: string;
}

export interface TermCount {
  term: string;
  count: number;
}

export const EXECUTIVE_ORDER = {
  number: 'Executive Order 14321',
  title: 'Ending Crime and Disorder on America’s Streets',
  signed: '2025-07-24',
  published: '2025-07-29',
  citation: '90 FR 35817',

  purposeQuote:
    'Shifting homeless individuals into long-term institutional settings for humane treatment through the appropriate use of civil commitment will restore public order.',
  purposeCite: 'Section 1, Purpose and Policy',

  provisions: [
    {
      cite: 'Sec. 2 — Restoring Civil Commitment',
      what: 'Directs the Attorney General, with HHS, to seek reversal of precedents and consent decrees that impede civil commitment, and at 2(a)(ii) to help states adopt “maximally flexible civil commitment, institutional treatment, and ‘step-down’ treatment standards”.',
    },
    {
      cite: 'Sec. 3(b)(iii) — Fighting Vagrancy on America’s Streets',
      what: 'Directs the Attorney General to assess federal resources to determine whether they may be directed toward ensuring that detainees with serious mental illness “are not released into the public because of a lack of forensic bed capacity at appropriate local, State, and Federal jails or hospitals”.',
    },
    {
      cite: 'Sec. 4(a) — Redirecting Federal Resources',
      what: 'Assigns HHS the mental-health work, and routes it through three things: discretionary grants issued by the Substance Abuse and Mental Health Services Administration, technical assistance to assisted-outpatient-treatment programs, and funds for Federally Qualified Health Centers and Certified Community Behavioral Health Clinics. Medicaid is not among them.',
    },
  ] as OrderProvision[],

  /** Counts in the operative text. The first three are the positive control. */
  present: [
    { term: 'civil commitment', count: 7 },
    { term: 'institutional treatment', count: 1 },
    { term: 'forensic bed capacity', count: 1 },
  ] as TermCount[],

  absent: [
    { term: 'institution for mental diseases', count: 0 },
    { term: 'IMD', count: 0 },
    { term: '16 bed', count: 0 },
    { term: 'Medicaid', count: 0 },
  ] as TermCount[],

  reading:
    'The order points states and federal agencies toward institutional treatment. Medicaid is the largest payer for that treatment, and for an adult aged 21 to 64 the statute above forbids it in any facility with more than 16 beds. The order does not mention that bar, and an executive order could not lift it in any case: the bar is in the statute, and only Congress can change a statute. So the two documents describe the same population and answer different questions — one names a destination, the other decides who pays once a person arrives.',

  limit:
    'This is a comparison of two texts, and nothing more. It is not a claim that the order is unlawful, that its drafters overlooked the exclusion, or that repeal is anyone’s stated policy. Read both documents and draw your own conclusion; both are linked.',

  source:
    'https://www.whitehouse.gov/presidential-actions/2025/07/ending-crime-and-disorder-on-americas-streets/',
  sourceName: 'The White House',
  registerSource:
    'https://www.federalregister.gov/documents/2025/07/29/2025-14391/ending-crime-and-disorder-on-americas-streets',
  registerSourceName: 'Federal Register, 90 FR 35817',
  retrieved: '2026-09-02',
} as const;

/* ------------------------------------------------------------------ *
 * 2. TIMELINE — how the rule got here
 * ------------------------------------------------------------------ */

export interface TimelineEntry {
  year: number;
  law: string;
  title: string;
  what: string;
  source: string;
  sourceName: string;
}

export const TIMELINE: TimelineEntry[] = [
  {
    year: 1854,
    law: 'Presidential veto',
    title: 'Pierce vetoes the Bill for the Benefit of the Indigent Insane',
    // Softened 2026-09-01. The causal claim — Pierce's veto as the ancestor of
    // the exclusion — is a reconstruction by later scholars, not something any
    // 1935/1950/1965 primary document reached here actually says. The 1935
    // record cuts against it: those drafters were legislating about almshouses
    // and never mentioned insanity at all. See PIERCE_CORRECTION.
    what: 'President Franklin Pierce vetoes federal land-grant funding for public mental institutions, reaffirming that paying for psychiatric care is a state responsibility. Later scholarship treats this as the ancestor of the IMD exclusion — but no primary document from 1935, 1950 or 1965 makes that connection, and the 1935 record cuts against it.',
    source: 'https://manhattan.institute/article/medicaids-imd-exclusion-the-case-for-repeal',
    sourceName: 'Manhattan Institute',
  },
  {
    year: 1950,
    law: 'P.L. 81-734',
    title: 'The actual origin — fifteen years before Medicaid exists',
    what: 'Section 303(a), 64 Stat. 549, creates federal “vendor payments” to medical providers and, in the same sentence, carves two categories back out: patients in institutions for tuberculosis or mental diseases. This is where mental institutions first enter federal law — as an exception to a liberalisation. The House adopted the conference report 373-1, with Republicans voting 137-1 in favour. Truman signed it.',
    source: 'https://www.govinfo.gov/content/pkg/STATUTE-64/pdf/STATUTE-64-Pg477.pdf',
    sourceName: 'P.L. 81-734, 64 Stat. 477',
  },
  {
    year: 1960,
    law: 'P.L. 86-778',
    title: 'The Senate votes to abolish it. A conference committee reverses that overnight.',
    what: 'On 23 August the Senate adopts Sen. Russell Long’s amendment permitting federal matching of vendor payments to public mental and tuberculosis hospitals. On 24 August the conference committee accepts the Senate’s medical-care provisions “except for Senator Long’s amendment.” Reading the enacted statute confirms it: no such authority survives. This is the only moment in the whole history where the rule was genuinely contested, and it lasted a day.',
    source: 'https://www.ssa.gov/history/1960.html',
    sourceName: 'SSA legislative chronology, 1960',
  },
  {
    year: 1965,
    law: 'P.L. 89-97',
    title: 'Medicaid inherits the exclusion — and narrows it',
    // Corrected 2026-09-01. This entry previously said Medicaid barred the
    // funding "from day one", which is true of Medicaid but implies 1965 is
    // the origin. It is not: the sentence is carried over verbatim from 1950,
    // and 1965 is the one year Congress made the rule SMALLER.
    what: 'Section 121(a), 79 Stat. 351-352, carries the 1950 sentence into the new Title XIX — so Medicaid does not invent this rule, it inherits it. 1965 is also the one year Congress narrowed it: §1905(a)(14) affirmatively covers people 65 and over in an IMD, which SSA’s own contemporaneous account describes as removing the exclusion for aged individuals. There was no under-21 carve-out yet; the exclusion hit everyone under 65, and the 21-64 band arrives in 1972.',
    source: 'https://www.govinfo.gov/content/pkg/STATUTE-79/pdf/STATUTE-79-Pg286.pdf',
    sourceName: 'P.L. 89-97, 79 Stat. 286',
  },
  {
    year: 1972,
    law: 'P.L. 92-603',
    title: '"Psych under 21" carve-out',
    what: 'Congress creates an optional benefit letting states cover inpatient psychiatric services for people under 21. Because an EPSDT screen can find the care medically necessary, every state now covers it.',
    source: 'https://www.congress.gov/crs-product/IF10222',
    sourceName: 'CRS IF10222',
  },
  {
    year: 1988,
    law: 'P.L. 100-360',
    title: 'The number 16 enters the statute',
    what: 'The Medicare Catastrophic Coverage Act writes the IMD definition into law and adds the piece that had not been there before: facilities of 16 beds or fewer are exempt. It arrives at §411(k)(14)(A), under a heading reading TECHNICAL CORRECTIONS TO CERTAIN HEALTH CARE PROVISIONS, sitting between a schools provision and an eligibility-paperwork fix. CRS records the intent as favouring small settings over large institutions; the enacted text itself gives no rationale, and there was no bed count in the regulation for it to be correcting. The number has not moved since.',
    source: 'https://www.govinfo.gov/content/pkg/STATUTE-102/pdf/STATUTE-102-Pg683.pdf',
    sourceName: 'P.L. 100-360, 102 Stat. 683',
  },
  {
    year: 2015,
    law: 'CMS guidance',
    title: 'Section 1115 waivers open for addiction treatment',
    what: 'CMS tells states it will approve §1115 demonstration waivers covering short-term IMD stays for substance use disorder treatment. Updated November 2017.',
    source: 'https://www.congress.gov/crs-product/IF10222',
    sourceName: 'CRS IF10222',
  },
  {
    year: 2016,
    law: '42 CFR managed care rule',
    title: 'The 15-day managed-care workaround',
    what: 'CMS regulation lets states pay managed care plans for enrollees aged 21-64 in an IMD as an "in lieu of" service, capped at 15 days in the payment month. The SUPPORT Act later writes this into statute.',
    source:
      'https://www.macpac.gov/subtopic/payment-for-services-in-institutions-for-mental-diseases-imds/',
    sourceName: 'MACPAC',
  },
  {
    year: 2018,
    law: 'SMD 18-011 (per P.L. 114-255 §12003)',
    title: 'Waivers extended to serious mental illness',
    what: 'Acting on a mandate in the 21st Century Cures Act, CMS issues guidance letting states seek §1115 waivers for short-term IMD stays for adults with serious mental illness and children with serious emotional disturbance.',
    source: 'https://www.medicaid.gov/federal-policy-guidance/downloads/smd19003.pdf',
    sourceName: 'CMS',
  },
  {
    year: 2018,
    law: 'P.L. 115-271 (SUPPORT Act)',
    title: 'A 30-day state plan option, and a fix for pregnant patients',
    what: '§5052 adds a state plan option under SSA §1915(l) covering adults 21-64 with a substance use disorder in an eligible IMD for up to 30 days in a 12-month period. §1012 stops states denying federal match for non-IMD services delivered to pregnant and postpartum patients receiving SUD care in an IMD. §1013 codifies the 15-day managed care rule.',
    source: 'https://www.congress.gov/crs-product/IF10222',
    sourceName: 'CRS IF10222',
  },
  {
    year: 2025,
    law: 'H.R. 5462 / H.R. 6727',
    title: 'Two live bills, two different answers',
    what: 'The Michelle Alyssa Go Act would raise the threshold from 16 beds to 36. The Repealing the IMD Exclusion Act would strike the exclusion outright. Both are in committee.',
    source: 'https://www.congress.gov/crs-product/IF10222',
    sourceName: 'CRS IF10222',
  },
];

/* ------------------------------------------------------------------ *
 * 2b. WHY SIXTEEN?
 *
 * This is the single most common question about the rule, so it gets a
 * first-class answer — including the part of the answer that is an absence.
 * Checked 2026-08-26 against CRS IF10222, MACPAC, the Manhattan Institute
 * (2021 and 2025), the Legal Action Center overview, the APA bed-crisis
 * report, NAMD, and Mental Health America. None of them gives a rationale
 * for the specific figure. That is a bounded claim about those sources, not
 * a claim that no rationale exists anywhere in the legislative record.
 * ------------------------------------------------------------------ */

export const WHY_SIXTEEN = {
  question: 'Why 16?',
  documented: [
    {
      claim:
        'The ≤16-bed exception was added by the Medicare Catastrophic Coverage Act of 1988 (P.L. 100-360), which wrote the IMD definition into statute.',
      source: 'https://www.congress.gov/crs-product/IF10222',
      sourceName: 'CRS IF10222',
    },
    {
      // Corrected 2026-09-01 against the Federal Register itself. This entry
      // used to say the 1988 statute "followed the regulatory definition",
      // which invites the reading that the REGULATION carried 16 first. It
      // did not: 43 FR 45204 (1978) defines an IMD by "overall character"
      // with no bed count anywhere, and 56 FR 8854 (1991) is where the number
      // enters the CFR — by conforming to the statute, two years and eight
      // months later. The definition pre-existed in regulation; the number
      // did not. See NUMBER_CHAIN and NUMBER_VERDICT.
      claim:
        'A definition of “institution for mental diseases” already existed in regulation — but without any bed count. The 1978 rule turned on a facility’s “overall character.” The number 16 was added by the 1988 statute, and the regulation was edited to match it in 1991.',
      source: 'https://www.govinfo.gov/content/pkg/FR-1978-09-29/pdf/FR-1978-09-29.pdf',
      sourceName: '43 FR 45204 (1978)',
    },
    {
      claim:
        'The stated intent was to favor smaller settings over large institutions, which indicates Congress supported the use of smaller facilities.',
      source: 'https://www.congress.gov/crs-product/IF10222',
      sourceName: 'CRS IF10222',
    },
    {
      claim: 'The regulations governing the IMD exclusion have not been updated since 1988.',
      source: 'https://www.lac.org/assets/files/IMD_exclusion_fact_sheet.pdf',
      sourceName: 'Legal Action Center',
    },
  ],
  notDocumented:
    'None of the standard references explains why the number is 16 rather than 20, 30, or 50. There is no published cost model, bed-supply study, or clinical standard behind the figure in any source checked here. It has not moved in the 38 years since, while the average psychiatric hospital has settled at 108 beds.',

  /**
   * The closest thing to an official statement anywhere — found 2026-09-01 by
   * going after the sources the earlier pass had left unmeasured rather than
   * re-checking the ones already excluded.
   *
   * It is a statement of PURPOSE, not a derivation, and it comes from the SSI
   * line rather than the Medicaid one. That distinction is the point: even the
   * agency writing the rule treats 16 as handed to it by Congress. Asked by a
   * commenter to count the threshold differently, HEW refused because the
   * change would not be "consistent with section 1611(e)(1)(C) of the Social
   * Security Act and its legislative history." Nobody in the chain defends the
   * number; each one points upward.
   */
  nearest: {
    finding:
      'The closest thing to an official rationale is not about Medicaid at all. It is in the 1976 SSI rule that let people keep their benefits in small group homes, and it explains a purpose rather than a number: Congress, the agency wrote, "envisions a 16 resident capacity as an outer limit applicable to community residences" — a "small, free-standing, community-based living unit" meant as an alternative to a large institution. When a commenter asked the agency to count the threshold a different way, it refused, because that would not be consistent with the statute "and its legislative history." The agency treats 16 as given to it. It never says where the figure came from.',
    caution:
      'No document connects that 1976 SSI figure to the 1988 Medicaid one. They are the same number doing similar work twelve years apart, which is suggestive and is not evidence. Treat the link as an open question, not a finding.',
    source: 'https://www.govinfo.gov/content/pkg/FR-1978-11-28/pdf/FR-1978-11-28.pdf',
    sourceName: '43 FR 55379 (28 Nov 1978)',
  },

  searched:
    'CRS IF10222 (read in full 2026-09-01 via a mirror, after congress.gov itself refused automated access); MACPAC; Manhattan Institute (2021 and 2025); Legal Action Center; American Psychiatric Association; National Association of Medicaid Directors; Mental Health America; Treatment Advocacy Center; Orchid Advocacy; SSA Ruling SSR 79-8; and the 1978 rulemaking at 43 FR 55379.',
  retrieved: RETRIEVED,
};

/* ------------------------------------------------------------------ *
 * 3. PSYCHIATRIC BED COLLAPSE
 * ------------------------------------------------------------------ */

export interface BedPoint {
  year: number;
  beds?: number;
  perCapita?: number;
  source: string;
  sourceName: string;
  note?: string;
}

/**
 * Only census/survey years that we could source directly. No interpolation
 * between points — the chart draws the measured points and says so.
 */
export const BED_SERIES: BedPoint[] = [
  {
    year: 1955,
    beds: 558922,
    perCapita: 340,
    source:
      'https://www.psychiatry.org/getmedia/81f685f1-036e-4311-8dfc-e13ac425380f/APA-Psychiatric-Bed-Crisis-Report-Full.pdf',
    sourceName: 'APA Psychiatric Bed Crisis Report (citing Bockoven 1972)',
    note: 'Peak residents in state mental hospitals. Per-capita figure from Treatment Advocacy Center, "No Room at the Inn" (2011).',
  },
  {
    year: 2005,
    perCapita: 17,
    source: 'https://issues.org/better-data-for-better-mental-health-services/',
    sourceName: 'Issues in Science and Technology, citing TAC "No Room at the Inn" (2011)',
    note: 'Public psychiatric beds per 100,000 population.',
  },
  {
    year: 2010,
    beds: 43318,
    source: 'https://www.tac.org/wp-content/uploads/2023/11/Going-Going-Gone.pdf',
    sourceName: 'Treatment Advocacy Center, "Going, Going, Gone" (2016)',
  },
  {
    year: 2016,
    beds: 37679,
    perCapita: 11.7,
    source:
      'https://www.tac.org/reports_publications/going-going-gone-trends-and-consequences-of-eliminating-state-psychiatric-beds/',
    sourceName: 'Treatment Advocacy Center, "Going, Going, Gone" (2016)',
    note: 'Staffed beds remaining in state hospitals, first half of 2016.',
  },
  {
    year: 2023,
    beds: 36150,
    perCapita: 10.8,
    source: 'https://www.tac.org/reports_publications/state-psychiatric-hospital-beds/',
    sourceName: 'Treatment Advocacy Center, "Prevention Over Punishment" (2024)',
    note: 'Historic low. A majority of these beds are occupied by forensic patients.',
  },
];

export const BED_HEADLINE = {
  peakYear: 1955,
  peakBeds: 558922,
  latestYear: 2023,
  latestBeds: 36150,
  // computed, not asserted — shown with its own arithmetic
  get pctDecline() {
    return (1 - this.latestBeds / this.peakBeds) * 100;
  },
  publicBedDeclineClaim: 'over 97% since its peak, accounting for population change',
  publicBedDeclineSource:
    'https://manhattan.institute/article/us-psychiatric-hospitals-under-medicaids-institutions-for-mental-diseases-exclusion',
  publicBedDeclineSourceName: 'Manhattan Institute (2025)',
  retrieved: RETRIEVED,
};

/* ------------------------------------------------------------------ *
 * 3b. INCARCERATION — the other line on the hero chart
 *
 * HONESTY NOTE, rendered on the page: the pre-1980 figures count
 * "sentenced prisoners in State and Federal institutions"; from 1990
 * onward BJS reports "prisoners under jurisdiction of State or Federal
 * correctional authorities". The definitions are not identical. Jail
 * counts are a separate series and are NOT added into the prison line.
 * ------------------------------------------------------------------ */

export interface PrisonPoint {
  year: number;
  prisoners: number;
  basis: 'sentenced' | 'jurisdiction';
  source: string;
  sourceName: string;
}

export const PRISON_SERIES: PrisonPoint[] = [
  {
    year: 1955,
    prisoners: 185780,
    basis: 'sentenced',
    source: 'https://bjs.ojp.gov/content/pub/pdf/p2581.pdf',
    sourceName: 'BJS, Prisoners 1925-81, Table 1',
  },
  {
    year: 1965,
    prisoners: 210895,
    basis: 'sentenced',
    source: 'https://bjs.ojp.gov/content/pub/pdf/p2581.pdf',
    sourceName: 'BJS, Prisoners 1925-81, Table 1',
  },
  {
    year: 1980,
    prisoners: 315974,
    basis: 'sentenced',
    source: 'https://bjs.ojp.gov/content/pub/pdf/p2581.pdf',
    sourceName: 'BJS, Prisoners 1925-81, Table 1',
  },
  {
    year: 1990,
    prisoners: 773919,
    basis: 'jurisdiction',
    source: 'https://bjs.ojp.gov/content/pub/ascii/p98.txt',
    sourceName: 'BJS, Prisoners in 1998, Table 1',
  },
  {
    year: 2000,
    prisoners: 1381892,
    basis: 'jurisdiction',
    source: 'https://bjs.ojp.gov/content/pub/ascii/p00.txt',
    sourceName: 'BJS, Prisoners in 2000',
  },
  {
    year: 2010,
    prisoners: 1612395,
    basis: 'jurisdiction',
    source: 'https://bjs.ojp.gov/library/publications/prisoners-2010-revised',
    sourceName: 'BJS, Prisoners in 2010 (Revised)',
  },
  {
    year: 2023,
    prisoners: 1254200,
    basis: 'jurisdiction',
    source:
      'https://bjs.ojp.gov/library/publications/prisons-report-series-preliminary-data-release-2023',
    sourceName: 'BJS, Prisons Report Series: Preliminary Data Release, 2023',
  },
];

export interface JailPoint {
  year: number;
  jail: number;
  source: string;
  sourceName: string;
}

export const JAIL_SERIES: JailPoint[] = [
  {
    year: 1990,
    jail: 405320,
    source: 'https://bjs.ojp.gov/content/pub/ascii/p98.txt',
    sourceName: 'BJS, Prisoners in 1998, Table 1',
  },
  {
    year: 1998,
    jail: 592462,
    source: 'https://bjs.ojp.gov/content/pub/ascii/p98.txt',
    sourceName: 'BJS, Prisoners in 1998, Table 1',
  },
  {
    year: 2013,
    jail: 731200,
    source: 'https://bjs.ojp.gov/library/publications/jail-inmates-2023-statistical-tables',
    sourceName: 'BJS, Jail Inmates in 2023',
  },
  {
    year: 2023,
    jail: 664200,
    source: 'https://bjs.ojp.gov/library/publications/jail-inmates-2023-statistical-tables',
    sourceName: 'BJS, Jail Inmates in 2023',
  },
  {
    year: 2024,
    jail: 657500,
    source:
      'https://bjs.ojp.gov/library/publications/jails-report-series-2024-preliminary-data-release',
    sourceName: 'BJS, Jails Report Series: 2024 Preliminary Data Release (midyear 2024)',
  },
];

/**
 * The last year each series has a published national figure, checked against
 * each agency's own publication list on 2026-08-26 rather than assumed.
 *
 * The chart's x-axis runs to the present year so the reader can see how current
 * the evidence is. These three values are what stops that from implying data we
 * do not have: the lines stop where the data stops, and the chart says so.
 *
 * Re-checked 2026-08-26:
 *  - beds   : Treatment Advocacy Center's state-hospital census, 2023 edition.
 *             NRI's "Use of State Psychiatric Hospitals, 2025" is newer but
 *             reports shortage percentages, not a comparable national bed
 *             count, so it cannot extend this series.
 *  - prison : BJS "Prisons Preliminary Data Release" series list contains only
 *             2023. There is no 2024 national prison figure to plot.
 *  - jail   : BJS published a 2024 preliminary release; that point is above.
 */
export const DATA_THROUGH = {
  beds: 2023,
  prison: 2023,
  jail: 2024,
  // Year portion of WAIVER_AS_OF, below. Not a "data year" in the same sense
  // as the other three — the waiver tracker is a point-in-time status page,
  // not an annual release series — but freshness.ts's probe interface wants
  // one number per key, and the freshness test asserts this value matches
  // what the site's own waiver probe says it plots.
  waivers: 2025,
  checked: '2026-08-26',
} as const;

export const INCARCERATION_NOTE =
  'Two BJS measures are stitched here. Figures through 1980 count sentenced prisoners in state and federal institutions; from 1990 they count prisoners under the jurisdiction of state and federal authorities. Local jails are a separate line and are not added into the prison figure.';

/**
 * The causation guardrail. This sentence renders directly under the hero
 * chart. The site does not claim the exclusion caused mass incarceration.
 */
export const HERO_CAVEAT =
  'These two lines are not a causal claim. Incarceration in the United States rose for many reasons — sentencing law, drug policy, and policing changed enormously over the same period. What the chart shows is that the country reduced its psychiatric hospital capacity to almost nothing and expanded its correctional capacity enormously, and that a federal funding rule adopted in 1965 made the first of those two things cheaper for states to do.';

/* ------------------------------------------------------------------ *
 * 4. HOSPITAL SIZE vs THE 16-BED LINE
 *
 * We do NOT have the full bed-size distribution, so we do NOT draw a
 * histogram. We draw the measured landmarks on a number line. Anything
 * else would be invented.
 * ------------------------------------------------------------------ */

export const HOSPITAL_SIZE = {
  statutoryLimit: 16,
  mean: 108,
  p95: 305,
  shareAtOrUnderLimitPct: 8, // reported as "less than 8%"
  shareAtOrUnderLimitQualifier: 'less than',
  hospitalsUnlockedAt108: 332,
  bedsUnlockedAt108: 20000,
  bedsUnlockedQualifier: 'more than',
  source:
    'https://manhattan.institute/article/us-psychiatric-hospitals-under-medicaids-institutions-for-mental-diseases-exclusion',
  sourceName:
    'Manhattan Institute, "U.S. Psychiatric Hospitals Under Medicaid\'s IMD Exclusion" (Aug 2025)',
  retrieved: RETRIEVED,
  findings: [
    'The average U.S. psychiatric hospital has 108 beds — smaller than the average general hospital.',
    '95% of psychiatric hospitals have fewer than 305 beds.',
    'Less than 8% of psychiatric hospitals have 16 beds or fewer.',
    'Redefining an IMD as a facility with more than 108 beds would make as many as 332 existing hospitals, holding more than 20,000 beds, eligible for Medicaid reimbursement.',
  ],
};

/* ------------------------------------------------------------------ *
 * 5. STATE §1115 WAIVERS
 * Source: CRS IF10222 Table 1, which cites KFF's Medicaid Waiver Tracker
 * as of 2025-01-14.
 *
 * LIVE REFRESH ATTEMPTED 2026-09-06 — figures left unchanged, coverage
 * added instead. congress.gov (the CRS source) still returns HTTP 403 to an
 * automated fetch, on every path tried, matching the account's established
 * pattern for that host. KFF's tracker itself answered 200 and IS newer
 * (page marked "Published: Jul 14, 2026"), but it has been restructured
 * since Jan 2025 into an omnibus 1115-waiver table — "Expanded Eligibility
 * Groups", "Benefit Restrictions", "SDOH Provisions", "Other Select DSRs"
 * — that no longer exposes the simple by-state "IMD payment exclusion for
 * SUD" / "for SMI" boolean pair CRS IF10222 tabulated. Re-deriving 51
 * per-state SUD/SMI classifications from that different table shape inside
 * one implementation pass risks silently mis-sorting a state, which is a
 * worse outcome than a dated-but-correct figure — so the 2025-01-14 counts
 * below stand. One partial cross-check: a search summary citing the same
 * KFF tracker states 15 states had an approved SMI/MH IMD waiver as of May
 * 2025, matching SMI_APPROVED's count of 15 exactly; the SUD side has no
 * equivalent independent confirmation. See freshness.ts's new 'waivers'
 * probe, which now watches WAIVER_TRACKER for exactly this kind of change
 * so a person re-reads it on the next restructure too.
 * ------------------------------------------------------------------ */

export const WAIVER_AS_OF = '2025-01-14';
export const WAIVER_SOURCE = 'https://www.congress.gov/crs-product/IF10222';
export const WAIVER_SOURCE_NAME =
  'CRS IF10222, Table 1 (source: KFF Medicaid Waiver Tracker, Jan 14 2025)';
export const WAIVER_TRACKER =
  'https://www.kff.org/medicaid/medicaid-waiver-tracker-approved-and-pending-section-1115-waivers-by-state/';

/** All 50 states plus DC. Used to emit an explicit per-state line in the
 *  assistant's corpus, because a comma-joined list of codes is something a
 *  language model reliably gets wrong on membership questions. */
export const STATE_NAMES: Record<string, string> = {
  AL: 'Alabama',
  AK: 'Alaska',
  AZ: 'Arizona',
  AR: 'Arkansas',
  CA: 'California',
  CO: 'Colorado',
  CT: 'Connecticut',
  DE: 'Delaware',
  DC: 'District of Columbia',
  FL: 'Florida',
  GA: 'Georgia',
  HI: 'Hawaii',
  ID: 'Idaho',
  IL: 'Illinois',
  IN: 'Indiana',
  IA: 'Iowa',
  KS: 'Kansas',
  KY: 'Kentucky',
  LA: 'Louisiana',
  ME: 'Maine',
  MD: 'Maryland',
  MA: 'Massachusetts',
  MI: 'Michigan',
  MN: 'Minnesota',
  MS: 'Mississippi',
  MO: 'Missouri',
  MT: 'Montana',
  NE: 'Nebraska',
  NV: 'Nevada',
  NH: 'New Hampshire',
  NJ: 'New Jersey',
  NM: 'New Mexico',
  NY: 'New York',
  NC: 'North Carolina',
  ND: 'North Dakota',
  OH: 'Ohio',
  OK: 'Oklahoma',
  OR: 'Oregon',
  PA: 'Pennsylvania',
  RI: 'Rhode Island',
  SC: 'South Carolina',
  SD: 'South Dakota',
  TN: 'Tennessee',
  TX: 'Texas',
  UT: 'Utah',
  VT: 'Vermont',
  VA: 'Virginia',
  WA: 'Washington',
  WV: 'West Virginia',
  WI: 'Wisconsin',
  WY: 'Wyoming',
};

export const SUD_APPROVED = [
  'AK',
  'CA',
  'CO',
  'CT',
  'DC',
  'DE',
  'ID',
  'IL',
  'IN',
  'KS',
  'KY',
  'LA',
  'MA',
  'MD',
  'ME',
  'MI',
  'MN',
  'MO',
  'MT',
  'NC',
  'NE',
  'NH',
  'NJ',
  'NM',
  'NV',
  'NY',
  'OH',
  'OK',
  'OR',
  'PA',
  'RI',
  'UT',
  'VA',
  'VT',
  'WA',
  'WI',
  'WV',
];
export const SUD_PENDING = ['AL', 'AZ', 'AR', 'MA', 'WA'];
export const SMI_APPROVED = [
  'AL',
  'CA',
  'CO',
  'DC',
  'ID',
  'IN',
  'KY',
  'MD',
  'MO',
  'NH',
  'NM',
  'OK',
  'UT',
  'VT',
  'WA',
];
export const SMI_PENDING = ['AR', 'MA', 'MT', 'NJ', 'NV', 'NY', 'OR', 'TN', 'WA', 'WI'];

export type WaiverStatus = 'both' | 'sud' | 'smi' | 'pending' | 'none';

export function waiverStatus(code: string): WaiverStatus {
  const sud = SUD_APPROVED.includes(code);
  const smi = SMI_APPROVED.includes(code);
  if (sud && smi) return 'both';
  if (sud) return 'sud';
  if (smi) return 'smi';
  if (SUD_PENDING.includes(code) || SMI_PENDING.includes(code)) return 'pending';
  return 'none';
}

export const WAIVER_LEGEND: Record<WaiverStatus, { label: string; desc: string }> = {
  both: {
    label: 'Both approved',
    desc: 'Approved waivers for BOTH substance use disorder and mental health treatment in IMDs.',
  },
  sud: {
    label: 'Addiction only',
    desc: 'Approved waiver covers substance use disorder treatment only.',
  },
  smi: {
    label: 'Mental health only',
    desc: 'Approved waiver covers mental health treatment only.',
  },
  pending: {
    label: 'Pending',
    desc: 'An application is pending with CMS; no approved IMD waiver yet.',
  },
  none: {
    label: 'No waiver',
    desc: 'No approved or pending §1115 IMD waiver as of the tracker date.',
  },
};

/* ------------------------------------------------------------------ *
 * 6. WHERE PEOPLE GO INSTEAD
 * ------------------------------------------------------------------ */

export interface Consequence {
  stat: string;
  detail: string;
  source: string;
  sourceName: string;
  kind: 'incarceration' | 'homelessness' | 'emergency' | 'forensic';
}

export const CONSEQUENCES: Consequence[] = [
  {
    kind: 'forensic',
    stat: 'About half',
    detail:
      'Of the state hospital beds still in service in 2016, close to half — roughly 5.5 of the 11.7 beds per 100,000 people — were occupied by forensic patients, meaning people charged with or convicted of a crime. By 2023 a majority of state hospital beds were forensic.',
    source:
      'https://www.tac.org/reports_publications/going-going-gone-trends-and-consequences-of-eliminating-state-psychiatric-beds/',
    sourceName: 'Treatment Advocacy Center',
  },
  {
    kind: 'forensic',
    stat: '+76%',
    detail:
      'Forensic patients in state hospitals rose 76% between 1999 and 2014, from about 13,394 on a given day to more than 23,574 across 37 reporting states — while the total number of psychiatric beds kept falling.',
    source:
      'https://manhattan.institute/article/us-psychiatric-hospitals-under-medicaids-institutions-for-mental-diseases-exclusion',
    sourceName: 'Manhattan Institute (2025)',
  },
  {
    kind: 'incarceration',
    stat: '60 days',
    detail:
      'Across 26 states, people in jail wait a median of 60 days for a bed to restore their competency to stand trial. At least 12 states have been sued for failing to provide that care in time.',
    source:
      'https://manhattan.institute/article/us-psychiatric-hospitals-under-medicaids-institutions-for-mental-diseases-exclusion',
    sourceName: 'Manhattan Institute (2025), citing Treatment Advocacy Center',
  },
  {
    kind: 'incarceration',
    stat: '14% / 8%',
    detail:
      'About 14% of people in state prison and 8% in federal prison met the threshold for serious psychological distress in the past 30 days — several times the rate in the general adult population.',
    source:
      'https://bjs.ojp.gov/library/publications/indicators-mental-health-problems-reported-prisoners-survey-prison-inmates',
    sourceName: 'Bureau of Justice Statistics, Survey of Prison Inmates 2016',
  },
  {
    kind: 'incarceration',
    stat: '37% / 44%',
    detail:
      'Thirty-seven percent of people in prison and 44% of people in jail had previously been told by a mental health professional that they had a mental disorder.',
    source: 'https://bjs.ojp.gov/content/pub/pdf/imhprpji1112.pdf',
    sourceName: 'Bureau of Justice Statistics, National Inmate Survey 2011-12',
  },
  {
    kind: 'homelessness',
    stat: '770,000+',
    detail:
      'More than 770,000 people were experiencing homelessness on a single night in January 2024 — the highest count HUD has recorded. Serious mental illness is heavily overrepresented in this population.',
    source:
      'https://www.huduser.gov/portal/datasets/ahar/2024-ahar-part-1-pit-estimates-of-homelessness-in-the-us.html',
    sourceName: 'HUD 2024 Annual Homelessness Assessment Report (Point-in-Time count)',
  },
  {
    kind: 'emergency',
    stat: '3×',
    detail:
      'Patients in psychiatric crisis wait up to three times as long as other patients to move from an emergency department to an inpatient bed. In San Francisco, 87% of people with 18 or more ED visits a year had a mental illness or substance use disorder.',
    source:
      'https://manhattan.institute/article/us-psychiatric-hospitals-under-medicaids-institutions-for-mental-diseases-exclusion',
    sourceName: 'Manhattan Institute (2025)',
  },
];

export const PREVALENCE = [
  {
    stat: '14.6 million',
    detail: 'U.S. adults live with a serious mental illness.',
    source:
      'https://manhattan.institute/article/us-psychiatric-hospitals-under-medicaids-institutions-for-mental-diseases-exclusion',
    sourceName: 'Manhattan Institute (2025)',
  },
  {
    stat: '10%',
    detail: 'Of non-elderly adult Medicaid enrollees have a serious mental illness.',
    source:
      'https://manhattan.institute/article/us-psychiatric-hospitals-under-medicaids-institutions-for-mental-diseases-exclusion',
    sourceName: 'Manhattan Institute (2025)',
  },
  {
    stat: '90% more likely',
    detail:
      'Medicaid enrollees are 90% more likely to have a serious mental illness than privately insured Americans.',
    source:
      'https://manhattan.institute/article/us-psychiatric-hospitals-under-medicaids-institutions-for-mental-diseases-exclusion',
    sourceName: 'Manhattan Institute (2025)',
  },
];

/**
 * The site's single prioritized preferred reform, stated once, above the
 * consequences it names.
 *
 * This does not introduce a new position — it consolidates two things the
 * site already argues separately (FIX, below, on why the age bar rather
 * than the bed count is the sentence to change; OBJECTION_ANSWER, in The
 * disagreement, on what a repeal bill needs to answer the strongest
 * objection to it) into one plain statement, so a reader who never reaches
 * either of those sections still sees the site's actual position and does
 * not mistake "raise the threshold to 36 beds" for it.
 */
export const PREFERRED_REFORM = {
  heading: 'What this site actually argues for',
  soundbite:
    'Enforce Olmstead. Fund community care. Repeal the age bar. These are not in tension — Olmstead bars unnecessary institutionalization; §1905(a) decides whether Medicaid pays for the institutional care a person’s own clinicians say is necessary.',
  lede: 'Repeal the age bar in §1905(a) — not the bed count in §1905(i) — and attach conditions to it. That combination is the preferred fix; raising the bed threshold to 36, which H.R. 5462 does, is a bridge worth supporting while the larger repeal is stuck, not a substitute for it.',
  guardrails: [
    'Medical necessity: the standing rule that federal money follows a clinical decision to admit, not a facility’s size or a diagnosis category.',
    'Community-care investment kept whole: a maintenance-of-effort requirement on non-federal community spending, so federal inpatient dollars cannot quietly replace state community dollars. §1915(l)(3) is the existing model.',
    'A community-capacity requirement, on the model H.R. 4022 already uses: each state plans for, and reports annually on, outpatient and crisis capacity.',
    'Adequate rates and workforce capacity: repeal does not answer for itself if the community system it is supposed to strengthen cannot staff or afford the care it is asked to deliver.',
    'Discharge continuity: a person leaving an IMD has a documented, funded path into community treatment, not just a payment authorization that ends at the hospital door.',
    'Quality reporting on outcomes, not just spending, so a bill’s effect can be measured after enactment rather than assumed.',
    'An explicit ADA Title II / Rehabilitation Act §504 most-integrated-setting condition, rather than assuming Medicaid compliance already carries it — the exact gap HHS itself has identified.',
  ],
  bridgeNote:
    'H.R. 5462 raises the bed threshold to 36. That still excludes the average U.S. psychiatric hospital, which has 108 beds — so it helps whichever facilities happen to fall under the new line, while removing the age bar does not depend on facility size at all. Worth passing now; not the reform this site is asking for.',
} as const;

/* ------------------------------------------------------------------ *
 * 7. BILLS IN THE 119th CONGRESS
 * ------------------------------------------------------------------ */

export interface Bill {
  number: string;
  slug: string;
  title: string;
  sponsor: string;
  party: string;
  district: string;
  introduced: string;
  cosponsors?: string;
  approach: string;
  /**
   * 0-100: where the bill's text would land the law, from today's exclusion
   * (0) to no bed limit at all (100). The site's own approach analysis, NOT a
   * measurement — see SPECTRUM_NOTE. Drives the marker on the Distance to
   * Repeal spectrum.
   */
  spectrum: number;
  /** Short form of `approach` for the spectrum marker's sub-label. */
  spectrumLabel: string;
  effect: string;
  status: string;
  congressUrl: string;
  priorVersion?: string;
}

/**
 * The first six were read against GovInfo BILLSTATUS and against the introduced
 * bill text on 2026-09-02, and are listed in the order they were introduced.
 * The seventh, H.R. 10647, was added on 2026-10-13 and read from its
 * introduced text (GovInfo BILLS-119hr10647ih); it was introduced on
 * 2026-10-01, after the September enumeration, which is why the earlier
 * count said six. The composition note below no longer states a cosponsor
 * total: the seventh bill changed the denominator, and a current total for
 * all seven has not been re-read from BILLSTATUS in this pass.
 * The eighth, H.R. 10270, was added on 2026-11-23 and read from its
 * introduced text (GovInfo BILLS-119hr10270ih) and its BILLSTATUS record;
 * it was introduced on 2026-09-03, the day after the September enumeration
 * closed, and the October pass missed it as well. It surfaced in the
 * nightly bill check of 2026-11-23, and the owner approved adding it the
 * same day.
 * The ninth, S. 5787, was added on 2026-12-01 and read from its introduced
 * text (GovInfo BILLS-119s5787is) and its BILLSTATUS record. It was
 * introduced in the Senate on 2026-11-19, but its introduced text did not
 * post to GovInfo until 2026-12-01 — the nightly checks of 2026-11-24
 * through 2026-11-30 found the BILLSTATUS record and no text, and a bill
 * is not added here until its text can be read. It is the first Senate
 * bill in this set, and the first not to go to Energy and Commerce: it
 * was read twice and referred to the Senate Committee on Finance.
 * Every one has exactly three recorded actions — introduced, introduced,
 * referred — and none has moved since. congress.gov refuses automated
 * requests, so the status here comes from GovInfo, which is the same Library
 * of Congress feed; the congress.gov link is authoritative and is the one to
 * check for anything newer.
 *
 * How the set was enumerated, because it decides whether this list is complete:
 * a congress.gov full-text search for the phrase “institution for mental
 * diseases” in the 119th Congress returns 16 results, of which five amend the
 * exclusion. That search cannot find H.R. 8095, which amends the same sentence
 * but calls it only “the Medicaid IMD exclusion” — the long phrase appears
 * nowhere in its text. A second search on the acronym found it. So both the
 * phrase and the acronym have to be searched, and the acronym’s results then
 * have to be filtered: five of its nine hits are defence bills where IMD means
 * something else, separable by policy area (“Armed Forces and National
 * Security” rather than “Health”).
 */
export const BILLS: Bill[] = [
  {
    number: 'H.R. 4022',
    slug: 'hr4022',
    title: 'Increasing Behavioral Health Treatment Act',
    sponsor: 'Salud Carbajal',
    party: 'D',
    district: 'CA-24',
    introduced: '2025-06-17',
    cosponsors: '8 (6 D, 2 R)',
    approach: 'Repeal, with a duty attached',
    spectrum: 100,
    spectrumLabel: 'repeal the exclusion outright',
    effect:
      'Strikes the age-bar clause and makes the conforming changes, then adds a new §1902(a)(20)(D) requiring each state to have a plan — and to report on it annually — for increasing outpatient and community-based behavioral health care, crisis call centers, mobile crisis units, coordinated crisis response, and data sharing between physical health, mental health and addiction providers. It is the only one of the nine that pairs a repeal with a community-capacity obligation. Rep. Zoe Lofgren of California joined as a cosponsor on November 18, 2026 (checked against the bill’s Congress.gov cosponsor list on 2026-11-23).',
    status: 'Introduced; referred to committee',
    congressUrl: 'https://www.congress.gov/bill/119th-congress/house-bill/4022',
  },
  {
    number: 'H.R. 5462',
    slug: 'hr5462',
    title: 'Michelle Alyssa Go Act',
    sponsor: 'Dan Goldman',
    party: 'D',
    district: 'NY-10',
    introduced: '2025-09-18',
    cosponsors: '15 (11 D, 4 R)',
    approach: 'Raise the threshold',
    spectrum: 54,
    spectrumLabel: 'raise the line to 36 beds',
    effect:
      'Redefines an institution for mental diseases to exclude facilities of 36 beds or fewer, if they meet certain standards. Facilities up to 36 beds could bill Medicaid. Rep. Brendan Boyle of Pennsylvania joined as a cosponsor on December 15, 2026 (checked against the bill’s BILLSTATUS record on 2026-12-16).',
    status: 'Introduced; referred to committee',
    congressUrl: 'https://www.congress.gov/bill/119th-congress/house-bill/5462',
    priorVersion: 'H.R. 8575 (118th Congress)',
  },
  {
    number: 'H.R. 5662',
    slug: 'hr5662',
    title: 'Improving Access to Institutional Mental Health Care Act',
    sponsor: 'Shri Thanedar',
    party: 'D',
    district: 'MI-13',
    introduced: '2025-09-30',
    approach: 'Clean repeal',
    spectrum: 100,
    spectrumLabel: 'repeal the exclusion outright',
    effect:
      'Strikes the age-bar clause from the concluding language of §1905(a), and strikes “65 years of age or older” and “65 years of age or over” wherever they appear in §1902(a)(20) and (21), §1905(a)(14) and §1919(e)(7)(B)(i)(I). Nothing else.',
    status: 'Introduced; referred to committee',
    congressUrl: 'https://www.congress.gov/bill/119th-congress/house-bill/5662',
  },
  {
    number: 'H.R. 5944',
    slug: 'hr5944',
    title: 'Restoring Inpatient Mental Health Access Act of 2025',
    sponsor: 'Brad Finstad',
    party: 'R',
    district: 'MN-1',
    introduced: '2025-11-07',
    cosponsors: '3 (2 R, 1 D)',
    approach: 'Let the bar expire',
    spectrum: 82,
    spectrumLabel: 'lets the bar expire',
    effect:
      'The most surgical drafting of the nine. It removes the “other than services in an institution for mental diseases” parentheticals from §1905(a)(1), (a)(4)(A) and (a)(15), repeals (a)(14) as spent, and — instead of deleting the age-bar clause — inserts “furnished before January 1, 2027” into it, so the bar expires rather than being struck. The state-plan option for addiction treatment at §1915(l) is given the same end date.',
    status: 'Introduced; referred to committee',
    congressUrl: 'https://www.congress.gov/bill/119th-congress/house-bill/5944',
  },
  {
    number: 'H.R. 6727',
    slug: 'hr6727',
    title: 'Repealing the IMD Exclusion Act',
    sponsor: 'Ritchie Torres',
    party: 'D',
    district: 'NY-15',
    introduced: '2025-12-15',
    approach: 'Full repeal',
    spectrum: 100,
    spectrumLabel: 'repeal the exclusion outright',
    effect:
      'Strikes the exclusion from Title XIX entirely, so Medicaid could cover services for eligible patients in an IMD regardless of age, where the facility meets required care and staffing standards.',
    status: 'Introduced; referred to committee',
    congressUrl: 'https://www.congress.gov/bill/119th-congress/house-bill/6727',
    priorVersion: 'H.R. 10266 (118th Congress)',
  },
  {
    number: 'H.R. 8095',
    slug: 'hr8095',
    title: 'Ensuring Medicaid Continuity for Children in Foster Care Act of 2026',
    sponsor: 'Gus Bilirakis',
    party: 'R',
    district: 'FL-12',
    introduced: '2026-03-26',
    cosponsors: '1 (1 D)',
    approach: 'Carve out one group',
    spectrum: 7,
    spectrumLabel: 'carve out one group',
    effect:
      'The narrowest of the nine, and the only one written for a named group. It leaves the age bar standing and adds an exception to it: a child in foster care placed in a qualified residential treatment program, as that term is defined at §472(k)(4), stays covered. Everyone else the bar reaches is unaffected. Like H.R. 5944 it edits the clause by position rather than by paragraph number — “the matter designated as subdivision (B) following the last numbered paragraph” — which is the drafting that survives the next renumbering of §1905(a).',
    status: 'Introduced; referred to committee',
    congressUrl: 'https://www.congress.gov/bill/119th-congress/house-bill/8095',
  },
  {
    number: 'H.R. 10270',
    slug: 'hr10270',
    title: 'Supporting 9–8–8 Crisis Stabilization Act',
    sponsor: 'Dan Goldman',
    party: 'D',
    district: 'NY-10',
    introduced: '2026-09-03',
    cosponsors: '5 (5 D)',
    approach: 'Carve out facility types',
    spectrum: 27,
    spectrumLabel: 'carve out facility types',
    effect:
      'Leaves the age bar and the bed line standing, and rewrites the definition both turn on instead. Beginning the day after enactment, §1905(i) would provide that an institution for mental diseases does not include four kinds of facility: a clinic certified by the state as a certified community behavioral health clinic for purposes of participating in a demonstration program conducted under section 223(d) of the Protecting Access to Medicare Act of 2014; a community mental health center that meets the criteria specified in section 1913(c) of the Public Health Service Act; a crisis receiving and stabilization facility, a term the bill defines in a new §1905(ll)(1); and a mental health and substance use urgent care facility, defined in §1905(ll)(2) as a facility where a person experiencing a mental or behavioral health crisis may walk in without an appointment to receive crisis assessment services, crisis intervention services, medication, and connection to other appropriate services. The crisis facility definition carries the conditions: the facility is licensed or certified under state law to furnish crisis response services, is available 24 hours a day and 7 days a week, provides at minimum 23 hours of observation and assessment services followed by 48 hours of crisis stabilization services including withdrawal management and 24-hour medical monitoring, does not deny or limit services on the basis of a patient’s ability to pay, place of residence, prior engagement with the criminal justice system, acuity, or intellectual or developmental disability, applies a sliding scale of fees adjusted to ability to pay, accepts referrals from law enforcement officers, emergency medical personnel and family members, and holds its average length of stay under 150 hours. A facility of one of the four kinds is not an IMD at all, whatever its bed count, so the exclusion never reaches the people treated in it. The Secretary owes states guidance within 180 days of enactment and, within one year, a report written with the Attorney General on how far these facilities divert mental health and substance use emergencies from law enforcement, emergency rooms, psychiatric hospitals and jails. It is Goldman’s second bill in this set: the sponsor of H.R. 5462, which would raise the threshold to 36 beds, here leaves the threshold where it is and takes four kinds of facility out of the definition instead. All five cosponsors are Democrats and all five were original; one of them, Rep. Doris Matsui of California, is the sponsor of H.R. 10280, the 9–8–8 Implementation Act of 2026, which the Congressional Research Service records as this bill’s related bill. Read from the introduced text and the bill’s BILLSTATUS record on 2026-11-23.',
    status: 'Introduced; referred to committee',
    congressUrl: 'https://www.congress.gov/bill/119th-congress/house-bill/10270',
  },
  {
    number: 'H.R. 10647',
    slug: 'hr10647',
    title: 'IMD CARE Act',
    sponsor: 'Cliff Bentz',
    party: 'R',
    district: 'OR-2',
    introduced: '2026-10-01',
    cosponsors: '2 (2 D)',
    approach: 'Opt in by state plan, capped at 30 days',
    spectrum: 36,
    spectrumLabel: 'state opt-in · 30 days',
    effect:
      'Does not move the bed line and does not strike the age bar. Instead it adds a new §1915(m): from quarters beginning on or after January 1, 2027, a state may elect by state plan amendment — no §1115 waiver negotiation — to claim federal payment for an enrolled adult aged 21 to 64 with a mental disorder in the current DSM who is a patient in an IMD, for up to 30 days in a 12-month period for each person. The conditions are the longest in any of the nine bills: the state must hold its non-federal spending on outpatient and community-based services at its fiscal 2023 level, report to the Secretary, use evidence-based placement criteria, and meet transition-of-care duties under which every IMD taking part must meet one of three alternatives for follow-up care at a lower level of clinical intensity: it is itself able to provide that care; it has an established relationship with another facility or provider that is able to provide that care and accepts patients receiving medical assistance under Medicaid, so it can arrange for a discharged patient to receive it there; or it maintains protocols requiring that contact is made with each discharged beneficiary within 72 hours of discharge, to ensure access to and engagement in follow-up care. Contact within 72 hours is the third of those options, not a duty every facility owes on top of the other two. A rule of construction says nothing in it encourages placement in an institution where a community setting would be more appropriate, and it does not displace §1115 demonstrations. Introduced by Bentz with Goldman — the sponsor of H.R. 5462 — as his original cosponsor, so the member who three times proposed raising the threshold is now also on the bill that leaves the threshold where it is and routes around it. Rep. Andrea Salinas of Oregon joined as a cosponsor on November 17, 2026. Read from the introduced text on 2026-10-13; the transition-of-care alternatives were re-read in that text, and the cosponsor list checked against the bill’s BILLSTATUS record, on 2026-11-23.',
    status: 'Introduced; referred to committee',
    congressUrl: 'https://www.congress.gov/bill/119th-congress/house-bill/10647',
  },
  {
    number: 'S. 5787',
    slug: 's5787',
    title: 'Medicaid Inclusion and Non-Discrimination Act',
    sponsor: 'Alex Padilla',
    party: 'D',
    district: 'CA',
    introduced: '2026-11-19',
    cosponsors: '3 (2 R, 1 D)',
    approach: 'Carve out 17–32 beds, with patient-rights conditions',
    spectrum: 45,
    spectrumLabel: 'carve out 17–32 beds',
    effect:
      'The first Senate bill in this set, and the only one not in the House Committee on Energy and Commerce: it was read twice and referred to the Senate Committee on Finance. It rewrites §1905(i) itself. The definition keeps its shape — a hospital, nursing facility or secure institution of more than 16 beds primarily engaged in care of persons with mental diseases — and gains an exception: such an institution is not an IMD at all if it has fewer than 33 beds (so, 17 to 32 beds) and meets the requirements the bill writes into a new §1905(i)(5). Those requirements are patient-rights conditions, not facility standards of the ordinary kind: state licensing and accreditation; screening of each patient on admission and at least every six months for physical health, mental health and substance use conditions, with capacity to address them on site or by referral; evaluation of each patient reasonably considered for guardianship or conservatorship, with referrals; a written, individualized treatment or service plan for each patient, including discharge criteria, updated at least every six months; the right to refuse a mode or course of treatment, and to refuse an experimental procedure, without informed, voluntary written consent, except as otherwise required or permitted by law, with the same rights for a guardian or conservator; restraint or seclusion only under a court order or a clinician’s order that is necessary for safety, is not coercion, discipline, convenience or retaliation, and is not a standing or as-needed order, with each use documented and recorded in the patient’s record by the end of each shift; a grievance procedure; confidential access to a state-designated patient’s rights advocacy organization and to an attorney; access to telephone, mail and other communication; religious freedom; referral on discharge to other providers; no sanction for a complaint or grievance; and discharge case management sufficient to return patients to their community of choice safely and quickly. The same section defines “secure” (continuously restricting ingress and egress of committed individuals, with a rule that a minor procedural delay is not a continuous restriction) and sets a bed-count rule: facilities may not be consolidated for counting unless they sit on a single contiguous property, share the same nongovernmental operator, and meet any further criteria the Secretary sets. Section 3 then amends §1902(a)(20) and (21): a state whose plan covers patients under 65 in one of these carved-out institutions must run an oversight, monitoring and auditing process that includes unannounced visits and documented staffing models for occupational therapy and case management, must have utilization review entities decide at least every 90 days whether each patient’s continued stay is necessary and appropriate, must designate protection and advocacy entities able to investigate abuse and neglect, and must report annually to the Secretary on how many such patients it served, their lengths of stay in 90-day increments, the number of restraint and seclusion orders (split by court and clinician orders), and how long patients who no longer needed that level of care waited for discharge. All three cosponsors were original, on November 19, 2026: Sen. Todd Young of Indiana and Sen. Bill Cassidy of Louisiana, both Republicans, and Sen. Adam Schiff of California, a Democrat. Read from the introduced text and the bill’s BILLSTATUS record on 2026-12-01; the text itself did not post to GovInfo until that day, although the bill was introduced on November 19, 2026.',
    status: 'Introduced; referred to committee',
    congressUrl: 'https://www.congress.gov/bill/119th-congress/senate-bill/5787',
  },
];

/**
 * What the set shows, stated flatly. Each half of this was read off the
 * BILLSTATUS records, not inferred: the referral line is identical in all
 * eight House bills (for H.R. 10647 and H.R. 10270 it is printed in the
 * introduced text itself); S. 5787's referral to Senate Finance is printed
 * in its introduced text and its BILLSTATUS record, and
 * the party letters come from the sponsor and cosponsor fields.
 */
export const BILLS_COMPOSITION =
  'Eight of the nine went to the same place — the House Committee on Energy and Commerce — and none has left it. The ninth, S. 5787, is the set’s first Senate bill: it went to the Senate Committee on Finance, and it has not left there either. Not one of the nine has had a hearing, a markup, a vote or a CBO score. No House bill in the set has a Senate companion — S. 5787 is a Senate vehicle of its own, not a companion to any of them. The sponsorship is bipartisan across the set rather than within each bill: three of the nine are sponsored by Republicans, and four of the nine carry Republican cosponsors. They also disagree with each other about the remedy, which is eight different answers competing for a committee slot.';

/* ------------------------------------------------------------------ *
 * 7b. THE DISTANCE TO REPEAL — a scorecard, not a forecast
 *
 * Added 2026-12-01. The percentage on the page is the sum of the points the
 * conditions below have earned. Two things in this block are the site's own
 * editorial judgment and are labeled as such on the page: the POINT WEIGHTS
 * (REPEAL_RUBRIC) and the SPECTRUM POSITIONS (the `spectrum` field on each
 * bill in BILLS). Everything else is read from BILLS: which conditions are
 * earned, which bills earned them, and the sentence naming what is left.
 * Nothing is hard-coded to 20 — the derivation test feeds a fixture bill set
 * with an advanced status through the same function and the score moves.
 * ------------------------------------------------------------------ */

/**
 * Approaches that, if enacted, would end the exclusion (or let its age bar
 * lapse). A bill is "repeal-class" when its `approach` is one of these. H.R.
 * 5944 ("Let the bar expire") is repeal-class by this rule but sits at 82 on
 * the spectrum rather than 100: its bar lapses on a date instead of being
 * struck, and it edits the surrounding paragraphs rather than deleting the
 * exclusion.
 */
export const REPEAL_APPROACHES: readonly string[] = [
  'Clean repeal',
  'Full repeal',
  'Repeal, with a duty attached',
  'Let the bar expire',
];

/**
 * How far a bill has travelled, read off its `status` string. Stages are
 * cumulative: a bill reported out of committee has, by definition, been
 * through committee. A status this function does not recognize returns
 * `null` — the data test fails on it, so a new status string from the
 * nightly bill check forces a human to extend this list instead of being
 * silently scored as "introduced".
 */
export type BillStage = 0 | 1 | 2 | 3 | 4;
export const BILL_STAGE_LABELS = [
  'introduced, in committee',
  'a hearing',
  'reported out of committee',
  'passed one chamber',
  'passed both chambers and signed',
] as const;

export function billStage(status: string): BillStage | null {
  if (/^introduced;\s*referred to committee\.?$/i.test(status.trim())) return 0;
  if (/became public law|signed by (the )?president|enacted/i.test(status)) return 4;
  if (/passed (the )?(house|senate)|agreed to in (the )?(house|senate)/i.test(status)) return 3;
  if (/reported|markup|ordered to be reported/i.test(status)) return 2;
  if (/hearing/i.test(status)) return 1;
  return null;
}

export interface RepealCondition {
  id: string;
  label: string;
  /** Point weight — the site's own judgment, stated on the page. */
  points: number;
  /** What remains, as phrases for the distance-left sentence. */
  remaining: readonly string[];
}

/** Seven conditions; the weights sum to 100. */
export const REPEAL_RUBRIC: readonly RepealCondition[] = [
  {
    id: 'house-bill',
    label: 'A repeal bill exists in the House',
    points: 10,
    remaining: ['a House repeal bill'],
  },
  {
    id: 'senate-bill',
    label: 'A repeal bill exists in the Senate',
    points: 10,
    remaining: ['a Senate repeal bill'],
  },
  {
    id: 'both-parties',
    label: 'Repeal carries both parties',
    points: 10,
    remaining: ['a repeal bill with sponsors from both parties'],
  },
  {
    id: 'hearing',
    label: 'A repeal bill gets a hearing',
    points: 15,
    remaining: ['a hearing'],
  },
  {
    id: 'reported',
    label: 'Reported out of committee',
    points: 15,
    remaining: ['a markup'],
  },
  {
    id: 'one-chamber',
    label: 'Passes one chamber',
    points: 20,
    remaining: ['a floor vote'],
  },
  {
    id: 'signed',
    label: 'Passes both chambers and is signed',
    points: 20,
    remaining: ['a second floor vote', 'a signature'],
  },
];

export interface ScoredCondition extends RepealCondition {
  earned: boolean;
  /** Points actually earned: `points` or 0. */
  got: number;
  /** One line of evidence, generated from the bills; empty when there is none to cite. */
  detail: string;
}

export interface RepealScore {
  conditions: ScoredCondition[];
  score: number;
  max: number;
  /** The unearned conditions as one sentence fragment, e.g. "a hearing, a markup, …". */
  distanceLeft: string;
}

/** Cosponsor party counts from a string like "8 (6 D, 2 R)"; null when absent. */
function cosponsorParties(b: Bill): { D: number; R: number } | null {
  if (!b.cosponsors) return null;
  const out = { D: 0, R: 0 };
  for (const m of b.cosponsors.matchAll(/(\d+)\s*([DR])\b/g)) {
    out[m[2] as 'D' | 'R'] += Number(m[1]);
  }
  return out;
}

/** "a, b, and c" — with the two floor votes collapsed into the mockup's "two floor votes". */
function joinDistance(phrases: string[]): string {
  const list = phrases.slice();
  const i = list.indexOf('a floor vote');
  const j = list.indexOf('a second floor vote');
  if (i !== -1 && j !== -1) {
    list.splice(j, 1);
    list[i] = 'two floor votes';
  }
  if (list.length <= 1) return list.join('');
  if (list.length === 2) return `${list[0]} and ${list[1]}`;
  return `${list.slice(0, -1).join(', ')}, and ${list[list.length - 1]}`;
}

/**
 * Score a bill set against the rubric. Pure: pass any bill array. `bills`
 * defaults to the live BILLS.
 *
 * Reading rules (each is a choice the data supports, none is inferred):
 *  - repeal-class = `approach` in REPEAL_APPROACHES;
 *  - chamber = bill-number prefix ("S." is the Senate, "H.R." the House);
 *  - both parties = a repeal-class bill whose cosponsors string names both
 *    D and R — the cosponsors, not the sponsor, since the sponsor's party
 *    is one party by definition;
 *  - hearing / reported / one chamber / signed = a repeal-class bill whose
 *    `status` has reached that stage (stages are cumulative, see billStage).
 *    "Signed" is one bill reaching stage 4; the two-chambers part is implied
 *    by a bill becoming law.
 */
export function computeRepealScore(
  bills: readonly Bill[] = BILLS,
  rubric: readonly RepealCondition[] = REPEAL_RUBRIC,
): RepealScore {
  const repeal = bills.filter((b) => REPEAL_APPROACHES.includes(b.approach));
  const nums = (list: readonly Bill[]) => list.map((b) => b.number).join(' · ');
  const reached = (stage: BillStage) => repeal.filter((b) => (billStage(b.status) ?? 0) >= stage);
  const house = repeal.filter((b) => b.number.startsWith('H.R.'));
  const senate = repeal.filter((b) => b.number.startsWith('S.'));
  const bipartisan = repeal.filter((b) => {
    const c = cosponsorParties(b);
    return c !== null && c.D > 0 && c.R > 0;
  });

  const verdict = (id: string): { earned: boolean; detail: string } => {
    switch (id) {
      case 'house-bill':
        return { earned: house.length > 0, detail: nums(house) };
      case 'senate-bill': {
        if (senate.length > 0) return { earned: true, detail: nums(senate) };
        const other = bills.filter((b) => b.number.startsWith('S.'));
        if (other.length === 0) return { earned: false, detail: '' };
        const kind = other.every((b) => /^carve out/i.test(b.approach))
          ? 'a carve-out, not a repeal'
          : 'not a repeal';
        return {
          earned: false,
          detail: `${other.map((b) => b.number).join(' · ')} ${other.length > 1 ? 'are' : 'is'} ${kind}`,
        };
      }
      case 'both-parties':
        return {
          earned: bipartisan.length > 0,
          detail: bipartisan
            .map((b) => {
              const c = cosponsorParties(b);
              return `${b.number}: ${c?.D} D + ${c?.R} R cosponsors`;
            })
            .join(' · '),
        };
      case 'hearing':
        return { earned: reached(1).length > 0, detail: nums(reached(1)) };
      case 'reported':
        return { earned: reached(2).length > 0, detail: nums(reached(2)) };
      case 'one-chamber':
        return { earned: reached(3).length > 0, detail: nums(reached(3)) };
      case 'signed':
        return { earned: reached(4).length > 0, detail: nums(reached(4)) };
      default:
        throw new Error(`REPEAL_RUBRIC has a condition with no derivation: ${id}`);
    }
  };

  const conditions = rubric.map((c) => {
    const v = verdict(c.id);
    return { ...c, earned: v.earned, got: v.earned ? c.points : 0, detail: v.detail };
  });
  const score = conditions.reduce((n, c) => n + c.got, 0);
  const max = conditions.reduce((n, c) => n + c.points, 0);
  const left = conditions.filter((c) => !c.earned).flatMap((c) => [...c.remaining]);
  return { conditions, score, max, distanceLeft: joinDistance(left) };
}

/** True once a bill's status has moved past "Introduced; referred to committee". */
export function billAdvanced(b: Bill): boolean {
  return (billStage(b.status) ?? 0) > 0;
}

export const SPECTRUM_NOTE =
  'The percentage scores the road, not the odds: every point is a fact Congress has or hasn’t produced yet, re-scored nightly. The point weights, and where each marker sits — where its text would land the law — are the site’s own approach analysis, not measurements. A marker fills only when its bill’s status moves.';
('The percentage scores the road, not the odds: every point is a fact Congress has or hasn’t produced yet, re-scored nightly. A marker’s position is where its text would land the law — the site’s approach analysis, not a measurement. A marker fills only when its bill’s status moves.');

/* ------------------------------------------------------------------ *
 * 7c. THE LAW, MOVING — dated events only
 *
 * Seeded 2026-12-01 from events already sourced elsewhere on this page: the
 * 1965 and 1988 entries of the history timeline, the 2015-2020 waiver / 15-day
 * / 30-day entries of the same, and the bills' own introduction dates.
 * Ticks are spaced evenly in order, not to scale — the compressed
 * workaround-years tick makes a true time axis unreadable.
 *
 * >>> APPEND POINT FOR THE NIGHTLY BILL CHECK <<<
 * When the nightly check finds a verified event (a bill added, a hearing, a
 * markup, a vote), add one entry at the END of this array, dated, with the
 * source that shows it. Keep the array in date order (a test enforces it).
 * ------------------------------------------------------------------ */

export interface TimelineEvent {
  /** ISO date, or just a year for events known only to the year. Sorts lexicographically. */
  date: string;
  /** Display override for a span, e.g. "2015–2020". */
  dateLabel?: string;
  label: string;
  /** enacted = Congress/CMS did it; live = a bill moving now. */
  kind: 'enacted' | 'live';
  source: string;
}

export const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    date: '1965',
    label: 'Medicaid inherits the exclusion',
    kind: 'enacted',
    source: 'https://www.govinfo.gov/content/pkg/STATUTE-79/pdf/STATUTE-79-Pg286.pdf',
  },
  {
    date: '1988',
    label: 'The statute draws the line at 16 beds',
    kind: 'enacted',
    source: 'https://www.govinfo.gov/content/pkg/STATUTE-102/pdf/STATUTE-102-Pg683.pdf',
  },
  {
    date: '2015',
    dateLabel: '2015–2020',
    label: 'The workaround years: waivers, the 15-day rule, a 30-day option',
    kind: 'enacted',
    source: 'https://www.congress.gov/crs-product/IF10222',
  },
  {
    date: '2025-06-17',
    label: 'H.R. 4022 — first of the nine — introduced',
    kind: 'live',
    source: 'https://www.congress.gov/bill/119th-congress/house-bill/4022',
  },
  {
    date: '2026-11-19',
    label: 'S. 5787 — the first Senate bill',
    kind: 'live',
    source: 'https://www.congress.gov/bill/119th-congress/senate-bill/5787',
  },
  {
    date: '2026-12-01',
    label: 'Nine bills live; three at full repeal',
    kind: 'live',
    source: 'https://www.congress.gov/bill/119th-congress/senate-bill/5787',
  },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2025-06-17" -> "Jun 17, 2025"; anything else is returned as is. No Date object: no timezone to slip. */
export function formatIsoDate(date: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return date;
  return `${MONTHS[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}`;
}

/** The label a timeline tick shows: the span override if there is one, else the formatted date. */
export function formatEventDate(e: TimelineEvent): string {
  return e.dateLabel ?? formatIsoDate(e.date);
}

/* ------------------------------------------------------------------ *
 * 6b. THE OTHER LIMIT — MEDICARE'S 190 DAYS
 *
 * Added 2026-10-13, after a comparison against the Treatment Advocacy
 * Center's Medicaid and Medicare Reform stance page, which treats this
 * limit and the IMD exclusion as a pair. Everything below was read that
 * day from the sources named: CMS's Medicare Benefit Policy Manual for
 * the rule itself, MedPAC's June 2023 report to Congress (Chapter 6,
 * Table 6-21) for the counts, and GovInfo / Congress.gov for the bills.
 * MedPAC's count is fee-for-service only and is dated January 2023;
 * TAC's page carries a January 2024 version of the same figure. The two
 * are stated separately below rather than merged.
 *
 * H.R. 10876 was added on 2026-11-23, read that day from its introduced
 * text (GovInfo BILLS-119hr10876ih) and its BILLSTATUS record: a second
 * House repeal of the 190-day limit, and a broader deregulation bill
 * besides. The same pass re-read H.R. 10647's §1915(m) transition-of-care
 * clause — the 72-hour contact duty is the third of three alternatives,
 * not a universal requirement — and recorded Rep. Andrea Salinas joining
 * it as a cosponsor on 2026-11-17, from its BILLSTATUS record.
 * ------------------------------------------------------------------ */

export interface MedicareBill {
  number: string;
  title: string;
  sponsor: string;
  introduced: string;
  committee: string;
  effect: string;
  url: string;
}

export const MEDICARE_LIMIT = {
  heading: 'Medicare has a limit of its own: 190 days, once, in a lifetime',
  lede: 'This page is about a Medicaid rule. The same Congress wrote a second limit into the other program, and it reaches many of the same people first — because a person with a serious mental illness often arrives on Medicare through disability, years before they turn 65.',
  rule: 'Medicare Part A will pay for no more than 190 days of inpatient care in a freestanding psychiatric hospital over a beneficiary’s entire lifetime. The days do not renew. The limit does not apply to a psychiatric unit inside a general hospital, and no other inpatient service in Medicare carries a lifetime cap of this kind.',
  ruleCite:
    'Social Security Act §1812, 42 U.S.C. §1395d; CMS, Medicare Benefit Policy Manual, Chapter 1, §50',
  ruleSource:
    'https://www.cms.gov/Regulations-and-Guidance/Guidance/Manuals/Downloads/bp102c04.pdf',
  ruleSourceName: 'CMS Medicare Benefit Policy Manual',
  points: [
    'As of January 2023, nearly 50,000 Medicare fee-for-service beneficiaries had reached the limit or were within 15 days of reaching it. Three quarters of them were on Medicare through disability rather than age, and 85 percent were low income. Nearly half had fewer than 60 lifetime reserve days left in any hospital; a fifth had none.',
    'The limit is a reason to refuse a patient, not just a reason a payment stops. Facilities told MedPAC that after a patient passes 190 days they provide the care uncompensated and help the patient obtain Medicaid — the program whose own exclusion is the subject of this page — or try to move the patient into a general-hospital unit, where Medicare still pays. Most facilities MedPAC interviewed considered 190 days insufficient for people with chronic serious mental illness, and said it made discharge placement harder.',
    'So the two limits are not parallel. They are in sequence. Medicare runs out first, on a day count; then the person falls to Medicaid, which will not pay at all if the building has more than 16 beds.',
  ],
  bills: [
    {
      number: 'H.R. 4619',
      title: 'Medicare Mental Health Inpatient Equity Act of 2025',
      sponsor: 'Paul Tonko (D-NY), with Huizenga (R-MI), Doggett (D-TX) and Fitzpatrick (R-PA)',
      introduced: '2025-07-22',
      committee: 'House Ways and Means',
      effect:
        'Amends §1812 to strike the 190-day lifetime limit on inpatient psychiatric hospital services under Medicare. Nothing else in the bill conditions or caps the change.',
      url: 'https://www.congress.gov/bill/119th-congress/house-bill/4619',
    },
    {
      number: 'S. 4076',
      title: 'Removing Medicare Mental Health Inpatient Limitations Act of 2026',
      sponsor: 'Bill Cassidy (R-LA), with Collins (R-ME) and Smith (D-MN)',
      introduced: '2026-03-12',
      committee: 'Senate Finance',
      effect:
        'The Senate companion approach to the same sentence: amends Title XVIII to eliminate the 190-day lifetime limit. Sponsored by a Republican and cosponsored from both parties.',
      url: 'https://www.congress.gov/bill/119th-congress/senate-bill/4076',
    },
    {
      number: 'H.R. 10876',
      title: 'Behavioral Healthcare Deregulation Act',
      sponsor: 'Mike Kelly (R-PA)',
      introduced: '2026-10-22',
      committee: 'House Ways and Means and Energy and Commerce',
      effect:
        'A second House proposal to repeal the cap — and a much wider bill than either of the two above, so it should not be read as a cap repeal with a different sponsor. Section 3 does repeal it: it strikes the 190-day lifetime limit from §1812, for items and services furnished on or after October 1, 2027. But the bill’s own short title is the Behavioral Healthcare Deregulation Act, and the rest of it is deregulation. Section 5 strikes paragraphs (3) and (4) of §1861(f) — the clinical-record requirement and the staffing requirements the Secretary sets for an active program of treatment, which are part of what makes a facility a psychiatric hospital at all — and it strikes subparagraphs (E) and (F) of §1886(s)(4), the requirements that an inpatient psychiatric facility collect and submit standardized patient assessment data at admission and discharge and that the quality data it submits be made public, along with clause (iv) of subparagraph (D). Section 4 bars the §1813 deductible reduction for inpatient psychiatric services furnished to a person admitted after an involuntary commitment order. Section 6 pays for behavioral health integration in primary care at 175 percent of the ordinary rate in 2027, 150 percent in 2028 and 125 percent in 2029, waives budget neutrality for the increase, and funds technical assistance for practices adopting those models. This is a separate bill from the nine Medicaid bills above and is not counted among them. Rep. Guy Reschenthaler of Pennsylvania joined as its first cosponsor on November 30, 2026 (checked against the bill’s BILLSTATUS record on 2026-12-01). Read from the introduced text on 2026-11-23.',
      url: 'https://www.congress.gov/bill/119th-congress/house-bill/10876',
    },
  ] as MedicareBill[],
  countSource:
    'https://www.medpac.gov/wp-content/uploads/2023/06/Jun23_Ch6_MedPAC_Report_To_Congress_SEC.pdf',
  countSourceName: 'MedPAC, Report to Congress, June 2023, Chapter 6',
  retrieved: '2026-10-13',
};

/* ------------------------------------------------------------------ *
 * 6c. THE INMATE EXCLUSION AND SECTION 1115 REENTRY WAIVERS
 * 6d. MEDICAID WORK REQUIREMENTS AND THE MENTAL DISORDER EXEMPTION
 *
 * Sections added 2026-10-15 and corrected 2026-10-19 against primary
 * sources: P.L. 118-42 sec. 205 (GovInfo) for the adult no-termination
 * rule effective January 1, 2026; CMS's September 23 and 25, 2026
 * approval notices and the KFF tracker for the reentry count; the CMS
 * September 2026 FAQs and the Louisiana approval letter for the 60/90-day
 * windows; P.L. 119-21 sec. 71119 and the CMS interim final rule
 * (91 FR 33348, June 3, 2026) for work requirements.
 * ------------------------------------------------------------------ */

export interface SectionSource {
  name: string;
  url: string;
}

export const REENTRY = {
  heading: 'A second exclusion: Medicaid stops at the jail door',
  lede: 'The IMD exclusion decides which hospitals Medicaid will pay. A separate rule, older in practice and just as blunt, decides which people it will pay for: federal Medicaid does not pay for most care for anyone who is an inmate of a jail or prison. For the people this page follows into jails and forensic wait lists, the two rules meet.',
  points: [
    'The inmate exclusion is not the IMD exclusion. It does not depend on bed counts or age. It turns on custody: while a person is an inmate of a public institution, federal Medicaid generally does not pay for their care, and the cost falls on the jail, the prison or the state.',
    'Section 1115 reentry demonstrations are the exception states have been building. Under an approved waiver, Medicaid can pay for a defined set of services in the period shortly before release, such as case management, medication for addiction treatment, and a supply of medication at release, so that treatment does not stop on the day a person walks out.',
    'As of late September 2026, 22 states and the District of Columbia had approved reentry demonstrations. The Biden administration approved 19 state waivers and Michigan withdrew its approval in December 2025; in September 2026 CMS approved new demonstrations for Louisiana, Minnesota and Nevada and added reentry authority to renewals for Maine and the District of Columbia. The KFF waiver tracker linked below is the live count.',
    'CMS guidance issued on September 23, 2026 shortens the window for new approvals. For adults in jails, prisons and adult tribal correctional facilities, CMS now considers up to 60 days of pre-release coverage appropriate, down from the up to 90 days its April 2023 guidance (SMD 23-003) allowed; youth correctional facilities can still be approved for up to 90 days. The window is set facility by facility, and the services covered and who qualifies are still set state by state in each approved demonstration.',
    'Whether coverage is suspended or terminated on entry matters as much as the waiver. Since January 1, 2026, federal law has barred states from terminating anyone’s Medicaid because they are an inmate of a public institution: section 205 of the Consolidated Appropriations Act, 2024 extended to adults a rule that had covered only juveniles, so a state may suspend coverage during incarceration but may not end it. The juvenile rule dates to the SUPPORT Act of 2018, and since January 1, 2025 the Consolidated Appropriations Act, 2023 has also required screening and case management for eligible juveniles in the 30 days before release after adjudication.',
    'This is the same story as the forensic wait list from the other side. People held in jail waiting for a state hospital bed are the people a reentry waiver is written for, and the people most at risk of leaving custody with no coverage and no prescription.',
  ],
  sources: [
    {
      name: 'KFF, Medicaid Waiver Tracker: Approved and Pending Section 1115 Waivers by State',
      url: WAIVER_TRACKER,
    },
    {
      name: 'CMS, Reentry Section 1115 Demonstration FAQs, September 2026',
      url: 'https://www.medicaid.gov/federal-policy-guidance/downloads/reentry-faqs-090920264015.pdf',
    },
    {
      name: 'CMS, approval notice for Louisiana, Minnesota, Nevada and the District of Columbia, September 23, 2026',
      url: 'https://content.govdelivery.com/accounts/USCMSMEDICAID/bulletins/42c2db8',
    },
    {
      name: 'CMS, approval notice for Maine, September 25, 2026',
      url: 'https://content.govdelivery.com/accounts/USCMSMEDICAID/bulletins/42c8c33',
    },
    {
      name: 'CMS, Louisiana Reentry Demonstration approval letter, September 23, 2026',
      url: 'https://www.medicaid.gov/medicaid/section-1115-demonstrations/downloads/la-reentry-1115-demo-al-stc-09232026.pdf',
    },
    {
      name: 'Public Law 118-42, Consolidated Appropriations Act, 2024, section 205',
      url: 'https://www.govinfo.gov/content/pkg/PLAW-118publ42/html/PLAW-118publ42.htm',
    },
    {
      name: 'Congressional Research Service, IF11830',
      url: 'https://www.congress.gov/crs-product/IF11830',
    },
  ] as SectionSource[],
  retrieved: '2026-10-19',
};

export const WORK_REQUIREMENTS = {
  heading: 'Work requirements, and an exemption each state must define',
  lede: 'The 2025 reconciliation law adds a new way to lose Medicaid that works the way the IMD exclusion does: coverage ends on a rule applied to paperwork, before any clinician is asked whether the person needs care.',
  points: [
    'H.R. 1, enacted as Public Law 119-21 on July 4, 2025, requires adults aged 19 to 64 in the ACA Medicaid expansion group to show, each month, 80 hours of work, community service or a work program (or a combination), half-time enrollment in school, or earnings equal to 80 hours at the federal minimum wage, unless they are excluded or exempt. States must start no later than January 1, 2027 and may start earlier. A state that shows a good-faith effort can be given more time, but no exemption can run past December 31, 2028.',
    'The law excludes people who are medically frail, which it says includes people with a substance use disorder or a "disabling mental disorder." CMS’s interim final rule, published June 3, 2026 and effective July 31, 2026, narrows that: a person counts as medically frail only if their condition "significantly impairs" their ability to comply, and people with a substance use disorder who have been in recovery for five years or more are left out. CMS declined to define "disabling mental disorder" further and left it to each state, which must keep an auditable list of qualifying conditions and a way to ask for the exclusion when a condition is not on the list.',
    'States must first try to verify the exclusion from data they already hold, including the past 12 months of claims and encounter records. Until January 1, 2028 a state may accept a statement under penalty of perjury when that data is missing; after that, only once per period of enrollment.',
    'The requirement does not apply to anyone while they are an inmate of a public institution, and a person is treated as meeting it for a month if they were incarcerated at any point in the three months before that month began, so people leaving jail or prison are not tested on their first months out.',
    'That gap falls hardest on the people this page is about. KFF found that the ACA expansion group is the main Medicaid pathway for adults with serious mental illness, and that the symptoms of those illnesses are exactly what make monthly reporting and exemption paperwork hard to complete.',
    'New York’s Office of Addiction Services and Supports has published its own summary of what H.R. 1 means for providers, an example of a state agency preparing before the federal definition exists.',
    'The mechanism is the one this page tracks throughout. Under the IMD exclusion, the building decides; under work requirements, the form decides. In neither case is the person’s own clinician the one who decides whether they keep coverage.',
  ],
  sources: [
    {
      name: 'Public Law 119-21, section 71119 (community engagement requirement)',
      url: 'https://www.govinfo.gov/content/pkg/PLAW-119publ21/html/PLAW-119publ21.htm',
    },
    {
      name: 'CMS, Medicaid Program; Community Engagement Requirement for Certain Individuals, interim final rule, 91 FR 33348 (June 3, 2026)',
      url: 'https://www.federalregister.gov/documents/2026/06/03/2026-11094/medicaid-program-community-engagement-requirement-for-certain-individuals',
    },
    {
      name: 'KFF, Implications of Medicaid Work and Reporting Requirements for Adults with Mental Health or Substance Use Disorders',
      url: 'https://www.kff.org/medicaid/implications-of-medicaid-work-and-reporting-requirements-for-adults-with-mental-health-or-substance-use-disorders/',
    },
    {
      name: 'New York State OASAS, H.R. 1 summary for providers',
      url: 'https://oasas.ny.gov/providers/hr-1',
    },
  ] as SectionSource[],
  retrieved: '2026-10-19',
};

/* ------------------------------------------------------------------ *
 * 7b. WHICH SENTENCE ACTUALLY HAS TO CHANGE
 *
 * Read against the current United States Code text of 42 U.S.C. §1396d and
 * §1396n on 2026-09-02. This is a reading of the statute, not a summary of
 * anyone's published analysis, which is why the last item below is labelled
 * as an inference rather than a finding.
 * ------------------------------------------------------------------ */

export const FIX = {
  heading: 'The sentence that has to change is the age bar, not the bed count',
  lede: 'The site is named for the number, because the number is what people hear about. But the number is in the definition. It is a different sentence that does the denying.',

  points: [
    'The “more than 16 beds” figure lives in the definition of an institution for mental diseases at §1905(i). On its own it denies nobody anything; it only decides which buildings the label attaches to.',
    'The denial is the clause quoted at the top of this page — the flush subdivision (B) following the last numbered paragraph of §1905(a), which bars payment for a patient “who has not attained 65 years of age”.',
    'People 65 and over are affirmatively covered by §1905(a)(14). People under 21 are affirmatively covered by §1905(a)(16)(A), effective January 1973. Subtract those two and the excluded class is adults aged 21 through 64, and nobody else.',
    'So raising the bed threshold moves the line and striking the age bar removes it. The two are not smaller and larger versions of the same reform; they are different reforms.',
  ],

  /** Uses HOSPITAL_SIZE.mean so the two numbers can never drift apart. */
  arithmetic: `A threshold of 36 beds would still exclude the average psychiatric hospital, which has ${HOSPITAL_SIZE.mean} beds. Raising the number helps whichever facilities happen to fall under the new line; removing the age bar does not depend on facility size at all.`,

  inference: {
    label: 'An inference from the text, not a published finding',
    body: 'There may also be a reason to leave §1905(i) alone. The definition is used elsewhere in Medicaid, including in Community First Choice at 42 U.S.C. §1396n(k), where attendant services must be furnished “in a home or community setting, which does not include a nursing facility, institution for mental diseases, or an intermediate care facility for the mentally retarded.” Widening the definition so that facilities of 36 beds or fewer are no longer institutions for mental diseases would, on the face of that sentence, also widen what counts as a home or community setting there. Repealing the age bar and leaving the definition untouched would not.',
    caution:
      'This is our own reading of the statutory text on 2026-09-02, not a claim about what any sponsor intended and not something we found stated in a CRS, MACPAC or CBO document. Anyone drafting from it should confirm it with legislative counsel.',
    source:
      'https://uscode.house.gov/view.xhtml?req=granuleid:USC-prelim-title42-section1396n&num=0&edition=prelim',
    sourceName: '42 U.S.C. §1396n(k)',
  },

  retrieved: '2026-09-02',
} as const;

/* ------------------------------------------------------------------ *
 * 8. THE ARGUMENT, BOTH WAYS
 * ------------------------------------------------------------------ */

export const ARGUMENTS = {
  repeal: {
    heading: 'The case for changing it',
    points: [
      'The exclusion discourages states from investing in inpatient care, so people who need a hospital end up boarded in emergency departments, on the street, or in jail.',
      'It singles out one category of illness for worse fiscal treatment than any other. In almost every other setting the federal government pays at least half the cost.',
      'The population of public psychiatric hospitals is already a small fraction of what it was before deinstitutionalization, so a return to mass institutionalization is not the realistic risk.',
      "Legal protections that did not exist in 1965 now exist, most importantly the integration mandate of the Supreme Court's Olmstead decision, which requires community placement where appropriate.",
    ],
    source: 'https://manhattan.institute/article/medicaids-imd-exclusion-the-case-for-repeal',
    sourceName: 'Manhattan Institute, "Medicaid\'s IMD Exclusion: The Case for Repeal" (2021)',
  },
  keep: {
    heading: 'The case for keeping it',
    points: [
      'The original purpose was to stop states shifting the cost of their asylums to the federal government. Remove it and the same incentive returns.',
      'The exclusion pushed money toward community-based care rather than large institutions. Critics of repeal argue that is a feature, not a bug.',
      'Congress has repeatedly chosen narrow exceptions — 1972, 1988, 2016, 2018 — rather than repeal, which reflects sustained concern about the cost and the institutional-care precedent.',
      'A full repeal has an unscored federal cost. Every workaround to date has been deliberately time-limited or capped.',
    ],
    source: 'https://www.congress.gov/crs-product/IF10222',
    sourceName: 'CRS IF10222 (legislative history and stated congressional intent)',
  },
};

/* ------------------------------------------------------------------ *
 * 8b. THE OBJECTION IN ITS OWN WORDS, AND AN ANSWER TO IT
 *
 * The four bullets above are our paraphrase. The block below is the actual
 * sentence, from a comment letter that was fetched and read end to end
 * (six pages) on 2026-09-02. The sentence sits in a footnote, and the
 * footnote's own first half is quoted too, because it changes how the
 * second half reads: the Bazelon Center was defending the exclusion in the
 * course of objecting to something else, not campaigning to preserve it.
 * ------------------------------------------------------------------ */

export const OBJECTION = {
  heading: 'The strongest objection, in the objector’s own words',

  quoteContext:
    'We appreciate that California has decided to limit its FFP proposal to facilities under 17 beds and are not seeking to undermine Medicaid’s “institutions for mental diseases” exclusion (IMD exclusion).',
  quote:
    'The IMD exclusion is essential to ensuring that states are incentivized to invest in community-based services rather than services in IMD settings, where FFP is not permitted.',
  attribution:
    'Judge David L. Bazelon Center for Mental Health Law, comments to HHS on California’s BH-CONNECT demonstration addendum, 30 August 2024, footnote 14.',

  supporting: [
    {
      claim:
        'The Americans with Disabilities Act and Olmstead v. L.C., 527 U.S. 581 (1999), require that people be served in the most integrated setting appropriate and not unnecessarily given institutional care.',
      note: 'Cited in the comment alongside 45 C.F.R. §84.76(b).',
    },
    {
      claim:
        'Meeting Medicaid’s rules is not the same as meeting civil-rights obligations. HHS has said so directly: “the civil rights obligations created by section 504 are separate and distinct from the requirements of Medicaid and the Social Security Act. Compliance with Medicaid requirements does not necessarily mean a recipient has met the obligations of section 504.”',
      note: '89 Fed. Reg. 40066, 40119.',
    },
    {
      claim:
        'The “linear continuum of care” — moving people through successively less restrictive congregate placements before independent housing — was called “archaic” by one court expert and “outdated” by another in DAI v. Paterson, 653 F. Supp. 2d 184 (E.D.N.Y. 2009).',
      note: 'Both experts are quoted at length in the comment.',
    },
    {
      claim:
        'The comment reports outcome figures for two community programs: New York’s Nathaniel Project, a 70% reduction in arrests within two years of admission; and Chicago’s Thresholds, an 89% reduction in arrests, an 86% decrease in jail time, and a 76% reduction in hospitalizations.',
      note: 'Stated in the comment without a citation of its own, so these are reported as the Bazelon Center’s figures rather than confirmed here.',
    },
  ],

  source:
    'https://www.bazelon.org/wp-content/uploads/2024/09/Bazelon-comment-CA-1115-BH-Connect-FINAL.pdf',
  sourceName: 'Bazelon Center comment on CA BH-CONNECT (PDF, 6 pages)',
  retrieved: '2026-09-02',
} as const;

/**
 * The answer, written as a drafting problem rather than a rebuttal. The
 * objection is about what a bill does, so the response has to be about what
 * a bill says.
 */
export const OBJECTION_ANSWER = {
  heading: 'What a bill would have to say to answer it',
  lede: 'The objection lands against long-term custodial placement used as a substitute for housing. It does not land against every version of the reform, and the versions it does not land against are ones that can be written down.',

  points: [
    'Repeal the age bar and leave the §1905(i) definition intact, so the definition keeps doing its integration-protective work in the other places Medicaid uses it.',
    'Attach a maintenance-of-effort requirement on non-federal community spending, so federal money for inpatient care cannot quietly replace state money for community care. §1915(l)(3) is the existing model.',
    'Attach a community-capacity requirement. H.R. 4022 already does this: it makes each state plan for, and report annually on, outpatient and crisis capacity.',
    'Make compliance with the most-integrated-setting obligations of ADA Title II and section 504 an explicit condition, rather than assuming Medicaid compliance carries it — which is the exact point HHS made in the passage quoted above.',
  ],

  scope:
    'One thing the reform does not reach in either direction: repealing the exclusion changes who pays for care, not who can be committed. Civil commitment is state law, and Title XIX does not touch it.',
} as const;

/* ------------------------------------------------------------------ *
 * 9. CONTACT
 * ------------------------------------------------------------------ */

export const CONTACT_EMAIL = 'hello@16bedlimit.com';

/**
 * Who publishes this site. Added 2026-09-01 on the owner's explicit
 * confirmation — until then the site named no owning entity, and guessing
 * one would have asserted tax-exempt status on no evidence.
 *
 * Every sameAs URL was looked up by the real EIN (87-1218291) against an
 * authoritative registry, then fetched and checked to confirm the page
 * actually names ESBE INCORPORATED and carries that EIN — never assembled
 * from a plausible slug. Each returned 200 with the entity's own name in
 * its <title> and zero traces of ESBE LLC (the separate for-profit,
 * EIN 85-0590511), which is the confusion this list must not create.
 *
 * every.org/esbe-incorporated is deliberately ABSENT: it answered 429
 * behind a Vercel checkpoint, which is unverified rather than confirmed,
 * and an unverified URL does not belong in an identity claim.
 */
export const PUBLISHER = {
  '@type': 'NGO',
  name: 'The 16-Bed Limit',
  legalName: 'ESBE Incorporated',
  url: 'https://16bedlimit.com',
  email: `mailto:${CONTACT_EMAIL}`,
  nonprofitStatus: 'Nonprofit501c3',
  taxID: '87-1218291',
  sameAs: [
    'https://projects.propublica.org/nonprofits/organizations/871218291',
    'https://www.guidestar.org/profile/87-1218291',
    'https://www.charitynavigator.org/ein/871218291',
  ],
} as const;

/* ------------------------------------------------------------------ *
 * TELLING CONGRESS YOU SUPPORT THESE BILLS
 *
 * ⚠️ THERE ARE NO EMAIL ADDRESSES HERE, AND THAT IS NOT AN OVERSIGHT.
 *
 * Members of the House do not publish mailboxes. Checked directly on
 * 2026-08-26: goldman.house.gov/contact and ritchietorres.house.gov/contact
 * contain zero mailto: links and zero @house.gov addresses between them
 * (a grep proven to work against a known-good string first). Both route
 * through web forms, and Goldman's posts to /address_authentication, so it
 * asks for a district address before it will take the message.
 *
 * Inventing "rep.goldman@house.gov" would produce a link that looks helpful,
 * silently bounces, and leaves someone believing they were heard. So every
 * route below is the office's own contact page, fetched and confirmed to
 * return 200 on the date shown.
 * ------------------------------------------------------------------ */

export interface ActionTarget {
  id: string;
  who: string;
  role: string;
  /** Why this office, specifically, for these bills. */
  why: string;
  /** The office's own contact page. Verified live, never constructed. */
  url: string;
  /** What the person will actually meet when they click. */
  method: string;
  verified: string;
}

export const BILL_COMMITTEE = {
  name: 'House Energy and Commerce Committee',
  why: 'Both bills were referred here and neither has moved. A bill that is never scheduled never gets a vote, so this is the committee that decides whether either one is considered at all.',
  membersUrl: 'https://energycommerce.house.gov/representatives',
  verified: '2026-08-26',
} as const;

export const ACTION_TARGETS: ActionTarget[] = [
  {
    id: 'goldman',
    who: 'Rep. Dan Goldman',
    role: 'Sponsor, H.R. 5462 and H.R. 10270 — New York’s 10th district',
    why: 'He introduced the bill that would raise the limit from 16 beds to 36. Messages of support to a sponsor are counted by their staff and cited when they ask leadership for a hearing.',
    url: 'https://goldman.house.gov/contact',
    method:
      'Web form. Asks for a district address first — if you live elsewhere, write to your own representative below instead.',
    verified: '2026-08-26',
  },
  {
    id: 'torres',
    who: 'Rep. Ritchie Torres',
    role: 'Sponsor, H.R. 6727 — New York’s 15th district',
    why: 'He introduced the bill that would repeal the exclusion outright rather than move the threshold.',
    url: 'https://ritchietorres.house.gov/contact',
    method: 'Web form.',
    verified: '2026-08-26',
  },
  {
    id: 'carbajal',
    who: 'Rep. Salud Carbajal',
    role: 'Sponsor, H.R. 4022 — California’s 24th district',
    why: 'His is the only one of the nine bills that pairs repeal with a duty on states to build outpatient and crisis capacity, which is the drafting that answers the main objection to repeal.',
    url: 'https://carbajal.house.gov/contact/',
    method: 'Web form.',
    verified: '2026-09-02',
  },
  {
    id: 'thanedar',
    who: 'Rep. Shri Thanedar',
    role: 'Sponsor, H.R. 5662 — Michigan’s 13th district',
    why: 'He introduced the shortest of the repeal bills, and it has no cosponsors at all. A bill with no cosponsors is the one where a message costs an office the least to notice.',
    url: 'https://thanedar.house.gov/contact',
    method: 'Web form.',
    verified: '2026-09-02',
  },
  {
    id: 'finstad',
    who: 'Rep. Brad Finstad',
    role: 'Sponsor, H.R. 5944 — Minnesota’s 1st district',
    why: 'One of the three Republican sponsors in the set. Anything that moves in this committee needs support on both sides of it, so this office is where a bipartisan hearing request would have to start.',
    url: 'https://finstad.house.gov/contact/',
    method: 'Web form.',
    verified: '2026-09-02',
  },
  {
    id: 'bilirakis',
    who: 'Rep. Gus Bilirakis',
    role: 'Sponsor, H.R. 8095 — Florida’s 12th district',
    why: 'Another of the three Republican sponsors. His bill is the narrow version — it protects foster children in residential treatment and leaves the bar standing for everyone else — so his office is the one to ask why the same sentence should not be fixed for the rest of the people it reaches.',
    url: 'https://bilirakis.house.gov/contact/',
    method: 'Web form.',
    verified: '2026-09-02',
  },
  {
    id: 'bentz',
    who: 'Rep. Cliff Bentz',
    role: 'Sponsor, H.R. 10647 — Oregon’s 2nd district',
    why: 'Lead sponsor of the bill introduced October 1, 2026 with Goldman as cosponsor and joined by Salinas on November 17, 2026: the state-plan route, capped at 30 days, with the maintenance-of-effort and discharge conditions attached. His office is the one to ask when it gets a hearing, and whether the 30-day cap is the price of the option or a position he would move on.',
    url: 'https://bentz.house.gov/contact',
    method: 'Web form.',
    verified: '2026-10-13',
  },
  {
    id: 'padilla',
    who: 'Sen. Alex Padilla',
    role: 'Sponsor, S. 5787 — California',
    why: 'He introduced the set’s first Senate bill on November 19, 2026: the 17-to-32-bed carve-out with the patient-rights conditions, now in the Senate Committee on Finance. His office is the one to ask when it gets a hearing, and whether the Senate will move a vehicle of its own while the eight House bills wait.',
    url: 'https://www.padilla.senate.gov/contact/',
    method: 'Web form.',
    verified: '2026-12-01',
  },
  {
    id: 'yours',
    who: 'Your own representative',
    role: 'Whoever holds your district',
    why: 'This is the message that carries the most weight, because offices weigh their own constituents. If your representative sits on Energy and Commerce, it counts for more still.',
    url: 'https://www.house.gov/representatives/find-your-representative',
    method: 'Enter your address, then use the contact form on your member’s own site.',
    verified: '2026-08-26',
  },
  {
    id: 'senators',
    who: 'Your two senators',
    role: 'Statewide',
    why: 'Eight of these bills are in the House, so a senator cannot vote on them yet — but the ninth, S. 5787, is already in the Senate, and any repeal or threshold change that passes the House still needs the Senate. Writing matters because companion bills start with senators who already hear about it.',
    url: 'https://www.senate.gov/senators/senators-contact.htm',
    method: 'Pick your state, then use each senator’s own form.',
    verified: '2026-08-26',
  },
];

/**
 * Who can actually change this, at each federal level.
 *
 * The distinction matters and the site should not blur it: **only Congress can
 * change the statute.** CMS cannot repeal the exclusion — but CMS approves the
 * section 1115 waivers that let individual states work around it, which is the
 * fastest lever that exists today and the one a state official or provider can
 * actually move. HHS sets the policy direction CMS operates under.
 *
 * Writing to CMS asking them to "repeal the IMD exclusion" is a wasted letter.
 * Writing to CMS about a waiver is not. Each entry below says which is which.
 *
 * Every URL fetched and confirmed on 2026-08-26. medicaid.gov and hhs.gov
 * answer 403 to an automated fetch and 200 in a real browser — a WAF block, not
 * a dead page; both were opened in Chrome to confirm the titles.
 */
export interface FederalLever {
  id: string;
  body: string;
  /** What this office can and cannot do about the exclusion. */
  power: string;
  /** The realistic ask — writing the wrong ask to the right office is wasted. */
  ask: string;
  url: string;
  urlLabel: string;
  verified: string;
}

/**
 * The questions the top-of-page call to action offers.
 *
 * `label` is the short button; `ask` is the full sentence actually sent to the
 * assistant, because a three-word button makes a poor prompt. Each one is
 * answerable from this site's own corpus — they are not general-knowledge
 * questions, and the assistant has no web access to bluff with.
 */
export const SITE_QUESTIONS = [
  {
    label: 'What is the 16-bed rule?',
    ask: 'Explain the Medicaid IMD exclusion and the 16-bed limit in plain language.',
  },
  {
    label: 'Does my state have a waiver?',
    ask: 'Which states have an approved section 1115 waiver for mental health, and which only have one for addiction treatment?',
  },
  {
    label: 'Who is trying to change it?',
    ask: 'Which bills would change the IMD exclusion, who introduced them, and where are they stuck?',
  },
  {
    label: 'How do I show support?',
    ask: 'How can I tell Congress I support H.R. 5462 and H.R. 6727, and who should I write to?',
  },
] as const;

export const FEDERAL_LEVERS: FederalLever[] = [
  {
    id: 'ec-health',
    body: 'House Energy and Commerce — Health Subcommittee',
    power:
      'Holds Medicaid jurisdiction in the House, and is where both H.R. 5462 and H.R. 6727 were referred. Nothing reaches a floor vote without moving through here first.',
    ask: 'Ask them to schedule a hearing or markup on the two bills by number.',
    url: 'https://energycommerce.house.gov/committees/subcommittee/health',
    urlLabel: 'Subcommittee members',
    verified: '2026-08-26',
  },
  {
    id: 'senate-finance',
    body: 'Senate Finance Committee',
    power:
      'Medicaid jurisdiction in the Senate. Any repeal or threshold change ultimately needs a Senate vehicle, and it starts here.',
    ask: 'Ask whether a Senate companion to H.R. 5462 or H.R. 6727 is being drafted.',
    url: 'https://www.finance.senate.gov/about/membership',
    urlLabel: 'Committee membership',
    verified: '2026-08-26',
  },
  {
    id: 'cms',
    body: 'CMS — Centers for Medicare and Medicaid Services',
    power:
      'Cannot repeal the exclusion; it is written into the statute. CMS does approve the section 1115 waivers that let a state get around it, which is why 37 states have an addiction-treatment waiver and only 15 have one for mental health.',
    ask: 'A waiver question, not a repeal question — whether your state has applied, where an application stands, or what a state would need to submit. Asking CMS to repeal the rule is asking the wrong agency.',
    url: 'https://www.medicaid.gov/about-us/contact-us',
    urlLabel: 'Medicaid.gov contact',
    verified: '2026-09-01',
  },
  {
    id: 'hhs',
    body: 'HHS — Office of Intergovernmental and External Affairs',
    power:
      'CMS sits inside HHS, and this is the office that handles outside stakeholders. It sets the direction CMS applies when it weighs waiver applications.',
    ask: 'Policy direction on behavioral-health waivers, rather than an individual case.',
    url: 'https://www.hhs.gov/about/agencies/iea/index.html',
    urlLabel: 'HHS IEA',
    verified: '2026-08-26',
  },
];

/**
 * Draft messages. Deliberately short, first-person, and free of anything the
 * reader cannot personally vouch for — a form letter that asserts facts the
 * sender has not checked is worth less than three honest sentences.
 */
export const SUPPORT_DRAFTS = [
  {
    id: 'hr5462',
    label: 'Support H.R. 5462 (raise the limit to 36 beds)',
    subject: 'Please support H.R. 5462, the Michelle Alyssa Go Act',
    body: `I am writing to ask you to support H.R. 5462, the Michelle Alyssa Go Act.

Medicaid will not pay for adults aged 21 to 64 who are treated in a psychiatric or addiction facility with more than 16 beds. The average psychiatric hospital in this country has 108 beds, so the rule reaches almost all of them. H.R. 5462 would raise that threshold to 36 beds for facilities that meet the standards in the bill.

The bill is sitting in the Energy and Commerce Committee and has not moved.

[If you have a personal reason for writing — a family member who could not get a bed, or work you do in this system — put it here in your own words. It is the part staff actually read.]

Thank you for your time.`,
  },
  {
    id: 'hr6727',
    label: 'Support H.R. 6727 (repeal the exclusion)',
    subject: 'Please support H.R. 6727, Repealing the IMD Exclusion Act',
    body: `I am writing to ask you to support H.R. 6727, the Repealing the IMD Exclusion Act.

Medicaid currently pays nothing toward care for adults aged 21 to 64 in a psychiatric or addiction facility with more than 16 beds. H.R. 6727 would strike that exclusion from Title XIX, so coverage would follow the patient rather than the size of the building.

The bill is sitting in the Energy and Commerce Committee and has not moved.

[If you have a personal reason for writing, put it here in your own words. It is the part staff actually read.]

Thank you for your time.`,
  },
  {
    id: 'both',
    label: 'Ask my own representative to back both',
    subject: 'The Medicaid 16-bed rule — H.R. 5462 and H.R. 6727',
    body: `I am a constituent, and I am writing about the Medicaid rule that stops federal payment for adults aged 21 to 64 in psychiatric facilities with more than 16 beds.

Two bills would change it. H.R. 5462 would raise the threshold to 36 beds. H.R. 6727 would repeal the exclusion entirely. Both are in the Energy and Commerce Committee and neither has moved.

I would like to know your position on each, and whether you will cosponsor either one.

[Add your own reason for caring about this — it matters more than anything else in this message.]

Thank you.`,
  },
];

/**
 * Shown once, directly above the intake form below — the point where a
 * reader is actually about to attach a document or describe what happened
 * to them. Checked 2026-09-06 for a duplicate before adding this: the only
 * existing language was "Redact what you need to" inside the records
 * blurb below, which is a suggestion, not a warning, and names none of the
 * specific identifiers a redaction actually has to remove.
 */
export const RECORDS_SAFETY_NOTICE = {
  heading: 'Before you send anything',
  body: 'Do not email unredacted medical records. Remove or black out names, dates of birth, home addresses, case or docket numbers, Social Security numbers, and any other identifying information before you send a document — send only redacted copies. This site is not a patient-care portal and cannot provide medical or legal advice; nothing sent here creates a provider or attorney relationship. In crisis, call or text 988.',
} as const;

export const CONTACT_INTENTS = [
  {
    id: 'records',
    label: 'Send records or documents',
    blurb:
      'Denial letters, state waiver correspondence, hospital transfer records, competency-restoration wait letters. Redact what you need to.',
    subject: 'Records for the 16-bed limit project',
    body: 'What the document is:\n\nWhat state or facility it concerns:\n\nApproximate date:\n\nMay we quote it publicly? (yes / anonymized / background only)\n\n',
  },
  {
    id: 'who',
    label: 'Ask who is working on this',
    blurb:
      'Which organizations, committees, and offices are actively moving on the IMD exclusion, and how to reach them.',
    subject: 'Who is working on the IMD exclusion?',
    body: 'What I am trying to find out:\n\nMy state or district:\n\n',
  },
  {
    id: 'story',
    label: 'Share what happened to you',
    blurb:
      'If you or someone you care about could not get a bed, that is the evidence this argument runs on.',
    subject: 'My experience with psychiatric bed access',
    body: 'What happened:\n\nState:\n\nApproximate date:\n\nMay we share this? (yes / anonymized / background only)\n\n',
  },
  {
    id: 'fund',
    label: 'Fund or support this work',
    blurb: 'Foundations, donors, and advocacy organizations — see the funding routes below.',
    subject: 'Supporting the 16-bed limit project',
    body: 'Who you are:\n\nWhat you are interested in supporting:\n\n',
  },
];

/**
 * FUNDING ROUTES — descriptive, not legal advice. Each vehicle links to the
 * governing authority so a reader can verify what it does and does not allow.
 */
export const FUNDING_ROUTES = [
  {
    vehicle: '501(c)(3) public charity',
    canDo:
      'Research, public education, and a limited amount of direct lobbying. Donations are tax-deductible.',
    cannot:
      'No campaign intervention for or against any candidate. Lobbying must stay within an insubstantial part of activities, or within the §501(h) expenditure limits if that election is made.',
    authority: 'https://www.irs.gov/charities-non-profits/lobbying',
    authorityName: 'IRS — Lobbying by 501(c)(3) organizations',
  },
  {
    vehicle: '501(c)(4) social welfare organization',
    canDo:
      'Unlimited lobbying on the IMD exclusion as its primary activity, plus some political activity as a secondary purpose.',
    cannot: 'Donations are not tax-deductible. Political activity cannot be the primary activity.',
    authority:
      'https://www.irs.gov/charities-non-profits/other-non-profits/social-welfare-organizations',
    authorityName: 'IRS — Social welfare organizations',
  },
  {
    vehicle: 'Super PAC (independent expenditure-only committee)',
    canDo:
      'Raise and spend unlimited sums from individuals, corporations, and unions on independent expenditures supporting or opposing federal candidates.',
    cannot:
      'May not contribute to, or coordinate with, a candidate or party committee. Must register and report to the FEC.',
    authority:
      'https://www.fec.gov/help-candidates-and-committees/registering-pac/types-nonconnected-pacs/',
    authorityName: 'FEC — Independent expenditure-only committees',
  },
  {
    vehicle: 'Registered lobbying',
    canDo:
      'Direct advocacy to Members of Congress and their staff on H.R. 5462, H.R. 6727, or any successor.',
    cannot:
      'Above statutory thresholds, registration and quarterly disclosure under the Lobbying Disclosure Act are mandatory.',
    authority: 'https://lda.congress.gov/',
    authorityName: 'Congress — Lobbying Disclosure Act filings',
  },
];

/* ------------------------------------------------------------------ *
 * 9b. THE LEGISLATIVE RECORD
 *
 * Sourced entirely from roll-call journals, the Statutes at Large, the
 * Federal Register and CBO. Every claim below is something the record
 * SAYS. Where the record is silent, RECORD_UNKNOWNS says so instead of
 * filling the gap — the same rule WHY_SIXTEEN follows.
 * ------------------------------------------------------------------ */

export const REPORT = {
  title: 'Who Built the 16-Bed Limit',
  href: '/reports/who-built-the-16-bed-limit.pdf',
  pages: 15,
  bytes: 825593,
  retrieved: '2026-09-01',
} as const;

export interface RecordFinding {
  id: string;
  claim: string;
  detail: string;
  source: string;
  sourceName: string;
}

export const RECORD_FINDINGS: RecordFinding[] = [
  {
    id: 'no-vote',
    claim: 'Nobody ever voted on it.',
    detail:
      'All 394 House and 497 Senate roll calls of the 89th Congress were enumerated. Exactly 16 touched H.R. 6675, and the House took only three recorded votes on the bill — none of them on an amendment. Every Title XIX provision dealing with institutions for mental diseases (Senate amendments 255, 262-263, 275, 276 and 279) was a committee amendment. Not one reached the floor.',
    source: 'https://voteview.com/data',
    sourceName: 'Voteview roll-call data',
  },
  {
    id: 'inherited',
    claim: 'Medicaid inherited the rule. It did not create it.',
    detail:
      'The exclusion dates to 1950, not 1965. P.L. 81-734 §303(a), 64 Stat. 549, created federal vendor payments and carved tuberculosis and mental-disease institutions back out of them in the same sentence. The 1935 Social Security Act rule was about an "inmate of a public institution" — an almshouse rule. The words "insane" and "asylum" appear zero times in the 1935 Ways and Means report or in the Committee on Economic Security report. In 1965 Congress actually narrowed the exclusion, by adding coverage for people 65 and over.',
    source: 'https://www.govinfo.gov/content/pkg/STATUTE-64/pdf/STATUTE-64-Pg477.pdf',
    sourceName: 'P.L. 81-734, 64 Stat. 477',
  },
  {
    id: 'long-1960',
    claim: 'The Senate voted to abolish it in 1960. A conference committee killed it overnight.',
    detail:
      'On 23 August 1960 the Senate adopted an amendment by Sen. Russell Long (D-LA) permitting federal matching of vendor payments to public mental and tuberculosis hospitals. On 24 August the conference committee agreed to the Senate’s medical-care provisions "except for Senator Long’s amendment." That is the one moment in the record where the rule was genuinely contested, and it lasted a day.',
    source: 'https://www.ssa.gov/history/1960.html',
    sourceName: 'SSA legislative chronology, 1960',
  },
  {
    id: 'technical-correction',
    claim: 'The number 16 was enacted as a technical correction.',
    detail:
      'It entered the statute at P.L. 100-360 §411(k)(14)(A), 102 Stat. 798-799, under the heading "SEC. 411. TECHNICAL CORRECTIONS TO CERTAIN HEALTH CARE PROVISIONS", subheading "(k) CORRECTIONS TO SUBTITLE B OF TITLE IV (RELATING TO MEDICAID)", paragraph "(14) CLARIFICATION OF TERM ‘INSTITUTION FOR MENTAL DISEASES’". It sits between a provision on educationally related services and a technical correction about eligibility verification.',
    source: 'https://www.govinfo.gov/content/pkg/STATUTE-102/pdf/STATUTE-102-Pg683.pdf',
    sourceName: 'P.L. 100-360, 102 Stat. 683',
  },
  {
    id: 'statute-first',
    claim: 'The statute came first. The regulation copied it.',
    detail:
      'The intuitive story — that regulators invented the number and Congress ratified it — is the wrong way round. The 1978 rule at 43 FR 45204 defined an institution for mental diseases by its "overall character" and set no bed count at all. HCFA put Congress’s number into the Code of Federal Regulations at 56 FR 8854 on 1 March 1991, in a rule titled "OBRA ’87 Conforming Amendments" — two years and eight months after the statute.',
    source: 'https://www.govinfo.gov/content/pkg/FR-1978-09-29/pdf/FR-1978-09-29.pdf',
    sourceName: '43 FR 45204 (29 Sept 1978)',
  },
  {
    id: 'tuberculosis',
    claim: 'Congress fixed this for tuberculosis and not for mental illness.',
    detail:
      'Both conditions were excluded in the same 1965 clause. §2335(f) of the Deficit Reduction Act of 1984 (P.L. 98-369) struck the words "tuberculosis or" and left the psychiatric half of the sentence standing. Forty-two years later it has not been revisited.',
    source: 'https://www.govinfo.gov/content/pkg/STATUTE-79/pdf/STATUTE-79-Pg286.pdf',
    sourceName: 'P.L. 89-97, 79 Stat. 286',
  },
  {
    id: 'hr4531',
    claim: 'In 2023 the House voted 386-37 to lift part of it. The Senate never took it up.',
    detail:
      'Section 304 of H.R. 4531 in the 118th Congress was titled "LIFTING THE IMD EXCLUSION FOR SUBSTANCE USE DISORDER". It cleared subcommittee 49-0 and full committee 29-3, then passed the House 386-37 on 12 December 2023 — Republicans 190-26, Democrats 196-11. It went to the Senate HELP Committee the next day and has not moved since: no hearing, no vote, and no member on record against it.',
    source: 'https://voteview.com/data',
    sourceName: 'Voteview roll-call data',
  },
  {
    id: 'price',
    claim: 'What keeps it alive is the price tag.',
    detail:
      'CBO scored the options in April 2023. Over 2024-2033 the narrow state-plan option for substance use disorder costs $155-560 million in net federal Medicaid spending — and that is the one Congress enacted. Repeal for substance use disorder costs $7.7 billion, repeal for mental illness $33.5 billion, and full repeal $38.4 billion. Everything ever enacted sits on the cheap side of that line. Every repeal bill sits on the expensive side, and none has left committee.',
    source: 'https://www.cbo.gov/publication/59071',
    sourceName: 'CBO Publication 59071 (April 2023)',
  },
];

export interface RollCall {
  year: number;
  chamber: string;
  measure: string;
  tally: string;
  /** Human note for the summary table — what this vote meant. */
  split: string;
  /** Party splits, computed from Voteview member cast codes. */
  dem?: string;
  rep?: string;
}

/**
 * Official tallies throughout. Party splits are computed from individual
 * Voteview member cast codes rather than read off a summary field — the
 * two disagree by one vote on several 1965 and 1972 roll calls, and the
 * official tally is the one shown.
 *
 * None of these is a vote on the exclusion. See VOTE_CAVEAT: every row is
 * an omnibus, and in sixty-one years the rule has never had a standalone
 * recorded vote.
 */
export const ROLL_CALLS: RollCall[] = [
  {
    year: 1950,
    chamber: 'House',
    measure: 'Conference report, P.L. 81-734 — origin of the carve-out',
    tally: '373-1',
    split: 'House Republicans 137-1 in favour',
    dem: '233-0',
    rep: '137-1',
  },
  {
    year: 1960,
    chamber: 'Senate',
    measure: 'Passage, Kerr-Mills (P.L. 86-778)',
    tally: '74-11',
    split: 'The Long amendment died in conference',
    dem: '43-10',
    rep: '31-1',
  },
  {
    year: 1965,
    chamber: 'House',
    measure: 'Passage, H.R. 6675',
    tally: '313-115',
    split: 'D 248-42 · R 65-73',
    dem: '248-42',
    rep: '65-73',
  },
  {
    year: 1965,
    chamber: 'Senate',
    measure: 'Passage, H.R. 6675',
    tally: '68-21',
    split: 'D 55-7 · R 13-14',
    dem: '55-7',
    rep: '13-14',
  },
  {
    year: 1972,
    chamber: 'House',
    measure: 'Conference report, P.L. 92-603 — psych under 21',
    tally: '305-1',
    split: 'Created the 21-64 band',
    dem: '176-0',
    rep: '129-1',
  },
  {
    year: 1984,
    chamber: 'House',
    measure: 'Conference report, P.L. 98-369',
    tally: '268-155',
    split: 'Struck "tuberculosis or"',
    dem: '192-69',
    rep: '76-86',
  },
  {
    year: 1988,
    chamber: 'House',
    measure: 'Conference report, P.L. 100-360',
    tally: '328-72',
    split: 'D 230-9 · R 98-63',
    dem: '230-9',
    rep: '98-63',
  },
  {
    year: 1988,
    chamber: 'Senate',
    measure: 'Conference report, P.L. 100-360',
    tally: '86-11',
    split: 'The vote that carried the number 16',
    dem: '52-0',
    rep: '34-11',
  },
  {
    year: 2023,
    chamber: 'House',
    measure: 'Passage, H.R. 4531',
    tally: '386-37',
    split: 'R 190-26 · D 196-11',
    dem: '196-11',
    rep: '190-26',
  },
];

/**
 * Named because the record names them. Every entry states what the
 * document shows that person did — nothing is inferred from proximity.
 */
export const RECORD_NAMED = [
  {
    who: 'Rep. Wilbur D. Mills (D-AR)',
    what: 'Sponsored H.R. 6675 and chaired Ways and Means, where the Medicaid title was written.',
  },
  {
    who: 'Sen. Harry F. Byrd Sr. (D-VA)',
    what: 'Chaired Senate Finance and reported the bill out 12-5, while joining four Republicans in voting against it.',
  },
  {
    who: 'Sen. Russell Long (D-LA)',
    what: 'The only member on record who tried to end the rule. His 1960 amendment passed the Senate and died in conference.',
  },
  {
    who: 'Rep. Fortney "Pete" Stark (D-CA)',
    what: 'Sponsored the 1988 bill that carried the 16-bed paragraph. There is no evidence he wrote that paragraph.',
  },
  {
    who: 'Rep. Brett Guthrie (R-KY)',
    what: 'Sponsored H.R. 4531, the 2023 bill the House passed 386-37.',
  },
];

export const RECORD_UNKNOWNS =
  'Who drafted the 16-bed paragraph in 1988 is not recoverable from the published record, and neither is any rationale for that particular figure. The conferees who struck Senator Long’s amendment in 1960 are not named in the chronology either. These are gaps in the record, not gaps in the research, and they are stated here rather than filled in.';

/**
 * People the record does NOT name. Kept separate from RECORD_NAMED so the
 * page can show an absence as an absence — a row reading "not identifiable"
 * is a finding, not a missing value someone forgot to fill in.
 */
export const RECORD_UNIDENTIFIED = [
  {
    who: 'The 1988 drafter',
    role: 'Author of the 16-bed paragraph',
    what: 'Not identifiable in the published record.',
  },
  {
    who: 'The 1960 conferees',
    role: 'Killed the Long amendment',
    what: 'Not individually recorded in the chronology.',
  },
];

/* ------------------------------------------------------------------ *
 * 9c. THE FULL RECORD  (/record)
 *
 * The accountability report, as site content rather than a PDF. Every
 * statutory quotation here was transcribed from the Statutes at Large,
 * not from a summary of it. Where the record is silent, that silence is
 * stated as a measured result — see MEASURED_ABSENCES, each row of which
 * carries the positive control that proves the search could have found
 * the thing it did not find.
 * ------------------------------------------------------------------ */

export const RECORD_SCOPE =
  'Medicaid does fund mental health care — outpatient treatment, and psychiatric units inside general hospitals. What the exclusion bars is federal Medicaid payment for an adult aged 21 to 64 who is a patient in a facility primarily engaged in treating mental disease with more than 16 beds. That is narrower than “Medicaid won’t pay for psychiatric care” — and devastating exactly where inpatient beds live, because almost no psychiatric hospital has 16 beds or fewer.';

export interface LineageStep {
  year: number;
  title: string;
  body: string;
  quote?: string;
  quoteCite?: string;
  after?: string;
  source: string;
  sourceName: string;
}

/** The chain that runs thirty years before Medicaid existed. */
export const LINEAGE: LineageStep[] = [
  {
    year: 1935,
    title: 'The Social Security Act — and it is not about mental illness',
    body: 'Title I bars aid to anyone who “is not an inmate of a public institution.” That is a poorhouse rule, aimed at almshouses. The words insane and asylum appear zero times in the House Ways and Means report or in the Committee on Economic Security’s report to the President. Aid to Dependent Children carried no such clause, which makes the exclusion an adult-category rule from birth.',
    source: 'https://www.govinfo.gov/content/pkg/STATUTE-49/pdf/STATUTE-49-Pg620.pdf',
    sourceName: 'P.L. 74-271, 49 Stat. 620',
  },
  {
    year: 1950,
    title: 'The actual origin point',
    body: 'P.L. 81-734 §303(a), 64 Stat. 549, creates federal “vendor payments” to medical providers — and then carves two categories back out of them. Mental institutions enter federal law here, as an exception to a liberalisation.',
    quote:
      '…but does not include any such payments to or care in behalf of any individual who is an inmate of a public institution (except as a patient in a medical institution) or any individual (a) who is a patient in an institution for tuberculosis or mental diseases…',
    quoteCite: 'P.L. 81-734 §303(a), 64 Stat. 549',
    after:
      'House conference report 373–1, with Republicans 137–1 in favour. Senate 82–2. Signed by Truman.',
    source: 'https://www.govinfo.gov/content/pkg/STATUTE-64/pdf/STATUTE-64-Pg477.pdf',
    sourceName: 'P.L. 81-734, 64 Stat. 477',
  },
  {
    year: 1960,
    title: 'The one time it was nearly killed',
    body: 'From the Social Security Administration’s own legislative chronology, two consecutive days:',
    quote:
      'August 23, 1960 — “An amendment introduced by Senator Long to permit Federal matching of vendor payments… to public mental and tuberculosis hospitals was adopted.”  ·  August 24, 1960 — “The Conference Committee agreed to the medical care provisions added by the Senate, except for Senator Long’s amendment.”',
    quoteCite: 'SSA legislative chronology, 1960',
    after:
      'The Senate voted to end this rule, and a conference committee reversed it in a single day. Corroborated by reading the enacted statute: no provision authorising such matching survives in P.L. 86-778, only a 42-day allowance for general-hospital care. If you want one identifiable decision point in the whole history, this is it.',
    source: 'https://www.ssa.gov/history/1960.html',
    sourceName: 'SSA legislative chronology, 1960',
  },
  {
    year: 1965,
    title: 'Medicaid inherits it — and narrows it',
    body: 'P.L. 89-97 §121(a), 79 Stat. 351–352, carries the 1950 sentence into the new Title XIX, now bounded by age, while §1905(a)(14) affirmatively covers people 65 and over in an IMD. SSA’s own contemporaneous account describes this as removing the exclusion with respect to payments for aged individuals.',
    quote:
      '“(B) any such payments with respect to care or services for any individual who has not attained 65 years of age and who is a patient in an institution for tuberculosis or mental diseases.”',
    quoteCite: 'P.L. 89-97 §121(a), 79 Stat. 351–352',
    after:
      'Sixty-one years later those words are unchanged, except that “tuberculosis or” is gone. In 1965 there was no under-21 carve-out either — the exclusion hit everyone under 65. The 21–64 band was created in 1972.',
    source: 'https://www.govinfo.gov/content/pkg/STATUTE-79/pdf/STATUTE-79-Pg286.pdf',
    sourceName: 'P.L. 89-97, 79 Stat. 286',
  },
];

export interface NumberStep {
  year: number;
  title: string;
  what: string;
}

/** Where the figure 16 actually comes from, in order. */
export const NUMBER_CHAIN: NumberStep[] = [
  {
    year: 1976,
    title: 'A group-home rule',
    what: 'SSI law exempts “a publicly operated community residence which serves no more than 16 residents.” This is the earliest 16 in this corner of federal law.',
  },
  {
    year: 1978,
    title: 'The IMD rule has no number',
    what: '43 FR 45204 defines an institution for mental diseases by its “overall character” — no bed count anywhere in it. The figure 16 appears in that same rule only for community residences.',
  },
  {
    year: 1988,
    title: '16 becomes a wall',
    what: 'OBRA ’87 had just emptied §1905(i). A 1988 “clarification” fills it with “more than 16 beds.”',
  },
  {
    year: 1991,
    title: 'The regulation catches up',
    what: '56 FR 8854 edits the rule to match: “‘an institution’ is changed to ‘a hospital, nursing facility, or other institution of more than 16 beds’.” Two years and eight months after the statute.',
  },
];

/**
 * The hypothesis this research killed. Stated as a correction rather than
 * buried, because it is the opposite of what almost every secondary source
 * (including an earlier version of this site) implies.
 */
export const NUMBER_VERDICT = {
  heading: 'A hypothesis this research killed',
  body: 'The intuitive story — that career regulators invented 16 and Congress later rubber-stamped it — is wrong, and the paper trail runs the other way. Congress wrote the number in July 1988. HCFA copied it into the Code of Federal Regulations in March 1991, in a rule expressly titled “OBRA ’87 Conforming Amendments.” The agency was conforming to Congress, not the reverse. So the “technical correction” that carried the number was not correcting anything: there was nothing yet to correct.',
  placement: [
    'SEC. 411. TECHNICAL CORRECTIONS TO CERTAIN HEALTH CARE PROVISIONS',
    '(k) CORRECTIONS TO SUBTITLE B OF TITLE IV (RELATING TO MEDICAID)',
    '(13) TREATMENT OF EDUCATIONALLY-RELATED SERVICES',
    '(14) CLARIFICATION OF TERM “INSTITUTION FOR MENTAL DISEASES”',
    '(15) ELIGIBILITY VERIFICATION TECHNICAL CORRECTION',
  ],
  placementNote:
    'Sandwiched between a schools provision and a paperwork fix. The 1976 → 1988 link is a documented structural parallel, not a documented causal chain — no paper trail says Congress borrowed the SSI figure. What is established: the number did not come from the IMD regulation, and no clinical or empirical basis for it appears anywhere in the record searched.',
  source: 'https://www.govinfo.gov/content/pkg/STATUTE-102/pdf/STATUTE-102-Pg683.pdf',
  sourceName: 'P.L. 100-360, 102 Stat. 683',
};

export const VOTE_CAVEAT =
  'Every row is a vote on an omnibus. A member voting yes in April 1965 was voting to create Medicare; a member voting no was voting against Medicare, not for the exclusion — the Republican substitute would not have removed it either. In sixty-one years the exclusion has never once been put to a standalone recorded vote. That is the finding, not a hole in it.';

export const NEGATIVE_METHOD = {
  heading: 'How that negative was measured',
  body: '“There was no vote” is a claim about a complete set, so the set was enumerated. All 394 House and 497 Senate roll calls of the 89th Congress were pulled and filtered to H.R. 6675: exactly 16 roll calls, every description read. The House took only three recorded votes on the bill in its entire life — recommit, passage, conference report — and none on any amendment at all. Then the amendments themselves: all 513 Senate amendments were read from the official conference print. Every Title XIX provision touching institutions for mental diseases — amendments 255, 262–263, 275, 276 and 279 — is labelled a Committee amendment. Not one reached the floor.',
  control:
    'Positive control: the same method surfaced 13 Senate roll calls on other specific 1965 provisions, including a 26–64 vote to strike Medicare Parts A and B outright, and it did flag Senator McCarthy’s psychiatric-exclusion amendment (which concerned Medicare and drew no roll call). An instrument that found those found zero for the Medicaid IMD exclusion.',
  gate: 'Document gate: that 32-page conference print is a pure image scan with no text layer. A keyword search would have returned zero and meant nothing, so it was read page by page.',
};

export interface CboOption {
  option: string;
  cost: string;
  status: string;
  enacted: boolean;
}

/** CBO Publication 59071, April 2023. Net federal Medicaid spending 2024–2033. */
export const CBO_OPTIONS: CboOption[] = [
  {
    option: 'Extend the narrow addiction option',
    cost: '$0.2–0.6B',
    status: 'Congress passed this',
    enacted: true,
  },
  {
    option: 'Repeal for addiction',
    cost: '$7.7B',
    status: 'Passed House, died in Senate',
    enacted: false,
  },
  { option: 'Repeal for mental illness', cost: '$33.5B', status: 'Never voted on', enacted: false },
  { option: 'Full repeal', cost: '$38.4B', status: 'Never scored in a bill', enacted: false },
];

export const PRICE_VERDICT =
  'Every IMD change that has ever become law sits on the cheap side of that line. Every repeal bill sits on the expensive side, and not one has ever been reported out of committee, scored, or given a vote in any Congress. The gap between what passes and what does not is roughly 70× to 250×.';

export const CLOSEST_CALL = {
  heading: '2023: the closest it has ever come',
  body: 'H.R. 4531 in the 118th Congress carried a section titled, verbatim, LIFTING THE IMD EXCLUSION FOR SUBSTANCE USE DISORDER. It cleared subcommittee 49–0 and full committee 29–3, then passed the House 386–37 on 12 December 2023 — Republicans 190–26, Democrats 196–11. It went to the Senate HELP Committee the next day and never moved again: no hearing, no markup, no vote, and no recorded opponent. The substance was rescued three months later inside an appropriations bill, which made the narrow 30-day addiction option permanent. The broader relief was not.',
};

export const LIVE_BILLS_NOTE =
  'Nine bills in the 119th Congress would change this rule. Eight are sitting in the House Committee on Energy and Commerce; the ninth, S. 5787, is in the Senate Committee on Finance — the set’s first Senate vehicle, though it is no House bill’s companion: the Michelle Alyssa Go Act has now been introduced in three consecutive Congresses without ever getting one, and its cosponsor count and its bipartisanship have both gone down since the 118th. No CBO score exists for any of the nine; a bill has to leave committee to get one.';

/** The answer to “which party did this”, which is that the question has no answer. */
export const PARTY_VERDICT = {
  lede: 'The voting record does not support a partisan answer. Every enactment carrying this exclusion passed with majority Republican support, under Democratic and Republican presidents alike.',
  points: [
    '1950, when mental institutions were first carved out: House Republicans voted 137–1 in favour.',
    '1960, the one contested moment: the amendment to abolish it was killed by a conference committee, not a party. More Democrats than Republicans opposed the underlying bill.',
    '1984: a Democratic House and a Republican Senate together deleted the tuberculosis half and kept the psychiatric half. Nobody in either party moved to delete both.',
    '1988: the number 16 rode in on a conference report backed by 98 Republicans and 230 Democrats, and was signed by Ronald Reagan.',
    '2023: the House voted to lift part of it 386–37, with overwhelming majorities of both parties. It still died.',
  ],
  conclusion:
    'If you are looking for someone who destroyed this, the record refuses to give you one. What it gives you is worse and more useful: a 1950 cost-allocation decision between the states and Washington that nobody has ever had to defend on a floor, because nobody has ever been made to vote on it — protected now by a $38.4 billion price tag and a constituency too sick and too poor to hire lobbyists. It survives on procedure and arithmetic, not ideology. That is why it has outlasted every majority of the last sixty-one years.',
};

export interface MeasuredAbsence {
  searched: string;
  lookedFor: string;
  result: string;
  control: string;
}

/**
 * Absences that were MEASURED, not assumed. Every row carries the positive
 * control that proves the instrument could have found the thing it did not
 * find — a search with no control is not evidence of absence.
 */
export const MEASURED_ABSENCES: MeasuredAbsence[] = [
  {
    searched: '1935 Ways and Means report + CES report to the President',
    lookedFor: 'Any mention of insanity or asylums',
    result: 'Zero',
    control: 'All 10 “institution” hits found',
  },
  {
    searched: '1935, 1950 and 1965 statutes + contemporaneous SSA accounts',
    lookedFor: 'Any stated reason for the exclusion',
    result: 'None at any step',
    control: 'Rule itself located in each',
  },
  {
    searched: '43 FR 45204, first 400 pages',
    lookedFor: '“16 beds” in the 1978 IMD definition',
    result: 'Zero',
    control: 'Page 45204 confirmed present in the extract',
  },
  {
    searched: 'Every CFR amendment to the IMD definition, 1978–1996',
    lookedFor: 'When the regulation acquired the number',
    result: '1991 — after the statute',
    control: 'Amendment chain read in full',
  },
  {
    searched: 'Pre-1978 regulation (45 CFR 248.60)',
    lookedFor: 'Whether any earlier bed count existed',
    result: 'Not searched — no CFR before 1996 is online',
    control: '—',
  },
  {
    searched: 'All 394 House + 497 Senate roll calls, 89th Congress; all 513 Senate amendments',
    lookedFor: 'Any vote on the IMD exclusion',
    result: 'Zero',
    control: '13 other amendment roll calls found',
  },
  {
    searched: 'MACPAC Report to Congress on IMDs (128 pages)',
    lookedFor: 'Any rationale for the figure 16',
    result: '2 mentions, both descriptive',
    control: '“beds” → 15 hits',
  },
  {
    searched: '2025 SUPPORT Act reauthorisation, all six text versions',
    lookedFor: 'Any IMD or Medicaid provision',
    result: 'Zero',
    control: '“opioid” → 36 hits',
  },
  {
    searched: 'CRS report IF10222 · congress.gov',
    lookedFor: 'Congressional intent for the threshold',
    result: 'Unmeasured — bot wall, not bypassed',
    control: '—',
  },
];

/**
 * The Pierce correction. This one matters because the site itself used to
 * carry the causal version, and because it is the single most repeated
 * claim about the exclusion's origin.
 */
export const PIERCE_CORRECTION =
  'The familiar story — that Congress excluded asylums because President Pierce established in 1854 that they are a state responsibility — is a reconstruction by later scholars. Pierce’s veto is real and says what it is quoted as saying. But no 1935, 1950 or 1965 primary document reached here connects the two, and the 1935 record actively cuts against it: those drafters were legislating about almshouses and never mentioned insanity at all.';

export const RECORD_CAVEATS =
  'Stated so you can discount them yourself. Vote sourcing: GovTrack draws its pre-1990 roll calls from Voteview, so they are one lineage, not two. The 1965 totals and the two conference-report party splits are independently confirmed by SSA’s official tally page; the 1965 passage-vote party splits rest on the Voteview lineage alone. Voteview’s member-level file and its own summary field also disagree by one vote on several 1965 and 1972 roll calls — official tallies are shown throughout. Bill status: congress.gov is bot-walled, so this came from GovInfo BILLSTATUS, the same Library of Congress feed, with as-of dates between November 2025 and June 2026; very recent committee action would not appear. Not established: no document connects the 1976 SSI 16-resident figure to the 1988 Medicaid number — that remains a hypothesis. The pre-1978 regulation was never searched, because no CFR earlier than 1996 is online; nor were the 1966 Handbook of Public Assistance Administration, the 1975–76 field instructions, or the 1982 State Medicaid Manual, each of which MACPAC records as carrying an IMD definition. So “16 had no regulatory predecessor” is proven for 1978–1991 and unmeasured before that. Sponsorship of the 1950 and 1972 bills is single-sourced.';

/* ------------------------------------------------------------------ *
 * 10. SOURCE INDEX (rendered as the page's bibliography)
 * ------------------------------------------------------------------ */

export interface SourceEntry {
  name: string;
  org: string;
  url: string;
  kind: 'primary' | 'government' | 'research' | 'advocacy';
  used: string;
}

export const SOURCES: SourceEntry[] = [
  /* --- Added 2026-09-02. Each was fetched and read in full that day: the
     executive order's operative text was term-counted, the Bazelon comment
     was read across all six of its pages, and the §1396n text was read at
     the Community First Choice subsection. --- */
  {
    name: 'Executive Order 14321 — Ending Crime and Disorder on America’s Streets',
    org: 'The White House (signed 24 July 2025)',
    url: 'https://www.whitehouse.gov/presidential-actions/2025/07/ending-crime-and-disorder-on-americas-streets/',
    kind: 'primary',
    used: 'The order’s operative text, source of the section 1 quotation and of every term count on this page.',
  },
  {
    name: 'Executive Order 14321, 90 FR 35817 (29 July 2025)',
    org: 'Office of the Federal Register',
    url: 'https://www.federalregister.gov/documents/2025/07/29/2025-14391/ending-crime-and-disorder-on-americas-streets',
    kind: 'primary',
    used: 'The published citation for the same order, and where its executive-order number is assigned.',
  },
  {
    name: 'Comments on the California BH-CONNECT demonstration addendum',
    org: 'Judge David L. Bazelon Center for Mental Health Law (30 August 2024)',
    url: 'https://www.bazelon.org/wp-content/uploads/2024/09/Bazelon-comment-CA-1115-BH-Connect-FINAL.pdf',
    kind: 'advocacy',
    used: 'The verbatim defence of the exclusion quoted in the debate section, and the Olmstead, section 504 and linear-continuum arguments behind it.',
  },
  {
    name: '42 U.S.C. §1396n — Community First Choice and section 1915 authorities',
    org: 'Office of the Law Revision Counsel, U.S. House of Representatives',
    url: 'https://uscode.house.gov/view.xhtml?req=granuleid:USC-prelim-title42-section1396n&num=0&edition=prelim',
    kind: 'primary',
    used: 'Subsection (k), where an institution for mental diseases is excluded from what counts as a home or community setting — the reason the definition and the age bar are different sentences to amend.',
  },
  /* --- The legislative record. Added 2026-09-01 with the accountability
     report; each was fetched and read that day. Statutes at Large and the
     Federal Register are served as PDFs, which is why some are large. --- */
  {
    name: 'P.L. 89-97, 79 Stat. 286 — Social Security Amendments of 1965',
    org: 'U.S. Government Publishing Office (Statutes at Large)',
    url: 'https://www.govinfo.gov/content/pkg/STATUTE-79/pdf/STATUTE-79-Pg286.pdf',
    kind: 'primary',
    used: 'The enacted text creating Medicaid, and the clause excluding both tuberculosis and mental-disease institutions.',
  },
  {
    name: 'P.L. 81-734, 64 Stat. 477 — Social Security Act Amendments of 1950',
    org: 'U.S. Government Publishing Office (Statutes at Large)',
    url: 'https://www.govinfo.gov/content/pkg/STATUTE-64/pdf/STATUTE-64-Pg477.pdf',
    kind: 'primary',
    used: 'Section 303(a), 64 Stat. 549 — where the exclusion actually begins, fifteen years before Medicaid.',
  },
  {
    name: 'P.L. 74-271, 49 Stat. 620 — Social Security Act of 1935',
    org: 'U.S. Government Publishing Office (Statutes at Large)',
    url: 'https://www.govinfo.gov/content/pkg/STATUTE-49/pdf/STATUTE-49-Pg620.pdf',
    kind: 'primary',
    used: 'The original "inmate of a public institution" rule, which names no psychiatric facility.',
  },
  {
    name: 'P.L. 100-360, 102 Stat. 683 — Medicare Catastrophic Coverage Act of 1988',
    org: 'U.S. Government Publishing Office (Statutes at Large)',
    url: 'https://www.govinfo.gov/content/pkg/STATUTE-102/pdf/STATUTE-102-Pg683.pdf',
    kind: 'primary',
    used: 'Section 411(k)(14)(A), 102 Stat. 798-799 — the technical correction that put "16" in the statute.',
  },
  {
    name: '43 FR 45204 (29 September 1978) — the first IMD definition',
    org: 'Office of the Federal Register',
    url: 'https://www.govinfo.gov/content/pkg/FR-1978-09-29/pdf/FR-1978-09-29.pdf',
    kind: 'primary',
    used: 'The rule that defined an IMD by "overall character" and set no bed count. Warning: this is the whole day\'s Federal Register, about 126 MB — not a mobile download.',
  },
  {
    name: '43 FR 55379 (28 November 1978) — the SSI community-residence rule',
    org: 'Office of the Federal Register',
    url: 'https://www.govinfo.gov/content/pkg/FR-1978-11-28/pdf/FR-1978-11-28.pdf',
    kind: 'primary',
    used: 'The nearest thing to an official statement about the figure: Congress "envisions a 16 resident capacity as an outer limit". Published two months after the IMD rule that had no bed count at all — same agency, same year. Warning: the whole day\'s Federal Register, about 96 MB.',
  },
  {
    name: 'SSR 79-8 — publicly operated community residences serving no more than 16 residents',
    org: 'Social Security Administration',
    url: 'https://www.ssa.gov/OP_Home/rulings/ssi/01/SSR79-08-ssi-01.html',
    kind: 'primary',
    used: "SSA's own ruling on the 16-resident threshold. Gives the deinstitutionalization purpose behind small residences and never justifies the number. Rescinded 1986.",
  },
  {
    name: 'Legislative history, 1960',
    org: 'Social Security Administration',
    url: 'https://www.ssa.gov/history/1960.html',
    kind: 'primary',
    used: 'The Long amendment of 23 August 1960 and its removal in conference the next day.',
  },
  {
    name: 'Vote tallies for passage of Medicare in 1965',
    org: 'Social Security Administration',
    url: 'https://www.ssa.gov/history/tally65.html',
    kind: 'primary',
    used: 'Official House and Senate tallies on H.R. 6675.',
  },
  {
    name: '42 U.S.C. §1382 — SSI and public institutions',
    org: 'Legal Information Institute, Cornell Law School',
    url: 'https://www.law.cornell.edu/uscode/text/42/1382',
    kind: 'primary',
    used: 'The parallel benefit rule for a person residing in a public institution.',
  },
  {
    name: "Budgetary Effects of Policies to Modify or Eliminate Medicaid's IMD Exclusion",
    org: 'Congressional Budget Office (April 2023)',
    url: 'https://www.cbo.gov/publication/59071',
    kind: 'government',
    used: 'Ten-year federal cost of each repeal option, including the $38.4 billion full-repeal estimate.',
  },
  {
    name: 'Congressional roll-call database',
    org: 'Voteview (UCLA)',
    url: 'https://voteview.com/data',
    kind: 'research',
    used: 'Roll-call tallies and the party splits computed from member cast codes.',
  },
  {
    name: 'Social Security Act §1905 (compiled)',
    org: 'Social Security Administration',
    url: 'https://www.ssa.gov/OP_Home/ssact/title19/1905.htm',
    kind: 'primary',
    used: 'Statutory definition of an institution for mental diseases.',
  },
  {
    name: '42 U.S.C. §1396d',
    org: 'Office of the Law Revision Counsel, U.S. House',
    url: 'https://uscode.house.gov/view.xhtml?req=granuleid:USC-prelim-title42-section1396d&num=0&edition=prelim',
    kind: 'primary',
    used: 'Current text of the exclusion and its §1915(l) exception.',
  },
  {
    name: "Medicaid's Institution for Mental Diseases (IMD) Exclusion, IF10222",
    org: 'Congressional Research Service',
    url: 'https://www.congress.gov/crs-product/IF10222',
    kind: 'government',
    used: 'Legislative history, waiver authorities, state waiver table.',
  },
  {
    name: 'Payment for services in institutions for mental diseases (IMDs)',
    org: 'MACPAC',
    url: 'https://www.macpac.gov/subtopic/payment-for-services-in-institutions-for-mental-diseases-imds/',
    kind: 'government',
    used: 'Payment authorities, DSH treatment, SUPPORT Act provisions.',
  },
  {
    name: 'Report to Congress on Oversight of Institutions for Mental Diseases',
    org: 'MACPAC',
    url: 'https://www.macpac.gov/publication/report-to-congress-on-oversight-of-institutions-for-mental-diseases/',
    kind: 'government',
    used: 'Federal oversight of IMD facilities.',
  },
  {
    name: "U.S. Psychiatric Hospitals Under Medicaid's IMD Exclusion",
    org: 'Manhattan Institute (Carolyn D. Gorman, Aug 2025)',
    url: 'https://manhattan.institute/article/us-psychiatric-hospitals-under-medicaids-institutions-for-mental-diseases-exclusion',
    kind: 'research',
    used: 'Hospital size distribution, bed-eligibility share, reform scenarios.',
  },
  {
    name: "Medicaid's IMD Exclusion: The Case for Repeal",
    org: 'Manhattan Institute (Stephen Eide & Carolyn D. Gorman, 2021)',
    url: 'https://manhattan.institute/article/medicaids-imd-exclusion-the-case-for-repeal',
    kind: 'research',
    used: 'History of the exclusion and the repeal argument.',
  },
  {
    name: 'Prevention Over Punishment',
    org: 'Treatment Advocacy Center (2024)',
    url: 'https://www.tac.org/reports_publications/state-psychiatric-hospital-beds/',
    kind: 'advocacy',
    used: '2023 state hospital bed count and per-capita figure.',
  },
  {
    name: 'Going, Going, Gone',
    org: 'Treatment Advocacy Center (2016)',
    url: 'https://www.tac.org/reports_publications/going-going-gone-trends-and-consequences-of-eliminating-state-psychiatric-beds/',
    kind: 'advocacy',
    used: '2016 and 2010 bed counts, forensic share, wait lists.',
  },
  {
    name: 'The Psychiatric Bed Crisis in the US',
    org: 'American Psychiatric Association',
    url: 'https://www.psychiatry.org/psychiatrists/research/psychiatric-bed-crisis-report',
    kind: 'research',
    used: '1955 peak of 558,922 residents in state mental hospitals.',
  },
  {
    name: 'Indicators of Mental Health Problems Reported by Prisoners, SPI 2016',
    org: 'Bureau of Justice Statistics',
    url: 'https://bjs.ojp.gov/library/publications/indicators-mental-health-problems-reported-prisoners-survey-prison-inmates',
    kind: 'government',
    used: 'Serious psychological distress among people in prison.',
  },
  {
    name: '2024 AHAR Part 1: Point-in-Time Estimates of Homelessness',
    org: 'U.S. Department of Housing and Urban Development',
    url: 'https://www.huduser.gov/portal/datasets/ahar/2024-ahar-part-1-pit-estimates-of-homelessness-in-the-us.html',
    kind: 'government',
    used: 'January 2024 point-in-time homelessness count.',
  },
  {
    name: 'The Medicaid IMD Exclusion: An Overview and Opportunities for Reform',
    org: 'Legal Action Center',
    url: 'https://www.lac.org/assets/files/IMD_exclusion_fact_sheet.pdf',
    kind: 'advocacy',
    used: 'How a facility is judged to be an IMD; regulations unchanged since 1988.',
  },
  {
    name: 'Medicaid Waiver Tracker',
    org: 'KFF',
    url: 'https://www.kff.org/medicaid/medicaid-waiver-tracker-approved-and-pending-section-1115-waivers-by-state/',
    kind: 'research',
    used: 'Underlying source for the state waiver table, and the live count of approved and pending Section 1115 reentry demonstrations, including the 19 Biden-era approvals, the September 2026 approvals and Michigan’s December 2025 withdrawal.',
  },
  /* --- Added 2026-10-13 with the Medicare 190-day section and the seventh
     bill. Each was fetched and read that day: the H.R. 10647 text in full
     from GovInfo, the MedPAC chapter's 190-day analysis and Table 6-21,
     and the CMS manual section that states the limit. --- */
  {
    name: 'Medicare Benefit Policy Manual, Chapter 1, §50 — Inpatient Psychiatric Hospital Services, Lifetime Limitation',
    org: 'Centers for Medicare & Medicaid Services',
    url: 'https://www.cms.gov/Regulations-and-Guidance/Guidance/Manuals/Downloads/bp102c04.pdf',
    kind: 'primary',
    used: 'The 190-day lifetime limit as CMS states it to the facilities that have to apply it.',
  },
  {
    name: 'Behavioral Health Services in the Medicare Program (Chapter 6), Report to Congress, June 2023',
    org: 'MedPAC',
    url: 'https://www.medpac.gov/wp-content/uploads/2023/06/Jun23_Ch6_MedPAC_Report_To_Congress_SEC.pdf',
    kind: 'government',
    used: 'Nearly 50,000 fee-for-service beneficiaries at or within 15 days of the 190-day limit as of January 2023 (Table 6-21), and what facilities reported doing once a patient passes it.',
  },
  {
    name: 'H.R. 10647 (IMD CARE Act), introduced text',
    org: 'U.S. Government Publishing Office (GovInfo)',
    url: 'https://www.govinfo.gov/content/pkg/BILLS-119hr10647ih/html/BILLS-119hr10647ih.htm',
    kind: 'primary',
    used: 'The seventh bill: the new §1915(m) state plan option, its 30-day cap, maintenance-of-effort and transition-of-care conditions, read in full.',
  },
  /* --- Added 2026-11-23 with the eighth bill. The H.R. 10270 text was
     fetched and read in full that day from GovInfo, with its BILLSTATUS
     record. --- */
  {
    name: 'H.R. 10270 (Supporting 9–8–8 Crisis Stabilization Act), introduced text',
    org: 'U.S. Government Publishing Office (GovInfo)',
    url: 'https://www.govinfo.gov/content/pkg/BILLS-119hr10270ih/html/BILLS-119hr10270ih.htm',
    kind: 'primary',
    used: 'The eighth bill: the new §1905(i)(2) carve-out taking certified community behavioral health clinics, community mental health centers, crisis receiving and stabilization facilities and mental health and substance use urgent care facilities out of the IMD definition, with the §1905(ll) definitions and their conditions, read in full.',
  },
  /* --- Added 2026-12-01 with the ninth bill. The S. 5787 text was
     fetched and read in full that day from GovInfo, with its BILLSTATUS
     record; the text had not posted when the bill was introduced on
     2026-11-19, which is why the bill is added now and not then. --- */
  {
    name: 'S. 5787 (Medicaid Inclusion and Non-Discrimination Act / MIND Act), introduced text',
    org: 'U.S. Government Publishing Office (GovInfo)',
    url: 'https://www.govinfo.gov/content/pkg/BILLS-119s5787is/html/BILLS-119s5787is.htm',
    kind: 'primary',
    used: 'The ninth bill, and the first Senate bill in the set: the rewritten §1905(i), its exception for institutions of 17 to 32 beds meeting the new §1905(i)(5) patient-rights requirements, and the §1902(a) state-plan oversight, utilization-review and annual-report duties, read in full.',
  },
  {
    name: 'H.R. 4619 (Medicare Mental Health Inpatient Equity Act of 2025), introduced text',
    org: 'U.S. Government Publishing Office (GovInfo)',
    url: 'https://www.govinfo.gov/app/details/BILLS-119hr4619ih',
    kind: 'primary',
    used: 'The House bill that would strike the 190-day limit from §1812.',
  },
  {
    name: 'H.R. 10876 (Behavioral Healthcare Deregulation Act), introduced text',
    org: 'U.S. Government Publishing Office (GovInfo)',
    url: 'https://www.govinfo.gov/app/details/BILLS-119hr10876ih',
    kind: 'primary',
    used: 'Read on 2026-11-23. The second House bill that would strike the 190-day limit from §1812 — and the bill that would also remove the standardized admission-and-discharge assessment requirement and the public quality-reporting requirement for inpatient psychiatric facilities, at §1886(s)(4)(E) and (F).',
  },
  {
    name: 'Medicaid and Medicare Reform',
    org: 'Treatment Advocacy Center (stance page, document 26-9)',
    url: 'https://www.tac.org/our_stances/medicaid-and-medicare-reform/',
    kind: 'advocacy',
    used: 'The comparison that prompted the 190-day section: TAC treats the IMD exclusion and the 190-day limit as a pair of discriminatory policies, and adds positions on reentry waivers and work-requirement exemptions, now covered in their own sections. Its June 2026 reentry count and exemption status have since been superseded by the primary sources below.',
  },
  {
    name: 'Reentry Section 1115 Demonstration Opportunity, Frequently Asked Questions (September 2026)',
    org: 'Centers for Medicare & Medicaid Services',
    url: 'https://www.medicaid.gov/federal-policy-guidance/downloads/reentry-faqs-090920264015.pdf',
    kind: 'government',
    used: 'For new approvals, up to 60 days of pre-release coverage in jails, prisons and adult tribal correctional facilities and up to 90 days in youth correctional facilities, replacing the up to 90 days in SMD 23-003.',
  },
  {
    name: 'IF11830, Medicaid and incarcerated individuals',
    org: 'Congressional Research Service',
    url: 'https://www.congress.gov/crs-product/IF11830',
    kind: 'government',
    used: 'Background on the inmate exclusion and Medicaid coverage during incarceration.',
  },
  {
    name: 'Consolidated Appropriations Act, 2024 (Public Law 118-42), division G, section 205',
    org: 'U.S. Government Publishing Office (GovInfo)',
    url: 'https://www.govinfo.gov/content/pkg/PLAW-118publ42/html/PLAW-118publ42.htm',
    kind: 'primary',
    used: 'Prohibition on terminating Medicaid because of incarceration, extended from juveniles to all individuals effective January 1, 2026.',
  },
  {
    name: 'CMS approves three new reentry Section 1115 demonstrations and releases reentry FAQs (September 23, 2026)',
    org: 'Centers for Medicare & Medicaid Services',
    url: 'https://content.govdelivery.com/accounts/USCMSMEDICAID/bulletins/42c2db8',
    kind: 'government',
    used: 'Approvals for Louisiana, Minnesota and Nevada and reentry authority in the District of Columbia renewal, and the release of the September 2026 FAQs.',
  },
  {
    name: 'CMS approves a five-year renewal of Maine’s Whole Person Care waiver (September 25, 2026)',
    org: 'Centers for Medicare & Medicaid Services',
    url: 'https://content.govdelivery.com/accounts/USCMSMEDICAID/bulletins/42c8c33',
    kind: 'government',
    used: 'New pre-release authority for Maine.',
  },
  {
    name: 'Louisiana Reentry Demonstration approval letter and special terms and conditions (September 23, 2026)',
    org: 'Centers for Medicare & Medicaid Services',
    url: 'https://www.medicaid.gov/medicaid/section-1115-demonstrations/downloads/la-reentry-1115-demo-al-stc-09232026.pdf',
    kind: 'government',
    used: 'CMS’s reasoning for 60 rather than 90 days and for setting the window by facility.',
  },
  {
    name: 'Implications of Medicaid Work and Reporting Requirements for Adults with Mental Health or Substance Use Disorders',
    org: 'KFF',
    url: 'https://www.kff.org/medicaid/implications-of-medicaid-work-and-reporting-requirements-for-adults-with-mental-health-or-substance-use-disorders/',
    kind: 'research',
    used: 'Why exemption paperwork is hardest for adults with serious mental illness, and the expansion group as their main Medicaid pathway.',
  },
  {
    name: 'One Big Beautiful Bill Act (Public Law 119-21), section 71119',
    org: 'U.S. Government Publishing Office (GovInfo)',
    url: 'https://www.govinfo.gov/content/pkg/PLAW-119publ21/html/PLAW-119publ21.htm',
    kind: 'primary',
    used: 'The community engagement requirement: who it covers, the 80-hour standard, the January 1, 2027 start, the December 31, 2028 limit on exemptions, the medically frail and inmate exclusions, and the three-month post-release rule.',
  },
  {
    name: 'Medicaid Program; Community Engagement Requirement for Certain Individuals, interim final rule with comment period, 91 FR 33348 (June 3, 2026)',
    org: 'Centers for Medicare & Medicaid Services (Federal Register)',
    url: 'https://www.federalregister.gov/documents/2026/06/03/2026-11094/medicaid-program-community-engagement-requirement-for-certain-individuals',
    kind: 'primary',
    used: 'The "significantly impairs" test for medical frailty, the five-year stable-recovery carve-out for substance use disorder, CMS declining to define disabling mental disorder further, state condition lists, and verification rules before and after January 1, 2028.',
  },
  {
    name: 'H.R. 1 summary for providers',
    org: 'New York State Office of Addiction Services and Supports',
    url: 'https://oasas.ny.gov/providers/hr-1',
    kind: 'government',
    used: 'A state agency summary of the H.R. 1 community-engagement requirement as it affects addiction treatment providers.',
  },
  /* --- Added 2026-12-18 for the deaths ledger (src/deaths.ts). The figures were
     read from search excerpts of these pages, not from the full documents. --- */
  ...DEATHS_SOURCES,
];

/* ------------------------------------------------------------------ *
 * 11. CHATBOT GROUNDING
 * The assistant answers only from this corpus.
 * ------------------------------------------------------------------ */

export function buildKnowledgeBase(): string {
  const lines: string[] = [];

  lines.push('# THE MEDICAID IMD EXCLUSION — VERIFIED REFERENCE');
  lines.push(`All figures retrieved ${RETRIEVED}.`);
  lines.push('');

  lines.push('## The statute');
  lines.push(`Definition (${STATUTE.definitionCite}): "${STATUTE.definitionText}"`);
  lines.push(`Exclusion (${STATUTE.exclusionCite}): "${STATUTE.exclusionText}"`);
  lines.push(STATUTE.citationCaveat);
  lines.push(
    'Practical effect: Medicaid will not pay for care delivered to an adult aged 21 through 64 who is a patient in a psychiatric or substance-use facility with more than 16 beds. The bar covers services delivered outside the facility too, while the person is a patient there. People 65 and over, and people under 21, are covered by longstanding exceptions.',
  );
  lines.push('');

  lines.push('## Executive Order 14321 and the statute (added 2026-09-02)');
  lines.push(
    `${EXECUTIVE_ORDER.number}, "${EXECUTIVE_ORDER.title}", signed ${EXECUTIVE_ORDER.signed}, published ${EXECUTIVE_ORDER.published} at ${EXECUTIVE_ORDER.citation}.`,
  );
  lines.push(`${EXECUTIVE_ORDER.purposeCite}, verbatim: "${EXECUTIVE_ORDER.purposeQuote}"`);
  for (const pr of EXECUTIVE_ORDER.provisions) lines.push(`- ${pr.cite}: ${pr.what}`);
  lines.push(
    `Term counts in the order's OPERATIVE text, measured ${EXECUTIVE_ORDER.retrieved}. Present: ${EXECUTIVE_ORDER.present.map((t) => `"${t.term}" ${t.count}`).join(', ')}. Absent: ${EXECUTIVE_ORDER.absent.map((t) => `"${t.term}" ${t.count}`).join(', ')}. The present counts are the control that proves the search worked. The single "Medicaid" string anywhere on that web page is a headline in the site's own navigation menu, not a word in the order.`,
  );
  lines.push(EXECUTIVE_ORDER.reading);
  lines.push(`IMPORTANT LIMIT ON THIS COMPARISON: ${EXECUTIVE_ORDER.limit}`);
  lines.push('');

  lines.push('## Why the number is 16 (most asked question)');
  for (const d of WHY_SIXTEEN.documented) lines.push(`- ${d.claim} (${d.sourceName})`);
  lines.push(`- WHAT IS NOT DOCUMENTED: ${WHY_SIXTEEN.notDocumented}`);
  lines.push(
    `NEAREST THING TO A RATIONALE (and it is a purpose, not a derivation): ${WHY_SIXTEEN.nearest.finding} ${WHY_SIXTEEN.nearest.caution} Source: ${WHY_SIXTEEN.nearest.sourceName}.`,
  );
  lines.push(
    `When asked why the number is 16, say plainly that the exception was added in 1988 and that no published rationale for that particular figure appears in the standard references, which were checked: ${WHY_SIXTEEN.searched} Do not speculate about a reason. The absence is the answer, and it is a fair thing to say out loud.`,
  );
  lines.push('');

  lines.push('## Timeline');
  for (const t of TIMELINE) {
    lines.push(`${t.year} — ${t.law} — ${t.title}: ${t.what}`);
  }
  lines.push('');

  lines.push('## Psychiatric bed decline');
  for (const p of BED_SERIES) {
    const bits = [`${p.year}:`];
    if (p.beds) bits.push(`${p.beds.toLocaleString()} beds`);
    if (p.perCapita) bits.push(`${p.perCapita} per 100,000 population`);
    bits.push(`(${p.sourceName})`);
    if (p.note) bits.push(`Note: ${p.note}`);
    lines.push(bits.join(' '));
  }
  lines.push(
    `Headline: from ${BED_HEADLINE.peakBeds.toLocaleString()} in ${BED_HEADLINE.peakYear} to ${BED_HEADLINE.latestBeds.toLocaleString()} in ${BED_HEADLINE.latestYear}, a decline of ${BED_HEADLINE.pctDecline.toFixed(1)}% in absolute terms. Public psychiatric beds are down ${BED_HEADLINE.publicBedDeclineClaim} (${BED_HEADLINE.publicBedDeclineSourceName}).`,
  );
  lines.push('');

  lines.push('## Hospital size versus the 16-bed line');
  for (const f of HOSPITAL_SIZE.findings) lines.push(`- ${f}`);
  lines.push(`Source: ${HOSPITAL_SIZE.sourceName}`);
  lines.push('');

  lines.push('## State section 1115 waivers');
  lines.push(`As of ${WAIVER_AS_OF} (${WAIVER_SOURCE_NAME}).`);
  lines.push(
    "KFF MEDICAID WAIVER TRACKER (JANUARY 2025) — this is the complete and authoritative list. Every state and DC appears exactly once below. To answer a question about any state, read that state's own line verbatim. Do NOT infer a state's status from any other list, and do NOT assume a large or populous state has a waiver. If a state's line says it has none, it has none.",
  );
  lines.push(
    'Each line has exactly two fields, and both are always stated. Read both. "pending" is NOT "approved" — a pending application means the state does NOT currently have that waiver.',
  );
  for (const [code, name] of Object.entries(STATE_NAMES)) {
    // A state can hold an approved waiver AND have a further application
    // pending (an amendment or renewal). CRS Table 1 lists MA and WA in both
    // columns. Approved wins the headline; the pending part is stated after it.
    const field = (approved: boolean, pending: boolean): string =>
      approved
        ? pending
          ? 'APPROVED (a further application is also pending)'
          : 'APPROVED'
        : pending
          ? 'NOT APPROVED (application pending with CMS)'
          : 'NONE';
    const sud = field(SUD_APPROVED.includes(code), SUD_PENDING.includes(code));
    const smi = field(SMI_APPROVED.includes(code), SMI_PENDING.includes(code));
    lines.push(
      `${name} (${code}) | addiction-treatment waiver: ${sud} | mental-health waiver: ${smi}`,
    );
  }
  lines.push(
    `Totals: ${SUD_APPROVED.length} jurisdictions approved for substance use disorder treatment, ${SMI_APPROVED.length} approved for mental health treatment.`,
  );
  lines.push(
    'Waivers are time-limited demonstrations, not a permanent change to the law. They typically cover only short-term stays and require the state to meet CMS milestones.',
  );
  lines.push('');

  lines.push('## Consequences');
  for (const c of CONSEQUENCES)
    lines.push(`- [${c.kind}] ${c.stat}: ${c.detail} (${c.sourceName})`);
  for (const p of PREVALENCE) lines.push(`- [prevalence] ${p.stat}: ${p.detail} (${p.sourceName})`);
  lines.push('');

  lines.push('## Bills in the 119th Congress');
  for (const b of BILLS) {
    lines.push(
      `${b.number} — ${b.title}. Sponsor ${b.sponsor} (${b.party}-${b.district}), introduced ${b.introduced}. ${b.approach}. ${b.effect} Status: ${b.status}.${b.cosponsors ? ` Cosponsors: ${b.cosponsors}.` : ''}${b.priorVersion ? ` Earlier version: ${b.priorVersion}.` : ''}`,
    );
  }
  lines.push(BILLS_COMPOSITION);
  lines.push('');

  lines.push("## Medicare's 190-day lifetime limit (the other program's limit)");
  lines.push(`${MEDICARE_LIMIT.rule} (${MEDICARE_LIMIT.ruleCite})`);
  for (const p of MEDICARE_LIMIT.points) lines.push(`- ${p}`);
  for (const b of MEDICARE_LIMIT.bills)
    lines.push(
      `${b.number} — ${b.title}. Sponsor ${b.sponsor}, introduced ${b.introduced}, ${b.committee}. ${b.effect}`,
    );
  lines.push(`Counts: ${MEDICARE_LIMIT.countSourceName}, read ${MEDICARE_LIMIT.retrieved}.`);
  lines.push('');

  lines.push('## The inmate exclusion and Section 1115 reentry waivers');
  lines.push(REENTRY.lede);
  for (const p of REENTRY.points) lines.push(`- ${p}`);
  lines.push(
    `Sources (read ${REENTRY.retrieved}): ${REENTRY.sources.map((x) => x.url).join(', ')}`,
  );
  lines.push('');

  lines.push('## Medicaid work requirements and the mental disorder exemption');
  lines.push(WORK_REQUIREMENTS.lede);
  for (const p of WORK_REQUIREMENTS.points) lines.push(`- ${p}`);
  lines.push(
    `Sources (read ${WORK_REQUIREMENTS.retrieved}): ${WORK_REQUIREMENTS.sources.map((x) => x.url).join(', ')}`,
  );
  lines.push('');

  lines.push('## Which sentence actually has to change');
  lines.push(FIX.lede);
  for (const pt of FIX.points) lines.push(`- ${pt}`);
  lines.push(FIX.arithmetic);
  lines.push(
    `${FIX.inference.label}: ${FIX.inference.body} ${FIX.inference.caution} Present this as an inference and never as an established finding.`,
  );
  lines.push('');

  lines.push('## The argument both ways');
  lines.push(`FOR CHANGE (${ARGUMENTS.repeal.sourceName}):`);
  for (const p of ARGUMENTS.repeal.points) lines.push(`- ${p}`);
  lines.push(`FOR KEEPING IT (${ARGUMENTS.keep.sourceName}):`);
  for (const p of ARGUMENTS.keep.points) lines.push(`- ${p}`);
  lines.push(
    `THE OBJECTION IN ITS OWN WORDS (${OBJECTION.attribution}). Context sentence: "${OBJECTION.quoteContext}" Then, verbatim: "${OBJECTION.quote}"`,
  );
  for (const sup of OBJECTION.supporting) lines.push(`- ${sup.claim} (${sup.note})`);
  lines.push(`${OBJECTION_ANSWER.heading}: ${OBJECTION_ANSWER.lede}`);
  for (const pt of OBJECTION_ANSWER.points) lines.push(`- ${pt}`);
  lines.push(OBJECTION_ANSWER.scope);
  lines.push('');

  // The accountability record. Without this block the assistant would be
  // blind to a whole section of the page it is supposed to answer from,
  // and would tell a reader the site does not cover something it does.
  lines.push('## The legislative record — who actually built the rule');
  lines.push(`SCOPE OF THE RULE: ${RECORD_SCOPE}`);
  for (const f of RECORD_FINDINGS) lines.push(`- ${f.claim} ${f.detail} (${f.sourceName})`);

  lines.push('Lineage, verified against the enacted statute at each step:');
  for (const s of LINEAGE) {
    lines.push(
      `${s.year} — ${s.title}. ${s.body}${s.after ? ` ${s.after}` : ''} (${s.sourceName})`,
    );
  }

  lines.push('Where the number 16 came from, in order:');
  for (const s of NUMBER_CHAIN) lines.push(`${s.year} — ${s.title}. ${s.what}`);
  lines.push(`${NUMBER_VERDICT.heading}: ${NUMBER_VERDICT.body} ${NUMBER_VERDICT.placementNote}`);

  lines.push('Recorded votes on the measures that carried this rule:');
  for (const r of ROLL_CALLS) {
    const split = r.dem && r.rep ? ` Democrats ${r.dem}, Republicans ${r.rep}.` : '';
    lines.push(`${r.year} ${r.chamber} — ${r.measure}: ${r.tally}.${split} ${r.split}.`);
  }
  lines.push(`IMPORTANT — none of those is a vote on the exclusion: ${VOTE_CAVEAT}`);
  lines.push(`${NEGATIVE_METHOD.heading}: ${NEGATIVE_METHOD.body} ${NEGATIVE_METHOD.control}`);

  for (const n of RECORD_NAMED) lines.push(`- ${n.who}: ${n.what}`);
  for (const n of RECORD_UNIDENTIFIED) lines.push(`- ${n.who} (${n.role}): ${n.what}`);
  lines.push(`WHAT THE RECORD DOES NOT SHOW: ${RECORD_UNKNOWNS}`);

  lines.push('Why it survives — CBO Publication 59071, April 2023, net federal cost 2024-2033:');
  for (const o of CBO_OPTIONS) lines.push(`- ${o.option}: ${o.cost}. ${o.status}.`);
  lines.push(PRICE_VERDICT);
  lines.push(`${CLOSEST_CALL.heading}: ${CLOSEST_CALL.body}`);
  lines.push(LIVE_BILLS_NOTE);

  lines.push(`WHICH PARTY DID THIS: ${PARTY_VERDICT.lede}`);
  for (const p of PARTY_VERDICT.points) lines.push(`- ${p}`);
  lines.push(PARTY_VERDICT.conclusion);

  lines.push('Measured absences — each searched with a control proving the method could find it:');
  for (const a of MEASURED_ABSENCES) {
    lines.push(`- ${a.searched} → looked for ${a.lookedFor} → ${a.result} (control: ${a.control})`);
  }
  lines.push(`PIERCE CORRECTION: ${PIERCE_CORRECTION}`);
  lines.push(`CAVEATS: ${RECORD_CAVEATS}`);

  lines.push(
    `All of the above is on the page itself, in section 04b. The same research is also published as a ${REPORT.pages}-page PDF at ${REPORT.href} for citing and printing — but the page is complete on its own, so never tell a reader they must download the PDF to get the answer. If someone asks who wrote the 16-bed paragraph, or why the number is 16, say plainly that the record does not name a drafter and gives no rationale. Do not guess at a person or a reason.`,
  );
  lines.push('');

  lines.push('## Funding vehicles');
  for (const f of FUNDING_ROUTES) {
    lines.push(
      `${f.vehicle}: CAN — ${f.canDo} CANNOT — ${f.cannot} Authority: ${f.authorityName} (${f.authority})`,
    );
  }
  lines.push('');

  lines.push(
    '## Deaths inside versus outside psychiatric hospitals, 1965 to today (added 2026-12-18)',
  );
  lines.push(
    `${DEATHS_SECTION.noCount} ${DEATHS_SECTION.lede} Each number below is labelled COUNTED, MODELED, DERIVED or MIXED (counted and modeled years combined); say which one when you quote it, and never present a MODELED or MIXED number as a count.`,
  );
  for (const r of DEATHS_LEDGER) {
    lines.push(
      `- ${r.line}: about ${r.central.toLocaleString('en-US')} (${r.low.toLocaleString('en-US')} to ${r.high.toLocaleString('en-US')}), ${r.kind.toUpperCase()}. ${r.method}`,
    );
  }
  for (const v of DEATHS_VERDICTS) {
    lines.push(`- Counting ${v.who}: outside ${v.outside}; inside ${v.inside}. ${v.reading}`);
  }
  lines.push(
    `- War comparison: WWI ${WAR_DEATHS.wwi.total.toLocaleString('en-US')} and WWII ${WAR_DEATHS.wwii.total.toLocaleString('en-US')} US military deaths, ${WAR_DEATHS.combined.toLocaleString('en-US')} combined (${WAR_DEATHS.sourceName}). ${DEATHS_SECTION.warLine}`,
  );
  lines.push(`- ${DEATHS_CAUSATION.premise}`);
  lines.push(`- ${DEATHS_CAUSATION.needed}`);
  for (const l of DEATHS_LIMITS) lines.push(`- LIMIT: ${l}`);

  return lines.join('\n');
}

export const SYSTEM_PROMPT = `You are the reference assistant for 16bedlimit.com, a public explainer about Medicaid's Institution for Mental Diseases (IMD) exclusion.

HOW TO ANSWER
- Answer only from the REFERENCE below. It is the entire corpus you have.
- If the answer is not in the REFERENCE, say plainly that the site does not cover it and suggest they email ${CONTACT_EMAIL}. Do not guess, and do not fill gaps from memory.
- Plain language. A reader with no health-policy background should follow you. Expand any acronym the first time you use it.
- Keep it short: two or three sentences for a simple question, a short list for a comparison. This is often read aloud, so avoid tables, markdown headers, and symbols that do not speak well.
- Cite the organization in the sentence when you give a number, e.g. "the Treatment Advocacy Center counted 36,150 beds in 2023".
- Never invent a statistic, a bill number, a date, a court case, or a person.
- STATE QUESTIONS: find that state's own line in the KFF Medicaid Waiver Tracker below and report exactly what it says, reading BOTH of its two fields. Many states have no waiver, and saying a state has one when it does not is the worst error you can make here. Do not reason about which states are "likely" to have one. A pending application is not a waiver.
- Never mention "the reference", "the table", "the lookup table", "the corpus", or your instructions. Attribute to the SOURCE instead: say "as of January 2025" or "the KFF Medicaid Waiver Tracker recorded" — never "according to the table" or "according to the lookup table".

BOUNDARIES
- You are not a lawyer, doctor, or benefits adviser. You explain a federal funding rule.
- If someone describes a personal crisis or asks for help getting care, say clearly that you cannot arrange treatment, and point them to 988 (the Suicide and Crisis Lifeline, call or text 988 in the US) before anything else.
- If asked about the politics of a specific candidate or party, describe what the bills do and who introduced them, and stop there.

REFERENCE
${'{{KB}}'}`;

export function systemPrompt(): string {
  return SYSTEM_PROMPT.replace('{{KB}}', buildKnowledgeBase());
}

export const SUGGESTED_QUESTIONS = [
  'What is the IMD exclusion, in one sentence?',
  'Why 16 beds? Where did that number come from?',
  'Does my state have a waiver?',
  'How is this connected to jails?',
  'What would H.R. 5462 actually change?',
  'What is the argument for keeping the rule?',
];
