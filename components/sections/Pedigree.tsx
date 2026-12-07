'use client';

import { useState } from 'react';
import type { FarmData, PedigreeRecord } from '@/lib/types';
import { fmtDate } from '@/lib/utils';
import type { Herd } from '@/lib/herd';
import { tier, dualElite, dealSummary } from '@/lib/pedigree';

// Livestock → Cattle → Pedigree: registered Wagyu with their AWA breeding
// values, the deal they came with, and registrations still to do.
// Data: data.pedigree / data.herdDeals (lib/pedigree.ts).

interface Props { db: FarmData; persist: (db: FarmData) => void; herd: Herd; onOpen: (id: number) => void; }

const money = (v: number) => '£' + Math.round(v).toLocaleString('en-GB');
const num = (v: number | undefined, dp = 0) => (v == null ? '—' : v.toFixed(dp));
/** AWA indexes are in Australian dollars. */
const money$ = (v: number) => '$' + Math.round(v).toLocaleString('en-GB');
const ageMonths =(born?: string) => (born ? Math.floor((Date.now() - new Date(born + 'T12:00:00').getTime()) / (30.44 * 86400000)) : null);

/** The fuller AWA detail some records carry (breeding values with accuracy, conditions, inbreeding). */
export function PedigreeDetails({ r }: { r: PedigreeRecord }) {
  const facts: [string, string][] = [];
  if (r.tag) facts.push(['UK tag', r.tag]);
  const desc = [r.et ? 'ET' : '', r.colour, r.horns].filter(Boolean).join(', ');
  if (desc) facts.push(['Animal', desc]);
  if (r.owner) facts.push(['Breeder / owner', r.owner]);
  if (r.awaRegister) facts.push(['AWA register', r.awaRegister]);
  const g = r.grandparents;
  if (g?.sireSire || g?.sireDam) facts.push(['Sire’s parents', `${g.sireSire || '—'} × ${g.sireDam || '—'}`]);
  if (g?.damSire || g?.damDam) facts.push(['Dam’s parents', `${g.damSire || '—'} × ${g.damDam || '—'}`]);
  const index = (label: string, v?: number, p?: string) => (v == null ? '' : `${label} ${money$(v)}${p ? ` (${p})` : ''}`);
  const idx = [index('BFI', r.bfi, r.bfiPct), index('FTI', r.fti, r.ftiPct), index('F1TI', r.f1ti, r.f1tiPct)].filter(Boolean).join(' · ');
  if (idx) facts.push(['Indexes', idx + (r.published ? `, published ${fmtDate(r.published)}` : '')]);
  if (r.inbreeding) {
    const i = r.inbreeding;
    facts.push(['Inbreeding', [i.pedigree != null ? `pedigree ${i.pedigree}%` : '', i.genomic != null ? `genomic ${i.genomic}%` : '', i.diversity != null ? `diversity score ${i.diversity}` : ''].filter(Boolean).join(' · ')]);
  }
  if (r.conditions) facts.push(['Genetic conditions', Object.entries(r.conditions).map(([k, v]) => `${k}: ${v}`).join(' · ')]);
  if (!facts.length && !r.wbvs?.length) return null;
  return (
    <div style={{ marginTop: 6 }}>
      {facts.map(([k, v]) => (
        <div key={k} style={{ fontSize: 13, padding: '3px 0', display: 'flex', gap: 8 }}><span style={{ width: 110, color: 'var(--text-muted)', flexShrink: 0 }}>{k}</span><span style={{ flex: 1, minWidth: 0 }}>{v}</span></div>
      ))}
      {r.wbvs && r.wbvs.length > 0 && (
        <div style={{ overflowX: 'auto', marginTop: 6 }}>
          <table className="hist-table">
            <thead><tr><th>Trait</th><th>Value</th><th>Accuracy</th><th>Percentile</th></tr></thead>
            <tbody>{r.wbvs.map(w => (
              <tr key={w.trait}><td>{w.trait}</td><td>{w.value}</td><td>{w.acc != null ? `${w.acc}%` : '—'}</td><td>{w.pct != null ? `${w.pct}%` : 'not shown'}</td></tr>
            ))}</tbody>
          </table>
          <div className="row-sub">Percentile: lower is better (1% = top 1% of the breed).</div>
        </div>
      )}
    </div>
  );
}

