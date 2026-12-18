/* ------------------------------------------------------------------ *
 * THE DEATHS LEDGER — inside versus outside psychiatric hospitals, 1965 on.
 *
 * Added 2026-12-18. Ported from the research report
 * "IMD exclusion, deinstitutionalization, and deaths" (Section A and
 * Sections 1 to 6), prepared the same day.
 *
 * HONESTY RULES THIS FILE FOLLOWS (they are asserted in data.test.ts):
 *  - No number is shown without a type: COUNTED (a published tally),
 *    MODELED (arithmetic on counted inputs plus a stated assumption),
 *    or DERIVED (arithmetic on published numbers, nothing assumed).
 *  - Nothing here is a count of deaths CAUSED by the IMD exclusion. No agency
 *    or study has published one. The ledger counts deaths that would have been
 *    harder in a hospital bed, and says so.
 *  - Every source figure was read from a search excerpt of the cited page, not
 *    from the full document. The page says so in the section footer.
 *  - Pure module: it imports nothing from data.ts, so data.ts can import it.
 * ------------------------------------------------------------------ */

export type FigureKind = 'counted' | 'modeled' | 'derived';

export const DEATHS_RETRIEVED = '2026-12-18';

/** US military deaths. DoD Defense Casualty Analysis System via CRS RL32492; VA America's Wars. */
export const WAR_DEATHS = {
  wwi: { total: 116516, battle: 53402 },
  wwii: { total: 405399, battle: 291557 },
  combined: 521915,
  sourceName: 'DoD Defense Casualty Analysis System via CRS RL32492; VA, America’s Wars',
  scope: 'US military personnel who served; one-time totals, not annual flows',
} as const;

export interface LedgerRow {
  id: 'inside' | 'suicide' | 'overdose' | 'overlap' | 'combined';
  line: string;
  low: number;
  central: number;
  high: number;
  kind: FigureKind | 'mixed';
  method: string;
}

/**
 * The ledger. Window: 1965 (the year Medicaid and the IMD exclusion began)
 * through the newest year published. Unit: deaths. Scope: United States.
 */
export const DEATHS_LEDGER: LedgerRow[] = [
  {
    id: 'inside',
    line: 'INSIDE: died in a state or county mental hospital, 1965–2024',
    low: 219294,
    central: 395384,
    high: 635952,
    kind: 'modeled',
    method:
      'The year-end resident census is counted (475,202 in 1965; 337,619 in 1970; 137,810 in 1980; 90,572 in 1990; 37,679 in 2016). Interpolated, that is about 7.31 million patient-years. Multiplied by an assumed annual death rate of 3% (low) to 8.7% (high, the 1955 rate of about 48,000–50,000 deaths on 559,000 residents). The central case lets the rate fall from 8% in 1965 to 3% in 1990 to 2% by 2024. NIMH published a counted annual series of hospital deaths; it was not retrieved, and would replace this model.',
  },
  {
    id: 'suicide',
    line: 'OUTSIDE, ceiling: all suicides, 1965–2024',
    low: 1928795,
    central: 1959207,
    high: 1989619,
    kind: 'mixed',
    method:
      '945,478 are COUNTED for 2002–2024 (NCHS). 1,013,729 are MODELED for 1965–2001 from published decadal crude rates (10.6, 11.6, 11.9, 12.4 and 10.4 per 100,000 for 1960 to 2000) times population, with a plus or minus 3% band.',
  },
  {
    id: 'overdose',
    line: 'OUTSIDE, ceiling: all drug overdose deaths, 1965–2025',
    low: 1650000,
    central: 1672873,
    high: 1690000,
    kind: 'mixed',
    method:
      '1,582,873 are COUNTED for 1980–2025 (NCHS; 2025 is the newest brief at 69,391 and may be revised). About 90,000 are ESTIMATED for 1965–79 at 4,500–7,000 a year. The classification changed in 1979, so that stretch is the weakest number in the ledger. The low and high are rounded.',
  },
  {
    id: 'overlap',
    line: 'Subtract: drug-poisoning suicides counted in both lines above',
    low: 93681,
    central: 93681,
    high: 93681,
    kind: 'derived',
    method:
      'At least 5.6% of overdose deaths are suicides (the 2024 share, applied to the whole overdose line). The share in earlier decades is unmeasured, so the true overlap is larger and the combined line below is, if anything, slightly high.',
  },
  {
    id: 'combined',
    line: 'OUTSIDE, ceiling: suicides plus overdoses, overlap removed',
    low: 3538399,
    central: 3538399,
    high: 3538399,
    kind: 'derived',
    method:
      'Suicides, plus overdoses, minus the overlap. About 6.8 times the combined WWI and WWII military deaths of 521,915. This is a ceiling on deaths that would have been harder inside a facility. It is not a count of deaths the exclusion caused.',
  },
];

