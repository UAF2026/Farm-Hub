import type { HerdEdits } from './herd';
export interface Task {
  id: string;
  name: string;
  date: string;
  priority: 'High' | 'Medium' | 'Low';
  category: string;
  repeat: string;
  notes: string;
  done: boolean;
  doneDate: string | null;
  briefingDate?: string;  // set when auto-created from daily briefing
}

export interface Cattle {
  tag: string;
  type: string;
  breed: string;
  dob: string;
  notes: string;
  source?: string;
}

export interface Field {
  name: string;
  area: number;
  status: string;
  crop: string;
  variety?: string;
  notes: string;
  parcel?: string;   // RPA parcel ID e.g. "5509"
  sheetId?: string;  // RPA sheet e.g. "SU7288"
}

export interface Finance {
  id?: string;            // optional unique id (used for briefing-created entries)
  type: string;
  status: string;
  supplier: string;
  desc: string;
  category: string;
  date: string;
  net: number;
  vat: number;
  gross: number;
  vatRate: string;
  due: string;
  ref: string;
  amount: number;
  briefingDate?: string;  // set when auto-created from daily briefing
  paidDate?: string;      // ISO date the payment actually landed — set via "Mark as paid"
  // Filled in by "Read amounts from the emails" (lib/finance.ts):
  docType?: string;       // what the PDF turned out to be: invoice, credit_note, statement, remittance, order_confirmation, reminder, other
  readFrom?: string;      // PDF file name the amounts were read from
  readTried?: string;     // ISO date it was last tried (so it isn't retried every time)
  // Populated only for customer invoices generated via "Create invoice" in Finance.tsx,
  // so a previously-generated invoice can be reopened, edited, and reprinted later.
  customerAddress?: string;
  customerEmail?: string;
  invoiceNotes?: string;
  lineItems?: { id: string; description: string; qty: string; unitPrice: string; vatRate: string }[];
}

export interface Scheme {
  name: string;
  date: string;
  priority: string;
  notes: string;
}

export interface Activity {
  msg: string;
  time: string;
}

export interface MedicineRecord {
  id: string;
  date: string;
  animal: string;
  product: string;
  batch: string;
  dose: string;
  route: string;
  withdrawalMeat: number;
  withdrawalMilk: number;
  vet: string;
  notes: string;
}

export interface MachineryRecord {
  id: string;
  machine: string;
  serviceType: string;
  date: string;
  hours: string;
  description: string;
  cost: number;
  supplier: string;
  nextServiceDate: string;
  notes: string;
}

export interface Utility {
  id: string;
  name: string;
  provider: string;
  accountRef: string;
  startDate: string;
  renewalDate: string;       // when current contract ends / next renewal kicks in
  annualCost: number;
  notes: string;
  status: string;
  // Extended fields for full contracts register (all optional so older
  // entries remain valid).
  category?: string;          // Electricity | Water | Phone | Broadband | Insurance | …
  monthlyCost?: number;       // calculated from annualCost when not set explicitly
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  noticePeriodDays?: number;  // days notice required to cancel — important for auto-renewing contracts
  paymentMethod?: string;     // 'Direct Debit' | 'BACS' | 'Card' | 'Invoice'
}

export interface SprayRecord {
  id: string;
  date: string;
  field: string;
  crop: string;
  product: string;
  batch: string;
  dose: number;
  doseUnit: string;
  area: number;
  totalProduct: number;
  waterVolume: number;
  operator: string;
  basisCertRef: string;
  windSpeed: string;
  temperature: string;
  harvestInterval: number;
  reEntryInterval: number;
  purpose: string;
  notes: string;
  source?: string;     // 'jd' for JD-imported records
  jdOpId?: string;     // John Deere operation ID (for dedupe on re-import)
}

export interface FertiliserRecord {
  id: string;
  date: string;
  field: string;
  crop: string;
  product: string;
  type: string;
  n: number;
  p: number;
  k: number;
  s: number;
  ratePerHa: number;
  area: number;
  totalApplied: number;
  operator: string;
  method: string;
  soilTest: string;
  notes: string;
  source?: string;     // 'jd' for JD-imported records
  jdOpId?: string;     // John Deere operation ID (for dedupe on re-import)
}

export interface Certificate {
  id: string;
  name: string;
  holder: string;
  certNumber: string;
  issueDate: string;
  expiryDate: string;
  issuedBy: string;
  category: string;
  notes: string;
  documentUrl?: string;
}

export interface ChecklistItem {
  id: string;
  section: string;
  item: string;
  status: 'Yes' | 'No' | 'N/A' | 'Action required';
  notes: string;
  lastChecked: string;
  documentUrl?: string;
}

/* ─── John Deere Operations Center ─────────────────────────────────────── */
export interface JdOperationProduct {
  name: string;
  type: string;          // FERTILIZER | CHEMICAL | SEED
  tankMix?: boolean;
}

