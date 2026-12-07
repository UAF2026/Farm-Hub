import type { FarmData, PedigreeRecord, HerdDeal } from './types';

// Pedigree Wagyu: the AWA register (breeding values, registration, TB dates)
// for registered animals, kept in data.pedigree and linked to the herd by
// animalId once an animal is on the farm. Shown in Livestock → Cattle → Pedigree.

/** BFI tiers used on the Wyndford analysis. */
export function tier(r: PedigreeRecord): { label: string; cls: string } | null {
  if (r.bfi == null) return null;
  if (r.bfi >= 450) return { label: 'Elite', cls: 'bg-green' };
  if (r.bfi >= 350) return { label: 'Strong', cls: 'bg-blue' };
  if (r.bfi >= 250) return { label: 'Average', cls: 'bg-gray' };
  return { label: 'Below average', cls: 'bg-amber' };
}

/** Top for both breeding value and marbling. */
export const dualElite = (r: PedigreeRecord) => (r.bfi ?? 0) >= 400 && (r.ms ?? 0) >= 2;

export const pedigreeFor = (db: FarmData, animalId: number) => (db.pedigree || []).find(r => r.animalId === animalId);

export interface DealSummary {
  deal: HerdDeal;
  records: PedigreeRecord[];
  arrived: PedigreeRecord[];
  toCome: PedigreeRecord[];
  invoiced: number;
  paid: number;
  bills: { ref: string; gross: number; status: string; date: string }[];
}

export function dealSummary(db: FarmData, deal: HerdDeal): DealSummary {
  const records = (db.pedigree || []).filter(r => r.deal === deal.id);
  const re = new RegExp(deal.financeMatch, 'i');
  const bills = (db.finance || []).filter(f => !f.type.includes('Invoice') && re.test(f.supplier || ''))
    .map(f => ({ ref: f.ref, gross: f.gross || f.amount || 0, status: f.status, date: f.date }));
  return {
    deal, records,
    arrived: records.filter(r => r.animalId != null),
    toCome: records.filter(r => r.animalId == null),
    invoiced: bills.reduce((a, b) => a + b.gross, 0),
    paid: bills.filter(b => b.status === 'Paid').reduce((a, b) => a + b.gross, 0),
    bills,
  };
}

/** Jobs for My day: AWA registrations still to do, for animals on the farm. */
export function pedigreeJobs(db: FarmData, today: string): { key: string; title: string; detail: string; due: string }[] {
  const onFarm = (db.pedigree || []).filter(r => r.animalId != null);
  const out: { key: string; title: string; detail: string; due: string }[] = [];
  const unreg = onFarm.filter(r => r.registered === false);
  if (unreg.length) {
    out.push({
      key: `ped:register:${unreg.map(r => r.animalId).sort().join(',')}`,
      title: `Register ${unreg.length === 1 ? "1 animal" : `${unreg.length} animals`} with the AWA`,
      detail: unreg.map(r => r.name).join(', '),
      due: today,
    });
  }
  // TB dates on the register are the seller's pre-sale tests: once here the farm's own
  // herd tests apply, so they're shown on the Pedigree view, not put on My day.
  return out;
}