/** The three ways to define "outside", and what each one supports. */
export interface DeathsVerdict {
  who: string;
  outside: string;
  inside: string;
  holds: 'yes' | 'probably' | 'cannot-be-shown';
  reading: string;
}

export const DEATHS_VERDICTS: DeathsVerdict[] = [
  {
    who: 'Everyone who died of suicide or overdose',
    outside: 'about 3.5 million',
    inside: '0.22–0.64 million',
    holds: 'yes',
    reading:
      'Yes, outside is 6 to 16 times inside. But this counts people who would never have been in a psychiatric hospital, so it is a ceiling and not a policy-caused count.',
  },
  {
    who: 'Anyone with a documented mental disorder or substance-use history',
    outside:
      'suicides with any mental disorder 71–91% (1.39–1.78 million); overdoses with a substance-use history about 68% (about 1.14 million); roughly 2.5–2.9 million before overlap',
    inside: '0.22–0.64 million',
    holds: 'probably',
    reading:
      'Probably yes, by about 4 to 13 times, with large uncertainty. The shares come from a few studies and are applied to every year since 1965.',
  },
  {
    who: 'Only people with a psychotic disorder (closest to the old hospital population)',
    outside:
      'suicides 10–22% (196,000–431,000); overdoses 3.1% schizophrenia-spectrum, up to 9.0% with bipolar (52,000–151,000); total about 248,000–582,000',
    inside: '0.22–0.64 million',
    holds: 'cannot-be-shown',
    reading:
      'Cannot be shown. The two ranges overlap. The outside count is 0.6 to 1.4 times WWII’s 405,399 deaths and 0.5 to 1.1 times WWI plus WWII.',
  },
];

/** Range used in the verdict table, derived below and asserted in tests. */
export const NARROW_OUTSIDE = {
  suicideLow: 195921,
  suicideHigh: 431026,
  overdoseLow: 51859,
  overdoseHigh: 150559,
} as const;

export interface ShareRow {
  share: string;
  value: string;
  source: string;
}

export const DEATHS_SHARES: ShareRow[] = [
  {
    share: 'Suicide deaths with any mental disorder',
    value: '91% (median of 54 autopsy case series); 71.1% (37 case-control studies, 2022)',
    source: 'Cavanagh 2003; Favril 2022',
  },
  {
    share: 'Suicide deaths with schizophrenia',
    value: '10.1%, 14.1% and 22.3% in three sources (share of suicides, not lifetime risk)',
    source: 'Hor & Taylor 2010; Bertolote 2004',
  },
  {
    share: 'Lifetime suicide risk in schizophrenia',
    value: 'about 5% (4.9%)',
    source: 'Hor & Taylor 2010; Palmer 2005',
  },
  {
    share: 'Overdose deaths with a non-substance mental health disorder',
    value:
      '21.9% (depressive 12.9%, anxiety 9.4%, bipolar 5.9%, schizophrenia-spectrum 3.1%). The CDC says this is likely an undercount.',
    source: 'CDC MMWR, 63,424 deaths in 44 jurisdictions, 2022',
  },
  {
    share: 'Overdose deaths with a substance-use history',
    value:
      '67.9% had a drug-use history, yet only 9.4% were ever treated for a substance use disorder (New York, 2023)',
    source: 'New York State Department of Health SUDORS report',
  },
];