export interface JdOperationMeasurements {
  // Filled by /api/jd/sync-measurements. Optional throughout because not every
  // op has every field (a swathing harvest has no yield, an old op might
  // pre-date measurement recording, etc.).
  area?: number;            // ha covered by the operation
  totalApplied?: number;    // total kg or t (sprays/fert: kg, harvest: t)
  totalUnit?: string;       // 'kg' | 't' | 'l' …
  ratePerHa?: number;       // average kg/ha or t/ha
  rateUnit?: string;        // 'kg/ha' | 'l/ha' | 't/ha'
  targetRatePerHa?: number; // what was set vs what was actually applied
  averageSpeedKmh?: number;
  tillageDepthCm?: number;
  yieldTPerHa?: number;     // harvest only (combine)
  fetchedAt?: string;       // ISO timestamp of last measurement fetch
}

export interface JdOperation {
  id: string;
  type: string;          // seeding | harvest | application | tillage
  fieldId: string;
  fieldName: string;
  startDate: string;
  endDate?: string;
  cropSeason?: string;
  cropName?: string;     // e.g. "WHEAT_EURO_WTR"
  varieties?: string[];
  products?: JdOperationProduct[];
  tillageType?: string;
  machineVin?: string;
  machineType?: string;
  measurements?: JdOperationMeasurements;
}

export interface JdSyncStatus {
  syncedAt: string;
  fieldsTouched: number;
  operationsTotal: number;
  since: string;         // ISO date — operations from this date onwards
}

/* ─── Grain Trading ─────────────────────────────────────────────────────── */

export type GrainCropYear = '2024/25' | '2025/26' | '2026/27' | '2027/28';
export type GrainContractStatus = 'open' | 'delivered' | 'invoiced' | 'paid' | 'cancelled';
export type GrainContractType = 'spot' | 'forward' | 'pool' | 'tender';

export interface GrainContract {
  id: string;
  cropYear: GrainCropYear;
  crop: string;               // 'Winter Wheat' | 'Feed Wheat' | 'Milling Wheat'
  variety?: string;
  buyer: string;              // e.g. 'Heygates', 'Openfield', 'Cofco'
  contractType: GrainContractType;
  tonnes: number;
  pricePerTonne: number;      // £/t
  basis?: string;             // e.g. 'ex-farm', 'delivered'
  contractRef?: string;
  contractDate?: string;      // ISO date signed
  deliveryFrom?: string;      // ISO date
  deliveryTo?: string;        // ISO date
  deliveredTonnes?: number;   // filled in as deliveries happen
  status: GrainContractStatus;
  notes?: string;
}

export interface GrainPosition {
  cropYear: GrainCropYear;
  crop: string;
  estimatedTotalTonnes: number;   // expected harvest or in-store
  contracts: GrainContract[];
}

export type GrainSaleStatus = 'open' | 'priced' | 'delivered' | 'invoiced' | 'paid' | 'cancelled';

/** One grain sale contract (Money → Grain sales). */
export interface GrainSale {
  id: string;
  harvest: string;                // harvest year the grain came from, e.g. '2026'
  crop: string;                   // e.g. 'Group 1 Milling Wheat'
  buyer: string;
  seller?: string;                // whose name the contract is in (default M J Hunt & Son)
  contractNo?: string;
  contractDate?: string;
  amendedDate?: string;
  quantityTonnes: number;
  deliveredTonnes?: number;
  basePricePerTonne?: number | null;   // null/0 = base not fixed yet
  premiumPerTonne?: number;
  movementFrom?: string;          // ISO date
  movementTo?: string;            // ISO date
  status: GrainSaleStatus;
  invoiceNo?: string;
  invoiceDate?: string;
  invoiceNetPayable?: number;
  paymentDueDate?: string;
  paymentTerms?: string;
  notes?: string;
}

export interface GrainTradingData {
  sales?: GrainSale[];
  /** Tonnes kept back from sale (cattle feed, seed, shoot wheat) per harvest year. */
  keptBack?: Record<string, number>;
  /** Old shape, still read if present (see lib/grain.ts). */
  positions?: GrainPosition[] | Record<string, unknown>[];
  lastMarketFetch?: string;       // ISO timestamp of last price update
  marketPrices?: GrainMarketPrice[];
}

export interface GrainMarketPrice {
  contract: string;    // e.g. 'Nov-26', 'May-27'
  pricePerTonne: number;
  fetchedAt: string;   // ISO timestamp
  source?: string;
}

