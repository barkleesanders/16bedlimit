import {
  BILL_STAGE_LABELS,
  BILLS,
  type Bill,
  billAdvanced,
  billStage,
  computeRepealScore,
  formatEventDate,
  formatIsoDate,
  PAGE_UPDATED,
  SPECTRUM_NOTE,
  TIMELINE_EVENTS,
} from './data';

/**
 * "The distance to repeal" scorecard and "The law, moving" timeline.
 * Every figure comes from computeRepealScore(BILLS) and TIMELINE_EVENTS in
 * data.ts; nothing here is typed in by hand. Layout choices are documented
 * where they depart from the first mockup: its goal label, cluster label and
 * header-adjacent timeline labels overlapped when rendered, so they are
 * placed on free sides here.
 */

/** Markers below 100 sit on the track one by one, alternating above/below by position. */
function singles(bills: readonly Bill[]): Bill[] {
  return bills.filter((b) => b.spectrum < 100).sort((a, b) => a.spectrum - b.spectrum);
}

function stageText(b: Bill): string {
  return BILL_STAGE_LABELS[billStage(b.status) ?? 0];
}

export function DistancePanels() {
  const result = computeRepealScore(BILLS);
  const pct = result.max === 0 ? 0 : Math.round((result.score / result.max) * 100);
  const lone = singles(BILLS);
  const cluster = BILLS.filter((b) => b.spectrum >= 100);
  const clusterLabel = [...new Set(cluster.map((b) => b.spectrumLabel))].join(' / ');
  const ordered = [...BILLS].sort((a, b) => a.spectrum - b.spectrum);
  const events = TIMELINE_EVENTS;
  const spacing = events.length > 1 ? 90 / (events.length - 1) : 0;

  return (
    <>
      <section class="dr" id="distance" aria-label="The distance to repeal">
        <div class="dr__hd">
          <b>The distance to repeal</b>
          <span>readout · updated {formatIsoDate(PAGE_UPDATED)}</span>
        </div>
        <div class="dr__bd">
          <div class="dr__big">
            <p class="dr__pct">{pct}%</p>
            <div class="dr__cap">
              <b>Of the way to repeal</b>
              <span>
                An estimate, by the rubric below — not a prediction.
                {result.distanceLeft ? ` The distance left is ${result.distanceLeft}.` : ''}
              </span>
            </div>
          </div>
          <div class="dr__bar" role="presentation">
            <i style={`width:${pct}%`} />
          </div>
          <div class="dr__barscale">
            <span>0% — the exclusion stands untouched</span>
            <span>100% — no bed limit; care covered</span>
          </div>

          <ul class="dr__rubric">
            {result.conditions.map((c) => (
              <li class={`dr__r ${c.earned ? 'is-done' : 'is-miss'}`}>
                <span class="dr__st" aria-hidden="true">
                  {c.earned ? '✓' : '✗'}
                </span>
                <div>
                  <span class="dr__sr">{c.earned ? 'Earned: ' : 'Not earned: '}</span>
                  {c.label}
                  {c.detail ? <small>{c.detail}</small> : null}
                </div>
                <span class="dr__pts">
                  {c.got} / {c.points}
                </span>
              </li>
            ))}
            <li class="dr__r dr__r--total">
              <span class="dr__st" aria-hidden="true">
                =
              </span>
              <div>
                <b>Total distance traveled</b>
              </div>
              <span class="dr__pts">
                <b>
                  {result.score} / {result.max}
                </b>
              </span>
            </li>
          </ul>

          <div class="dr__ends">
            <div class="dr__end dr__end--today">
              <b>Today’s law</b>
              <span>No payment for care in a facility over 16 beds</span>
            </div>
            <div class="dr__end dr__end--goal">
              <b>The goal</b>
              <span>No bed limit — psychiatric care covered like any other care</span>
            </div>
          </div>

          <div class="dr__track" aria-hidden="true">
            {lone.map((b, i) => (
              <div
                class={`dr__m ${i % 2 === 0 ? 'is-up' : 'is-dn'}${billAdvanced(b) ? ' is-filled' : ''}`}
                style={`left:${b.spectrum}%`}
              >
                <span class="dr__ap">{b.spectrumLabel}</span>
                <span class="dr__lb">{b.number}</span>
              </div>
            ))}
            {cluster.length > 0 ? (
              <>
                <div class="dr__cluster">
                  {cluster.map((b) => (
                    <div class={`dr__m is-repeal${billAdvanced(b) ? ' is-filled' : ''}`} />
                  ))}
                </div>
                <div class="dr__clusterlab">
                  <span class="dr__ap">{clusterLabel}</span>
                  <b>
                    {cluster.map((b) => (
                      <span>{b.number}</span>
                    ))}
                  </b>
                </div>
              </>
            ) : null}
          </div>

          <ul class="dr__speclist">
            {ordered.map((b) => (
              <li>
                <b>{b.number}</b> — {b.spectrumLabel}
                <span>
                  {stageText(b)} · {b.spectrum} / 100
                </span>
              </li>
            ))}
          </ul>

          <div class="dr__legend">
            <span>
              <i class="dr__dot" />
              hollow = introduced, in committee
            </span>
            <span>
              <i class="dr__dot is-filled" />
              filled = advanced (a hearing, a markup, a vote)
            </span>
            <span>
              <i class="dr__dot is-repeal" />
              green = would end the exclusion
            </span>
          </div>
          <p class="dr__note">{SPECTRUM_NOTE}</p>
        </div>
      </section>

      <section class="dr" id="law-moving" aria-label="The law, moving">
        <div class="dr__hd">
          <b>The law, moving</b>
          <span>dated events only · each tick sourced · the nightly check appends</span>
        </div>
        <div class="dr__bd dr__tlwrap">
          <ol class="dr__tl">
            {events.map((e, i) => (
              <li
                class={`dr__tick is-${e.kind} ${i % 2 === 0 ? 'is-up' : 'is-dn'}`}
                style={`left:${(events.length > 1 ? 5 + i * spacing : 50).toFixed(1)}%`}
              >
                <span class="dr__tl-lb">
                  <time class="dr__d" datetime={e.date}>
                    {formatEventDate(e)}
                  </time>
                  <span class="dr__t">{e.label}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