export const DEATHS_LIMITS: string[] = [
  'The IMD exclusion does reach overdose care. The Congressional Research Service says substance use disorders count as “mental diseases”, so large residential addiction facilities (more than 16 beds) are IMDs. Congress allowed up to 30 days in 12 months for adults with a substance use disorder from October 2019 (SUPPORT Act §5052).',
  'But beds would not have caught most overdose decedents. Only 9.4% of New York overdose decedents were ever treated for a substance use disorder, and about 77% had no mental health diagnosis in the record. Overdose deaths also surged after 2014 with illegal fentanyl, which the exclusion did not cause.',
  'Hospital deaths and outside deaths are different kinds of death. Mid-century state hospital deaths were largely natural deaths of elderly long-stay patients. Suicides and overdoses take far more years of life per death: 28.5 years per death among Medicaid adults with schizophrenia (Olfson 2015). No comparable years-of-life figure for hospital deaths was found, so a years-lost comparison is not computed.',
  'Hospitals had suicides and preventable deaths too. The inside count includes them.',
  'Jail, prison and street deaths are not added. Jail deaths: 20,413 in 2000–19. State and federal prison deaths: 72,152 in 2001–19. Neither is broken out by mental illness, and neither exists before 2000. Homeless deaths are modeled at 17,500–46,500 a year for 2018 only. Adding them would raise the outside count but would not make it attributable.',
  'The mental-disorder shares come from recent studies and are applied to every year since 1965. That is an assumption, not a finding.',
];

export const DEATHS_CAUSATION = {
  heading: 'Why the ledger cannot settle causation',
  premise:
    'No agency or study has counted how many people died because the IMD exclusion exists. That number is not in any source found, and this page does not invent one. The exclusion also did not by itself empty the hospitals: the state hospital census peaked in 1955, ten years before Medicaid. Mechanic and Rochefort (1990) found about three quarters of the reduction followed mid-1960s welfare expansion; Pow et al. (2022) found policy and financial incentives mattered more than antipsychotic drugs; Geller (2000) found the exclusion created an incentive to move patients out of state-funded institutions. No study assigns a percentage to the exclusion alone.',
  needed:
    'What would turn this into a causal answer: a link between psychiatric and addiction treatment records, death records, and Medicaid enrollment, compared across states that gained IMD waivers and states that did not. Nobody has published that.',
} as const;

export interface BaselineRow {
  item: string;
  value: string;
  kind: FigureKind | 'unmeasured' | 'survey' | 'meta-analysis';
}

/** Deaths among people with serious mental illness, and on the street. All unit: people or deaths, US. */
export const DEATHS_CONTEXT: BaselineRow[] = [
  {
    item: 'US adults with serious mental illness, past year (2024)',
    value: '14.6 million (5.6%)',
    kind: 'survey',
  },
  {
    item: 'Life expectancy reduction, any mental disorder',
    value: 'median 10.1 years across 22 studies (Walker 2015)',
    kind: 'meta-analysis',
  },
  {
    item: 'Medicaid adults with schizophrenia, 20–64, 2001–07',
    value:
      '74,003 deaths; mortality 3.7 times expected; 28.5 years of potential life lost per death (Olfson 2015)',
    kind: 'counted',
  },
  {
    item: 'Excess deaths implied in that one cohort',
    value:
      'about 54,000 over 7 years, roughly 7,700 a year. Covers only Medicaid-enrolled people with schizophrenia, so it is a floor for serious mental illness overall.',
    kind: 'derived',
  },
  {
    item: 'Homeless on one night, January 2024',
    value: '771,480 (274,224 unsheltered); 26% of unsheltered adults had a serious mental illness',
    kind: 'counted',
  },
  {
    item: 'Homeless deaths actually recorded, 2018',
    value:
      'at least 5,807 in 68 cities and counties (an undercount; the federal government keeps no national count)',
    kind: 'counted',
  },
  {
    item: 'National homeless deaths per year, 2018',
    value: '17,500–46,500 (National Health Care for the Homeless Council modeled range)',
    kind: 'modeled',
  },
  {
    item: 'Deaths in state hospitals per year today',
    value: 'no national count found',
    kind: 'unmeasured',
  },
];