/* ─── Field Operations (drilling/spraying/etc jobs logged via Brain Dump) ── */
export interface FieldOperation {
  id: string;
  date: string;          // ISO date the job was done, best guess if not stated
  field: string;         // matched fieldName from the current croppingPlans season, or raw text if unmatched
  operation: string;     // e.g. "Drilled", "Sprayed", "Fertilised", "Harvested", "Rolled"
  crop?: string;
  variety?: string;
  rate?: string;         // e.g. "180 kg/ha", free text since units vary
  notes?: string;
  matchedField: boolean; // true if `field` was matched against the cropping plan, false if left as raw text
  source: string;        // 'brain_dump:<entry id>'
  createdAt: string;     // ISO timestamp logged
}

/* ─── Diary (per-day free-text notes, shown alongside an auto rollup) ──── */
export interface DiaryEntry {
  date: string;   // YYYY-MM-DD, one entry per day
  note: string;
  updatedAt: string; // ISO timestamp of last edit
}

/* ─── JD Field → Hub Field lookup table ────────────────────────────────── */
export interface JdFieldMapEntry {
  jdName: string;       // exact string from JdOperation.fieldName
  hubParcel: string;    // Hub field parcel ID (e.g. "5083", "BIX-Soundess")
  confirmed: boolean;   // false = auto-suggested, true = James confirmed it
}

/* ─── Invoice Settings (used for customer-facing invoice generation) ───────── */
export interface InvoiceSettings {
  businessName: string;      // e.g. 'M J Hunt & Son'
  address: string;           // multi-line, use \n
  vatNumber: string;         // e.g. 'GB 123 4567 89'
  bankName: string;          // e.g. 'Barclays'
  accountName: string;       // e.g. 'M J Hunt & Son'
  sortCode: string;          // e.g. '20-00-00'
  accountNumber: string;     // e.g. '12345678'
  paymentTerms: string;      // e.g. '30 days from invoice date'
  invoicePrefix: string;     // e.g. 'UAF' → UAF-001, UAF-002…
  nextInvoiceNumber: number; // auto-increments on each invoice created
}

/* ─── Farm Bible ─────────────────────────────────────────────────────────── */

/** Overview facts about the farm itself */
export interface FarmOverview {
  history: string;              // narrative history — 4th gen, 1750s farmhouse, etc.
  totalAreaHa: number;          // total area including tenanted land
  ownedAreaHa: number;
  tenantedAreaHa: number;
  enterprises: string;          // comma-separated: Arable, Wagyu, Breeding cattle, etc.
  farmType: string;             // e.g. "Mixed arable and beef"
  sbi: string;                  // 106227532
  vatRegistered: boolean;
  vatNumber: string;
  notes: string;
}

/** Key person associated with the farm */
export interface FarmPerson {
  id: string;
  name: string;
  role: string;                 // e.g. "Farm Manager", "Agronomist", "Accountant"
  company?: string;
  phone?: string;
  email?: string;
  notes: string;                // what they do, when to call them, quirks
}

/** An enterprise (arable, Wagyu, breeding cattle, etc.) with its own economics */
export interface FarmEnterprise {
  id: string;
  name: string;                 // e.g. "Winter wheat", "Wagyu beef", "Breeding cattle"
  type: 'Arable' | 'Livestock' | 'Diversification' | 'Environmental';
  targetMargin: number;         // £/ha or £/head
  targetMarginUnit: 'per_ha' | 'per_head' | 'per_year';
  fixedCostPerHa?: number;      // machinery, labour, overhead allocation
  variableCostPerHa?: number;   // seed, fert, spray, contract
  averageYield?: number;        // t/ha (arable) or kg/head (livestock)
  yieldUnit?: string;           // 't/ha' | 'kg/head' | 'head/year'
  averagePrice?: number;        // £/t or £/head
  notes: string;
}

/** A farm agreement, contract or obligation */
export interface FarmAgreement {
  id: string;
  name: string;                 // e.g. "CS Higher Tier 1255553", "Kepak Wagyu contract"
  type: 'Scheme' | 'Sales contract' | 'Tenancy' | 'Supply' | 'Other';
  counterparty: string;         // RPA, Kepak, Wildfarmed, Lord Alvingham etc.
  reference?: string;           // agreement number / contract ref
  startDate?: string;           // ISO date
  endDate?: string;             // ISO date — RED FLAG if within 12 months
  annualValue?: number;         // £/yr income or cost (negative = cost)
  keyObligations: string;       // what must be done / not done
  keyRisks: string;             // what happens if breached / not renewed
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  notes: string;
}

/** A field-level knowledge note — enriches the Field record with institutional memory */
export interface FieldNote {
  id: string;
  fieldName: string;            // must match Field.name or Field.parcel
  soilType: string;             // e.g. "Chalk over clay", "Brashy chalk"
  drainage: 'Good' | 'Average' | 'Poor' | 'Very poor';
  knownIssues: string;          // compaction, wet corner, pylons, watercourse, etc.
  historicalYield: string;      // e.g. "Wheat 8.5–9.5 t/ha, barley 7 t/ha"
  bestCrops: string;            // what works well here and why
  avoidCrops: string;           // what doesn't work well and why
  accessNotes: string;          // trailer width, steep, muddy gate etc.
  csOptions?: string;           // CS/SFI options on this field if any
  notes: string;
}