export default function Pedigree({ db, persist, herd, onOpen }: Props) {
  const [show, setShow] = useState<'farm' | 'come' | 'all'>('farm');
  const [sort, setSort] = useState<'bfi' | 'ms'>('bfi');
  const [openNotes, setOpenNotes] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const recs = db.pedigree || [];

  const save = (reg: string, patch: Partial<PedigreeRecord>) =>
    persist({ ...db, pedigree: recs.map(r => (r.reg === reg ? { ...r, ...patch } : r)) });
  const markRegistered = (r: PedigreeRecord) => {
    const no = prompt(`AWA registration number for ${r.name}? (leave blank if you don't have it yet)`, r.reg.startsWith('pending:') ? '' : r.reg);
    if (no === null) return;
    save(r.reg, { registered: true, ...(no.trim() ? { reg: no.trim().toUpperCase() } : {}) });
  };

  if (!recs.length) return <div className="card"><div className="empty">No pedigree records yet.</div></div>;

  const list = recs
    .filter(r => (show === 'farm' ? r.animalId != null : show === 'come' ? r.animalId == null : true))
    .sort((a, b) => (sort === 'bfi' ? (b.bfi ?? -999) - (a.bfi ?? -999) : (b.ms ?? -999) - (a.ms ?? -999)) || a.name.localeCompare(b.name));
  const unreg = recs.filter(r => r.animalId != null && r.registered === false);

  return (
    <>
      {(db.herdDeals || []).map(d => {
        const s = dealSummary(db, d);
        const calves = s.records.filter(r => r.status === 'Calf at foot');
        const cows = s.records.filter(r => r.status !== 'Calf at foot' && r.sex === 'F');
        const bulls = s.records.filter(r => r.status !== 'Calf at foot' && r.sex === 'M');
        return (
          <div key={d.id} className="card">
            <div className="card-title">{d.name}</div>
            <div className="metric-grid" style={{ marginBottom: 8 }}>
              <div className="metric-card"><div className="metric-label">Deal</div><div className="metric-value">{money(d.total)}</div><div className="metric-sub">{d.includes}</div></div>
              <div className="metric-card"><div className="metric-label">Arrived</div><div className="metric-value">{cows.filter(r => r.animalId != null).length} of {cows.length}</div><div className="metric-sub">cows · {calves.filter(r => r.animalId != null).length} of {calves.length} calves{bulls.length ? ` · bull ${bulls.every(r => r.animalId != null) ? 'here' : 'to come'}` : ''}</div></div>
              <div className="metric-card"><div className="metric-label">Invoiced</div><div className="metric-value">{money(s.invoiced)}</div><div className="metric-sub">{money(Math.max(0, d.total - s.invoiced))} still to be invoiced</div></div>
              <div className="metric-card"><div className="metric-label">Paid</div><div className="metric-value">{money(s.paid)}</div><div className="metric-sub">{s.invoiced - s.paid > 0 ? `${money(s.invoiced - s.paid)} owing` : 'nothing owing'}</div></div>
            </div>
            {s.bills.length > 0 && <div className="row-sub">Bills from {d.seller}: {s.bills.map(b => `${b.ref} ${money(b.gross)} (${b.status.toLowerCase()})`).join(' · ')}</div>}
            {d.notes && (
              <>
                <button className="btn-cancel" style={{ marginTop: 8, fontSize: 12 }} onClick={() => setOpenNotes(!openNotes)}>{openNotes ? 'Hide' : 'Show'} the purchase analysis</button>
                {openNotes && <div style={{ fontSize: 13, whiteSpace: 'pre-wrap', lineHeight: 1.55, marginTop: 8 }}>{d.notes}</div>}
              </>
            )}
          </div>
        );
      })}

      {unreg.length > 0 && (
        <div className="card" style={{ borderLeft: '3px solid var(--amber)' }}>
          <div className="card-title">Still to register with the AWA ({unreg.length})</div>
          <div className="row-sub" style={{ marginBottom: 6 }}>Registration adds value and is needed for pedigree sales. Tick each one off when it’s done.</div>
          {unreg.map(r => (
            <div key={r.reg} className="row-item">
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row-name" style={{ cursor: 'pointer' }} onClick={() => onOpen(r.animalId!)}>{r.name}</div>
                <div className="row-sub">{r.sex === 'F' ? 'Heifer' : r.sex === 'M' ? 'Bull' : 'Calf'} · {r.blood} · by {r.sire || '—'} out of {r.dam || '—'}{r.born ? ` · born ${fmtDate(r.born)}` : ''}</div>
              </div>
              <button className="done-btn" onClick={() => markRegistered(r)}>Registered</button>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
          <div className="card-title" style={{ margin: 0 }}>Pedigree register</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {([['farm', 'On the farm'], ['come', 'Still to come'], ['all', 'All']] as const).map(([v, l]) => (
              <button key={v} className={`chip${show === v ? ' active' : ''}`} onClick={() => setShow(v)}>{l}</button>
            ))}
            {([['bfi', 'By BFI'], ['ms', 'By marbling']] as const).map(([v, l]) => (
              <button key={v} className={`chip${sort === v ? ' active' : ''}`} onClick={() => setSort(v)}>{l}</button>
            ))}
          </div>
        </div>
        <div className="row-sub" style={{ marginBottom: 6 }}>
          BFI = Breeder Feeder Index (overall $ value of the genetics). MS = Marble Score breeding value. The percentile is where she ranks nationally on the AWA database.
        </div>
        {list.length === 0 && <div className="empty">Nothing here.</div>}
        {list.map(r => {
          const t = tier(r);
          const a = r.animalId != null ? herd.byId.get(r.animalId) : undefined;
          const m = ageMonths(r.born || a?.dob);
          return (
            <div key={r.reg} className="row-item" style={{ alignItems: 'flex-start', cursor: 'pointer', flexWrap: 'wrap' }} onClick={() => (a ? onOpen(a.id) : setExpanded(expanded === r.reg ? null : r.reg))}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row-name">
                  {r.name}{a?.tag ? <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}> · {a.tag}</span> : ''}
                </div>
                <div className="row-sub">
                  {r.reg.startsWith('pending:') ? 'Not registered' : r.reg} · {r.blood || '—'} · {r.status || '—'}{m != null ? ` · ${m} months` : ''} · by {r.sire || '—'}
                </div>
                {(r.bfi != null || r.ms != null) && (
                  <div className="row-sub" style={{ color: 'var(--text)' }}>
                    BFI <b>${num(r.bfi)}</b>{r.bfiPct ? ` (${r.bfiPct})` : ''} · MS <b>{num(r.ms, 1)}</b>{r.msPct ? ` (${r.msPct})` : ''} · FTI ${num(r.fti)} · D600 {num(r.d600)} kg
                  </div>
                )}
                {r.notes && <div className="row-sub">{r.notes}</div>}
                {r.tbExpiry && <div className="row-sub">Seller’s TB test {r.tbExpiry === 'expired' ? 'had expired' : `ran to ${fmtDate(r.tbExpiry)}`}</div>}
                {!a && expanded !== r.reg && (r.wbvs?.length || r.conditions) ? <div className="row-sub" style={{ color: 'var(--green)' }}>Tap for full breeding values</div> : null}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end', flexShrink: 0, marginLeft: 8 }}>
                {t && <span className={`badge ${t.cls}`}>{t.label}</span>}
                {dualElite(r) && <span className="badge bg-green">BFI + marbling</span>}
                {r.registered === false && <span className="badge bg-amber">To register</span>}
                {!a && <span className="badge bg-gray">To come</span>}
              </div>
              {!a && expanded === r.reg && <div style={{ flexBasis: '100%' }}><PedigreeDetails r={r} /></div>}
            </div>
          );
        })}
      </div>
    </>
  );
}