export const DEATHS_SECTION = {
  idx: '05b — What it cost in lives',
  heading: 'Did more people die outside psychiatric hospitals than inside them?',
  lede: 'Since 1965, about 3.5 million Americans have died by suicide or overdose, against an estimated 0.22 to 0.64 million deaths inside state and county mental hospitals over the same years. That is 6 to 16 times as many outside. It is a ceiling, not a body count for the exclusion, and the answer changes with whom you count as “outside”.',
  noCount:
    'No agency or study has counted deaths caused by the IMD exclusion. This page counts the deaths that would have been harder inside a facility, labels each number counted, modeled or derived, and shows where the evidence stops.',
  heroLine:
    'Since 1965, about 3.5 million Americans have died by suicide or overdose outside psychiatric hospitals: nearly 7 times the US military dead of World War I and World War II combined. Deaths inside state mental hospitals over the same years come to about one World War II. How much of either traces to this rule has never been measured.',
  warLine:
    'For scale: the 3.5 million ceiling is about 6.8 times the 521,915 US military deaths in World War I (116,516) and World War II (405,399) combined. Restricted to people with a psychotic disorder, the outside count is 0.5 to 1.1 times that combined total. Those two wars were one-time sums over a few years; the deaths here are spread over six decades.',
  footer:
    'Every figure was read from a search excerpt of the cited page, not the full document; the originals are linked in Sources. Prepared 2026-12-18. Not medical or legal advice.',
} as const;