/** A recorded farm decision with rationale — the learning log */
export interface FarmDecision {
  id: string;
  date: string;                 // ISO date
  season?: string;              // e.g. "2025/26"
  category: 'Cropping' | 'Livestock' | 'Financial' | 'Capital' | 'Land' | 'Scheme' | 'Other';
  title: string;                // one-line summary
  decision: string;             // what was decided
  rationale: string;            // why — the institutional memory
  outcome?: string;             // filled in later: what actually happened
  tags?: string[];              // e.g. ['wheat', 'Lodge Farm', 'drought']
}

/** The full Farm Bible knowledge store */
export interface FarmBible {
  overview?: FarmOverview;
  people: FarmPerson[];
  enterprises: FarmEnterprise[];
  agreements: FarmAgreement[];
  fieldNotes: FieldNote[];
  decisions: FarmDecision[];
  lastUpdated?: string;         // ISO timestamp
}

/* ─── Master field list ────────────────────────────────────────────────────
 * One entry per field the business farms (or has on its SBI). It ties
 * together the different names each system uses for the same field:
 * RPA parcels, Gatekeeper codes (also used by croppingPlans.fieldParcel)
 * and John Deere Operations Center field names. Yields in the Supabase
 * field_yields table point at MasterField.id.
 * The older `fields` array is still used by several tabs; it is not yet
 * generated from this list. */
export interface MasterField {
  id: string;               // stable slug, e.g. 'borderleys'. Never change once yields point at it.
  name: string;
  areaHa: number;           // RPA area where the field is on our SBI, else the Gatekeeper figure
  areaSource: 'rpa' | 'gatekeeper' | 'manual';
  rpaParcels: string[];     // e.g. 'SU7291 6235'
  gkCodes: string[];        // e.g. 'GK-Borderleys'
  gkNames?: string[];
  gkAreaHa?: number;
  jdNames: string[];        // John Deere field names whose jobs belong to this field
  otherNames?: string[];    // names used in agreements or by other people, e.g. 'Home' on the Bix cropping licence
  land: string;             // land block / agreement, e.g. 'Bix Hall', 'Hollandridge'
  use: 'arable' | 'grass' | 'other' | 'unknown';
  status: 'active' | 'offcut' | 'not-ours';
  confirmed: boolean;       // James has checked this entry
  linksChecked?: boolean;   // false = the RPA/Gatekeeper/JD links were matched by name or area and need a look
  notes?: string;
}

export interface FieldYield {
  id?: string;
  field_id: string;
  field_name: string;
  rpa_parcel?: string | null;
  harvest_year: string;     // '2026' = harvested 2026 (season 25/26)
  crop: string;
  variety?: string | null;
  yield_t_per_ha?: number | null;
  total_tonnes?: number | null;
  area_ha?: number | null;
  moisture_pct?: number | null;
  protein_pct?: number | null;
  source?: string | null;
  notes?: string | null;
}

/* ─── My day (farm secretary) ─────────────────────────────────────────────
 * Keys come from lib/secretary.ts (e.g. 'task:<id>', 'fin:<id>',
 * 'cert:<id>:<expiry>'). Dates are YYYY-MM-DD. */
export interface SecretaryState {
  snoozed: Record<string, string>;     // key → hidden until this date
  dismissed: Record<string, string>;   // key → date it was cleared as handled / not needed
}

/* ─── Farm year (the secretary's diary) ───────────────────────────────────
 * Repeating obligations. Each confirmed one puts a reminder on My day
 * `leadDays` before every date it falls on. Ticking a reminder off clears
 * that one occurrence (data.secretary.dismissed['obl:<id>:<date>']). */
export interface ObligationDate { month: number; day: number }   // month 1–12
export interface Obligation {
  id: string;
  title: string;
  category: 'Money' | 'Schemes' | 'Compliance' | 'Livestock' | 'Crops' | 'Machinery' | 'Land' | 'Admin';
  every: 'year' | 'month';
  dates?: ObligationDate[];   // every: 'year' — one or more dates a year (quarterly = four)
  day?: number;               // every: 'month' — day of the month
  leadDays: number;           // how many days before to start reminding
  notes?: string;             // why it matters / how to do it
  status: 'suggested' | 'confirmed' | 'rejected';
  source?: string;            // where the suggestion came from
  amount?: number;            // £, for payments
  startsOn?: string;          // YYYY-MM-DD: no reminders before this
  endsOn?: string;            // YYYY-MM-DD: no reminders after this (e.g. agreement end)
}

export interface FarmData {
  cattle: Cattle[];
  /** James's corrections, added animals and bulling groups, laid over the Farmplan herd history (lib/herd.ts, table herd_records). */
  herdEdits?: HerdEdits;
  fields: Field[];
  finance: Finance[];
  schemes: Scheme[];
  activity: Activity[];
  tasks: Task[];
  medicine: MedicineRecord[];
  machinery: MachineryRecord[];
  utilities: Utility[];
  sprays: SprayRecord[];
  fertilisers: FertiliserRecord[];
  certificates: Certificate[];
  checklist: ChecklistItem[];
  dailyBriefing?: DailyBriefing;
  jdOperations?: JdOperation[];
  jdSyncStatus?: JdSyncStatus;
  jdFieldMap?: JdFieldMapEntry[];   // JD field name → Hub parcel ID lookup table
  fieldRegister?: MasterField[];    // the master field list (see MasterField)
  secretary?: SecretaryState;       // My day: snoozed / cleared items (lib/secretary.ts)
  obligations?: Obligation[];       // Farm year: things that come round every month/year
  sapTests?: SapTest[];
  soilTests?: SoilTestResult[];
  agronomyVisits?: AgronomyVisit[];
  grainTrading?: GrainTradingData;
  invoiceSettings?: InvoiceSettings;
  farmBible?: FarmBible;
  purchases?: PurchaseOrder[];
  purchasesSyncStatus?: { syncedAt: string; ordersFound: number; };
  croppingPlans?: CroppingPlanSeason[];
  fieldOperations?: FieldOperation[];
  diary?: DiaryEntry[];
  stockProducts?: StockProduct[];
  grainQualityTests?: GrainQualityTest[];
  initiatives?: Initiative[];
  cropMargins?: Record<string, CropMarginSettings>;   // keyed by harvest year, e.g. '2026'
  cropBudget?: Record<string, CropBudgetSettings>;    // keyed by harvest year, e.g. '2027'
  properties?: PrivateProperty[];
  pedigree?: PedigreeRecord[];      // AWA register and breeding values (lib/pedigree.ts)
  herdDeals?: HerdDeal[];           // cattle bought as one deal (e.g. the Wyndford dispersal)   // private investments, kept out of farm Finance
}

/* ─── Crop margins (lib/cropMargins.ts, Money → Crop margins) ──────────────
 * Only James's inputs are stored here. Sprays, fertiliser dressings and
 * yields are read live from agronomyVisits, fertilisers and field_yields. */

export type MarginGroup = 'ahiflower' | 'milling' | 'wildfarmed' | 'barley' | 'grange';

export interface FieldMarginOverride {
  areaHa?: number;
  yieldTha?: number;
  sprayPerHa?: number;      // replaces the priced-up recs
  fertPerHa?: number;       // replaces the JD dressings
  seedPerHa?: number;
  note?: string;
}

export interface CropMarginSettings {
  prices: Partial<Record<MarginGroup, number | null>>;     // £/t sold (or value fed)
  seedPerHa: Partial<Record<MarginGroup, number | null>>;  // £/ha
  anPricePerT: number;          // ammonium nitrate 33.5%
  sulphurPricePerT: number;     // 26N + 35SO3
  fertKgHa?: Partial<Record<MarginGroup, { an: number; sulphur: number }>>;   // season total for a crop, replaces the Deere dressings
  anRateKgHa: number;           // per dressing, used when John Deere has no measured rate
  sulphurRateKgHa: number;
  chemPrices: Record<string, number | null>;   // product name → £ per L or kg (James's own figures win)
  extraUse: Record<string, string>;            // bought-not-on-a-rec product → group | 'same:<rec product>' | 'none'
  overrides: Record<string, FieldMarginOverride>;   // by fieldRegister id
  overheads: { rent?: number; labour?: number; machinery?: number; fuel?: number; other?: number; schemeIncome?: number };
  grange: { farmersChargePerAc: number; contractorsFeePerAc: number; sharePct: number; managementFee?: number };
  updatedAt?: string;
}

/* ─── Pedigree Wagyu (AWA register) ────────────────────────────────────────
 * Registered animals and their AWA breeding values, linked to the herd record
 * once the animal is on the farm (animalId). See lib/pedigree.ts. */