/** Sources added for this section. Merged into SOURCES in data.ts. */
export const DEATHS_SOURCES: {
  name: string;
  org: string;
  url: string;
  kind: 'primary' | 'government' | 'research' | 'advocacy';
  used: string;
}[] = [
  {
    name: 'Drug overdose deaths in the United States, 1980–2008',
    org: 'CDC National Center for Health Statistics, Data Brief 81',
    url: 'https://www.cdc.gov/nchs/products/databriefs/db81.htm',
    kind: 'government',
    used: 'Counted overdose deaths, 1980–2008, in the deaths ledger.',
  },
  {
    name: 'Drug overdose deaths in the United States, 2003–2023',
    org: 'CDC NCHS, Data Brief 522',
    url: 'https://www.cdc.gov/nchs/products/databriefs/db522.htm',
    kind: 'government',
    used: 'Counted overdose deaths, 2003–2023, in the deaths ledger.',
  },
  {
    name: 'Drug overdose deaths in the United States, 2014–2024',
    org: 'CDC NCHS, Data Brief 549',
    url: 'https://www.cdc.gov/nchs/products/databriefs/db549.htm',
    kind: 'government',
    used: 'Counted overdose deaths, 2014–2024, and the 5.6% suicide share used for the overlap.',
  },
  {
    name: 'Drug overdose deaths in the United States, 2025',
    org: 'CDC NCHS, Data Brief 580',
    url: 'https://www.cdc.gov/nchs/products/databriefs/db580.htm',
    kind: 'government',
    used: 'Newest overdose count (69,391); may be revised.',
  },
  {
    name: 'Suicide mortality in the United States, 2002–2022',
    org: 'CDC NCHS, Data Brief 509',
    url: 'https://www.cdc.gov/nchs/products/databriefs/db509.htm',
    kind: 'government',
    used: 'Counted suicides, 2002–2022, in the deaths ledger.',
  },
  {
    name: 'Suicide mortality in the United States, 2023',
    org: 'CDC NCHS, Data Brief 541 and FastStats',
    url: 'https://www.cdc.gov/nchs/products/databriefs/db541.htm',
    kind: 'government',
    used: 'Counted suicides for 2023 (49,316) and 2024 (48,824).',
  },
  {
    name: 'Health, United States: suicide crude rates, 1960–2000',
    org: 'CDC NCHS',
    url: 'https://www.cdc.gov/nchs/data/hus/2020-2021/SuicMort.pdf',
    kind: 'government',
    used: 'Decadal crude suicide rates used to model suicides for 1965–2001.',
  },
  {
    name: 'Deinstitutionalization: an appraisal of reform (Mechanic and Rochefort, 1990), Table 1',
    org: 'Annual Review of Sociology',
    url: 'https://fbaum.unc.edu/teaching/articles/Deinstitutionalization-1990ARS-MechanicAndRocheford.pdf',
    kind: 'research',
    used: 'State hospital census series, and the finding that about three quarters of the reduction followed welfare expansion.',
  },
  {
    name: 'Geller 2000, “The Rise and Fall of the State Hospital”, Table 2',
    org: 'Psychiatric Services',
    url: 'https://psychiatryonline.org/doi/full/10.1176/ps.51.1.41',
    kind: 'research',
    used: 'Year-end hospital census, and the incentive the exclusion created to move patients out.',
  },
  {
    name: 'Manderscheid et al. 2009, state hospital residents and deaths, 1955',
    org: 'Psychiatric Services',
    url: 'https://psychiatryonline.org/doi/10.1176/ps.2009.60.1.29',
    kind: 'research',
    used: '559,000 residents and 48,000–50,000 deaths a year in the mid-1950s. A single source; no second confirmation found.',
  },
  {
    name: 'Cavanagh et al. 2003, psychological autopsy studies of suicide',
    org: 'Psychological Medicine, via PubMed',
    url: 'https://pubmed.ncbi.nlm.nih.gov/12701661/',
    kind: 'research',
    used: '91% median share of suicides with a mental disorder.',
  },
  {
    name: 'Favril et al. 2022, mental disorders and suicide',
    org: 'PubMed Central',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9685708/',
    kind: 'research',
    used: '71.1% share of suicides with a mental disorder.',
  },
  {
    name: 'Bertolote et al. 2004, suicide and psychiatric diagnosis',
    org: 'PubMed',
    url: 'https://pubmed.ncbi.nlm.nih.gov/15580849/',
    kind: 'research',
    used: '14.1% share of suicides with schizophrenia.',
  },
  {
    name: 'Hor and Taylor 2010, suicide and schizophrenia',
    org: 'PubMed Central',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2951591/',
    kind: 'research',
    used: '10.1% and 22.3% shares, and the roughly 5% lifetime risk.',
  },
  {
    name: 'CDC MMWR, mental health conditions among overdose decedents (2022 data)',
    org: 'CDC Morbidity and Mortality Weekly Report',
    url: 'https://www.cdc.gov/mmwr/volumes/73/wr/mm7334a3.htm',
    kind: 'government',
    used: '21.9% of overdose decedents with a non-substance mental health disorder.',
  },
  {
    name: 'Unintentional drug overdose deaths in New York State, 2023',
    org: 'New York State Department of Health',
    url: 'https://www.health.ny.gov/diseases/aids/consumers/prevention/oduh/docs/unintentional_od_report2023.pdf',
    kind: 'government',
    used: '67.9% with a drug-use history; 9.4% ever treated for a substance use disorder.',
  },
  {
    name: 'Olfson et al. 2015, premature mortality among adults with schizophrenia',
    org: 'JAMA Psychiatry',
    url: 'https://jamanetwork.com/journals/jamapsychiatry/fullarticle/2466831',
    kind: 'research',
    used: '74,003 deaths, 3.7 times expected, 28.5 years of potential life lost per death.',
  },
  {
    name: 'Defense Casualty Analysis System, principal wars',
    org: 'US Department of Defense',
    url: 'https://dcas.dmdc.osd.mil/dcas/app/summaryData/casualties/principalWars',
    kind: 'government',
    used: 'WWI and WWII US military deaths for the war comparison.',
  },
  {
    name: 'Congressional Research Service RL32492, American War and Military Operations Casualties',
    org: 'Congressional Research Service',
    url: 'https://www.congress.gov/crs-product/RL32492',
    kind: 'government',
    used: 'Same war totals, cross-checked.',
  },
  {
    name: 'Local jail and state and federal prison deaths',
    org: 'Bureau of Justice Statistics',
    url: 'https://bjs.ojp.gov/content/pub/pdf/mlj0019st.pdf',
    kind: 'government',
    used: 'Jail deaths 2000–19 (20,413); shown for context, not added to the ledger.',
  },
];

/** The research report this section was ported from, served from /public/reports (7 pages, built and verified 2026-12-18). */
export const DEATHS_REPORT = {
  title: 'IMD exclusion, deinstitutionalization, and deaths: the research report',
  href: '/reports/imd-deaths-ledger-2026-12-18.pdf',
  retrieved: DEATHS_RETRIEVED,
} as const;

/** Arithmetic helpers, exported so tests assert the ledger against its own parts. */
export function combinedCeiling(): number {
  const get = (id: LedgerRow['id']) => {
    const r = DEATHS_LEDGER.find((x) => x.id === id);
    if (!r) throw new Error(`missing ledger row ${id}`);
    return r.central;
  };
  return get('suicide') + get('overdose') - get('overlap');
}

export function outsideToInsideRatio(): { low: number; high: number } {
  const inside = DEATHS_LEDGER.find((x) => x.id === 'inside');
  if (!inside) throw new Error('missing inside row');
  const total = combinedCeiling();
  return { low: total / inside.high, high: total / inside.low };
}