export interface PedigreeRecord {
  reg: string;                  // AWA registration number, or 'pending:<name>' until registered
  name: string;
  sex: 'F' | 'M' | '';
  born?: string;                // YYYY-MM-DD
  sire?: string;                // as written on the register
  dam?: string;
  blood?: string;               // e.g. 'Fullblood', 'F2 crossbred', '75% Wagyu'
  status?: string;              // 'In calf', 'Empty', 'Calf at foot'
  price?: number;               // £ agreed for this animal
  tbExpiry?: string;            // YYYY-MM-DD, or 'expired'
  bfi?: number; bfiPct?: string;   // Breeder Feeder Index ($) and its national percentile
  fti?: number; f1ti?: number;     // Fullblood Terminal Index, F1 Terminal Index ($)
  ms?: number; msPct?: string;     // Marble Score breeding value
  mf?: number;                     // Marble Fineness
  d600?: number;                   // 600-day weight (kg)
  registered?: boolean;            // false = still to register with the AWA
  ftiPct?: string; f1tiPct?: string;
  tag?: string;                    // UK ear tag, when known before arrival
  wbvs?: { trait: string; value: number; acc?: number; pct?: number | null }[];   // every AWA breeding value: accuracy %, percentile (lower = better)
  grandparents?: { sireSire?: string; sireDam?: string; damSire?: string; damDam?: string };
  conditions?: Record<string, string>;   // genetic condition → result, e.g. { B3: 'Free' }
  inbreeding?: { pedigree?: number; genomic?: number; diversity?: number };   // %, %, AWA diversity score
  et?: boolean; colour?: string; horns?: string; owner?: string;
  awaRegister?: string;            // e.g. 'Commercial [COM]'
  published?: string;              // YYYY-MM-DD the breeding values were published
  notes?: string;
  animalId?: number;               // herd animal, once on the farm
  deal?: string;                   // HerdDeal id it came with
}
export interface HerdDeal {
  id: string;
  name: string;
  seller: string;
  total: number;                // £ agreed for the whole deal
  includes: string;             // e.g. '45 females, 13 calves and a bull'
  financeMatch: string;         // supplier name to match bills in Finance
  notes?: string;               // the purchase analysis, kept for reference
}

/* ─── Private property (kept apart from the farm accounts) ─────────────────
 * e.g. Farleigh, 8 Netherton Road, Padstow: a holiday let owned by James and
 * Felicity, managed by Cornwall Estates. See lib/property.ts. */
export interface PropertyEntry {
  id: string;
  date: string;                 // YYYY-MM-DD
  kind: 'income' | 'cost';
  category: string;             // see PROPERTY_CATEGORIES
  supplier: string;             // who paid us / who we paid
  desc: string;
  amount: number;               // £, what was paid or received (0 = not known yet)
  ref?: string;
  status: 'Paid' | 'Outstanding';
  due?: string;
  paidDate?: string;
  docType?: string;             // set when read from the PDF (see lib/finance.ts)
  readFrom?: string;
  readTried?: string;
}
export interface PropertyKeyDate {
  id: string;
  name: string;                 // e.g. 'Gas safety certificate'
  due: string;                  // next due YYYY-MM-DD
  everyMonths?: number;         // repeats: ticking it done moves `due` on by this
  lastDone?: string;
  notes?: string;
}
export interface PrivateProperty {
  id: string;
  name: string;
  address: string;
  owners: string;
  use: string;                  // e.g. 'Holiday let'
  agent?: { name: string; contact?: string; phone?: string; email?: string; address?: string; notes?: string };
  notes?: string;
  entries: PropertyEntry[];
  keyDates: PropertyKeyDate[];
  statementsRead?: string[];   // Gmail message ids of agent statements already read
}

/** Money → Budget: next harvest's crop budget. Anything left blank uses last
 *  harvest's real figures for the same crop (see lib/budget.ts). */
export interface CropBudgetLine {
  yieldTha?: number | null;
  price?: number | null;
  seedPerHa?: number | null;
  fertPerHa?: number | null;
  sprayPerHa?: number | null;
}
export interface CropBudgetSettings {
  lines: Record<string, CropBudgetLine>;   // by budget crop id (see lib/budget.ts)
  schemeIncome?: number | null;
  updatedAt?: string;
}

/* ─── Live Chemical/Fertiliser Inventory ────────────────────────────────────
   Opening stock is set once (manually). From then on it looks after itself:
   + purchases (from Purchases, matched by name/alias)
   − actual usage (from sprays[] / fertilisers[], matched by name/alias)
   = live running balance. No manual updates needed after setup. */

export interface StockProduct {
  id: string;
  name: string;                 // canonical display name
  category: 'Chemical' | 'Fertiliser';
  unit: string;                 // 'L' | 'kg' | 'g' | 't' — the unit openingStock is recorded in
  openingStock: number;
  openingDate: string;          // ISO date the opening count was taken
  aliases: string[];            // other spellings/names seen in purchases or spray/fert records
  notes?: string;
}

/* ─── Cropping Plans ──────────────────────────────────────────────────────── */

export type CropType = 'Winter wheat' | 'Winter barley' | 'Spring barley' | 'Spring wheat' | 'OSR' | 'Legume fallow' | 'Cover crop' | 'Grass' | 'Herbal ley' | 'Ahiflower' | 'Other';
export type ContractType = 'Milling' | 'Feed' | 'Malting' | 'Wildfarmed' | "Nature's Crops" | 'N/A';

export interface FieldCropPlan {
  fieldParcel: string;
  fieldName: string;
  areaHa: number;
  plannedCrop: CropType | '';
  variety?: string;
  contractType?: ContractType;
  targetYieldTha?: number;
  estimatedPricePerT?: number;
  actualYieldTha?: number;  // what it did, once harvested (the yields table is the main record)
  notes?: string;
  previousCrop?: string;    // auto-populated from prior season
}

export interface CroppingPlanSeason {
  season: string;           // e.g. '26/27', '27/28'
  plans: FieldCropPlan[];
  lastUpdated?: string;
}

/* ─── Crop Advisors Purchases ─────────────────────────────────────────────── */

export interface PurchaseProduct {
  name: string;
  quantity: number;
  unit: string;        // Tonnes | Litres | Kg
  bagSize: string;
  pricePerUnit: number;
  priceUnit: string;   // Per Tonne | Per Litre | Per Kg
  totalValue: number;
}

export interface PurchaseOrder {
  id: string;
  ref: string;         // F604892 | C602650 | S604823
  type: 'Fertiliser' | 'Chemical' | 'Seed' | 'Other';
  date: string;
  paymentDue: string;
  supplier: string;
  products: PurchaseProduct[];
  totalValue: number;
  cancelled?: boolean;
  source?: string;     // PDF filename
}

/* ─── Agronomy (Gatekeeper / Luke Cotton recommendations) ──────────────────── */

export interface AgronomyProduct {
  name: string;             // e.g. "Jessico One"
  mappNo?: string;          // e.g. "20475"
  activeIngredients?: string; // e.g. "Fenpicoxamid 5.00%"
  ratePerHa: number;        // e.g. 1.0
  unit: string;             // "L" | "g" | "kg" | "ml"
  totalRequired?: number;
  lerap?: string;           // e.g. "50 *" or "B"
  expiryDate?: string;
}

export interface AgronomyJobField {
  name: string;
  areaHa: number;
  crop: string;
  variety?: string;
  growthStage?: string;
  // Post-application tracking
  appliedDate?: string;     // ISO date when actually sprayed
  appliedByJdOpId?: string; // linked JD operation ID
  status?: 'pending' | 'applied' | 'overdue' | 'skipped';
}

export interface AgronomyJob {
  id: string;               // uid
  jobNumber: number;        // 1, 2, 3…
  reason: string;           // e.g. "T2 fungicide"
  comment?: string;         // Luke's instructions
  totalAreaHa: number;
  fields: AgronomyJobField[];
  products: AgronomyProduct[];
  waterVolume?: number;     // L/ha
  earliestDate?: string;
  latestDate?: string;
  earliestGrowthStage?: string;
  latestGrowthStage?: string;
  sprayQuality?: string;
}

export interface AgronomyVisit {
  id: string;               // e.g. "00012"
  reportNo: string;         // e.g. "00012"
  issueDate: string;        // ISO YYYY-MM-DD
  advisor: string;          // "Luke Cotton"
  basisFacts?: string;      // "R/E4927/ICM, FE/2916"
  notes?: string;           // free text from email body
  jobs: AgronomyJob[];
  source: 'gatekeeper' | 'manual';
}

/* ─── Soil Health (lab tests: Nutriscope, SOYL, independent) ───────────── */
export interface SoilTestResult {
  id: string;
  date: string;
  field: string;
  source: 'Nutriscope' | 'SOYL' | 'Independent' | 'Other';
  lab?: string;
  depth?: string;
  ph?: number;
  phosphorus?: number;
  phosphorusIndex?: string;
  potassium?: number;
  potassiumIndex?: string;
  magnesium?: number;
  magnesiumIndex?: string;
  organicMatter?: number;
  organicCarbon?: number;
  nitrogen?: number;
  sulphur?: number;
  boron?: number;
  manganese?: number;
  zinc?: number;
  copper?: number;
  soilType?: string;
  texture?: string;
  bulkDensity?: number;
  notes?: string;
  recommendation?: string;
  soylZone?: string;
  vrNRate?: number;
  vrPRate?: number;
  vrKRate?: number;
}

/* ─── Grain Quality Samples (lab reports: Heygates, buyer intake, etc.) ── */
export interface GrainQualityTest {
  id: string;
  sampleRef?: string;
  dateTested: string;
  dateReported?: string;
  variety?: string;
  lab?: string;
  location?: string;       // bin/bay/field description as given by the lab
  comments?: string;
  hagberg?: number;
  moisture?: number;       // MC %
  protein?: number;        // Pro %
  screenings?: number;     // Scr %
  specificWeight?: number;
  texture?: number;        // TXT
  gluten?: string;
  ergot?: number;
  don?: number;            // Deoxynivalenol
  zon?: number;            // Zearalenone
  foreignObjects?: string;
  discolouredGrains?: string;
  source?: string;         // e.g. 'Heygates On-Farm Sample Report'
  notes?: string;
}

/* ─── Plant Health / Sap Tests (NutriScope) ────────────────────────────── */
export interface SapTestReadings {
  brixNew?: number;       // %
  brixOld?: number;       // %
  ph?: number;
  ec?: number;            // mS/cm
  nitrate?: number;       // ppm (NO3-N)
  ammonium?: number;      // ppm
  potassium?: number;     // ppm
  calcium?: number;       // ppm
  magnesium?: number;     // ppm
  sodium?: number;        // ppm
  chloride?: number;      // ppm
  // Extended Nutriscope / Senseen sap test minerals
  nitrogen?: number;      // ppm — Azote Total (total N)
  phosphorus?: number;    // ppm — Phosphore
  sulphur?: number;       // ppm — Soufre
  copper?: number;        // ppm — Cuivre
  molybdenum?: number;    // ppm — Molybdène
  iron?: number;          // ppm — Fer
  silica?: number;        // ppm — Silice
  zinc?: number;          // ppm — Zinc
  boron?: number;         // ppm — Bore
  manganese?: number;     // ppm — Manganèse
}

export interface SapTest {
  id: string;
  date: string;
  field: string;
  crop: string;
  variety?: string;
  growthStage?: string;
  leaf: 'new' | 'old' | 'both';
  readings: SapTestReadings;
  weather?: string;
  notes?: string;
  recommendation?: string;
  source?: string;
  contractContext?: string;   // e.g. 'Wildfarmed'
}

/* ─── Strategy / Initiatives (the "brains of the business" tracker) ─────────
   For in-flight strategic work that isn't yet a signed Agreement (Farm Bible)
   and isn't a single-day Task — the multi-step things with a next action and
   real money or security at stake: scheme transitions, tenancy proposals,
   enterprise direction, succession. Agreements (signed, dated) and Decisions
   (recorded with hindsight) already live in farmBible; Initiatives is the
   "what's still moving, what do I do next" layer above both. */
export interface Initiative {
  id: string;
  title: string;
  area: 'Scheme income' | 'Land & tenancy' | 'Enterprise' | 'Succession' | 'Other';
  status: 'Active' | 'Waiting' | 'Blocked' | 'Done';
  targetDate?: string;            // ISO date — next milestone or deadline, if known
  annualValueAtStake?: number;    // £/yr this protects or could create, if known
  nextAction: string;             // the single next concrete step
  owner?: string;                 // James / Savills / Natural England / Harry etc.
  notes: string;                  // running context and rationale
  updatedAt: string;              // ISO timestamp of last edit
}

export const emptyDb: FarmData = {
  cattle: [],
  fields: [],
  finance: [],
  schemes: [],
  activity: [],
  tasks: [],
  medicine: [],
  machinery: [],
  utilities: [],
  sprays: [],
  fertilisers: [],
  certificates: [],
  checklist: [],
};

export interface CloudConfig {
  url: string;
  key: string;
}

/* ─── Daily Briefing (written by farm-secretary scheduled task) ─────────── */
export interface BriefingAction {
  from: string;
  subject: string;
  detail: string;
  deadline?: string;
}

export interface BriefingInvoice {
  supplier: string;
  ref: string;
  amount: string;       // human-readable e.g. "£1,234.56" or "See PDF"
  due: string;
  notes: string;
  // Enriched fields written by the v2 farm-secretary-daily skill. Each is
  // optional so older briefings remain readable.
  net?: number;          // numeric £, exclusive of VAT
  vat?: number;          // numeric £, the VAT amount
  gross?: number;        // numeric £, total payable
  vatRate?: string;      // e.g. "20%", "0%", "Mixed"
  category?: string;     // e.g. "Agronomy", "Fuel", "Vet", "Insurance"
  invoiceDate?: string;  // ISO YYYY-MM-DD, the date on the invoice
  paymentMethod?: string;// "BACS", "Direct Debit", "Card", etc.
}

export interface BriefingInfo {
  from: string;
  subject: string;
  detail: string;
}

export interface BriefingGrainPrice {
  contract: string;       // e.g. 'Nov-26', 'May-26 (old crop)', 'Jul-26 (harvest)'
  pricePerTonne: number;  // £/t
  source?: string;        // e.g. 'Openfield', 'ADM', 'ICE'
}

export interface DailyBriefing {
  date: string;           // YYYY-MM-DD
  generatedAt: string;    // ISO timestamp
  emailsReviewed: number;
  actionItems: BriefingAction[];
  invoices: BriefingInvoice[];
  information: BriefingInfo[];
  calendarEvents: string[];
  grainPrices?: BriefingGrainPrice[];  // extracted from Openfield/ADM price reports
  processed?: boolean;    // true once action items & invoices have been added to tasks/finance
}
