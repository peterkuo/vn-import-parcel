'use strict';

// Single-source-of-truth adapter delegating all Vietnam 2026 cross-border express/postal
// & general-import duty (06/VBHN-BTC Art. 29(2)-(3)), SCT (Law 66/2025/QH15), VAT
// (Decision 01/2025/QĐ-TTg, Law 48/2024/QH15, Decree 174/2025/NĐ-CP 8% VAT), and
// customs declaration fee (Circular 86/2025/TT-BTC) calculations to calculator-kit v1.1.0.
const VnImportParcelCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const VN_2026 = DESCRIPTOR.params.vn2026;

const LAW_META = Object.freeze({
  region: 'VN',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function getVietnamTodayIso(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('getVietnamTodayIso requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function isLawReviewDue(now = new Date()) {
  const iso = getVietnamTodayIso(now);
  return Number(iso.replaceAll('-', '')) >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const EXPRESS_VALUE_THRESHOLD_VND = Number(VN_2026.expressValueThresholdVnd); // 1,000,000
const EXPRESS_DUTY_THRESHOLD_VND = Number(VN_2026.expressDutyThresholdVnd);   // 100,000
const GENERAL_VALUE_THRESHOLD_VND = Number(VN_2026.generalValueThresholdVnd); // 500,000
const GENERAL_DUTY_THRESHOLD_VND = Number(VN_2026.generalDutyThresholdVnd);   // 50,000
const EXPRESS_CUSTOMS_FEE_VND = Number(VN_2026.expressCustomsFeeVnd);         // 10,000
const GENERAL_CUSTOMS_FEE_VND = Number(VN_2026.generalCustomsFeeVnd);         // 20,000

const MAX_FOB_VND = 100000000000;
const MAX_FREIGHT_VND = 50000000000;
const MAX_INSURANCE_VND = 50000000000;
const MAX_RATE_BPS = 15000; // 150.00%

const VALID_SHIPMENT_TYPES = Object.freeze(['express_postal', 'general_import']);
const VALID_VAT_CATEGORIES = Object.freeze(['reduced_8', 'standard_10', 'essential_5', 'non_taxable_art5']);

const DEFAULT_STATE = Object.freeze({
  shipmentType: 'express_postal',
  fobVnd: 650000,
  freightVnd: 150000,
  insuranceVnd: 0,
  importDutyRateBps: 1500,
  sctRateBps: 0,
  vatCategory: 'reduced_8'
});

const SCENARIO_PRESETS = Object.freeze({
  lowValueExpress: Object.freeze({ ...DEFAULT_STATE }),
  laptopIt8Pct: Object.freeze({
    shipmentType: 'express_postal',
    fobVnd: 24000000,
    freightVnd: 800000,
    insuranceVnd: 200000,
    importDutyRateBps: 0,
    sctRateBps: 0,
    vatCategory: 'reduced_8'
  }),
  apparelCascade: Object.freeze({
    shipmentType: 'express_postal',
    fobVnd: 4500000,
    freightVnd: 500000,
    insuranceVnd: 0,
    importDutyRateBps: 2000,
    sctRateBps: 0,
    vatCategory: 'reduced_8'
  }),
  spiritsFullCascade: Object.freeze({
    shipmentType: 'express_postal',
    fobVnd: 3600000,
    freightVnd: 400000,
    insuranceVnd: 0,
    importDutyRateBps: 4500,
    sctRateBps: 6500,
    vatCategory: 'standard_10'
  })
});

const VND_FIELDS = Object.freeze([
  { key: 'fobVnd', max: MAX_FOB_VND },
  { key: 'freightVnd', max: MAX_FREIGHT_VND },
  { key: 'insuranceVnd', max: MAX_INSURANCE_VND }
]);

const RATE_FIELDS = Object.freeze([
  { pctKey: 'importDutyRatePct', bpsKey: 'importDutyRateBps', max: MAX_RATE_BPS },
  { pctKey: 'sctRatePct', bpsKey: 'sctRateBps', max: MAX_RATE_BPS }
]);

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze(Object.keys(DEFAULT_STATE));
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);
const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze([
  'fobVnd', 'freightVnd', 'insuranceVnd', 'importDutyRatePct', 'sctRatePct'
]);
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);
const COMPUTE_INPUT_KEY_SET = new Set([
  ...RUNTIME_STATE_ALLOWED_KEYS,
  'importDutyRatePct',
  'sctRatePct',
  'evaluationDate'
]);

function roundHalfUpBigInt(num, den) {
  return (num * 2n + den) / (den * 2n);
}

function formatVndForInput(vnd) {
  const n = typeof vnd === 'bigint' ? Number(vnd) : Number(vnd);
  if (!Number.isSafeInteger(n) || n < 0) return '0';
  return String(n);
}

function formatBpsForInput(bps) {
  const n = typeof bps === 'bigint' ? Number(bps) : Number(bps);
  if (!Number.isSafeInteger(n) || n < 0) return '0.00';
  const whole = Math.floor(n / 100);
  const frac = String(n % 100).padStart(2, '0');
  return `${whole}.${frac}`;
}

function fmtVnd(vnd, lang = 'vi') {
  return CK.formatMinorCurrencyBigInt(vnd, {
    digits: 0,
    group: lang === 'vi' ? '.' : ',',
    symbol: '₫',
    symbolPosition: 'suffix',
    space: '\u00A0'
  });
}

function fmtBpsPct(bps, lang = 'vi') {
  const bi = typeof bps === 'bigint' ? bps : BigInt(Math.round(Number(bps || 0)));
  const neg = bi < 0n;
  const abs = neg ? -bi : bi;
  const whole = (abs / 100n).toString();
  const frac = (abs % 100n).toString().padStart(2, '0');
  const dec = lang === 'vi' ? ',' : '.';
  return `${neg ? '−' : ''}${whole}${dec}${frac}%`;
}

// Strict integer VND parser: rejects negatives before rounding, decimals, and grouping separators.
function parseVndStrict(raw, maxVnd = MAX_FOB_VND) {
  if (typeof raw !== 'string') return { ok: false, value: null, reason: 'not-string' };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, value: null, reason: 'empty' };
  if (trimmed.startsWith('-')) return { ok: false, value: null, reason: 'negative-not-allowed' };
  if (!/^\d+$/.test(trimmed)) return { ok: false, value: null, reason: 'invalid-integer-vnd' };
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 0,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: 0n,
    max: BigInt(maxVnd)
  });
  if (parsed.status !== 'ok') return { ok: false, value: null, reason: parsed.reason || 'out-of-range' };
  return { ok: true, value: Number(parsed.value), reason: null };
}

// Strict rate percentage parser (0.00..150.00% -> 0..15000 bps). Rejects negatives before rounding.
function parseRateBpsStrict(raw, maxBps = MAX_RATE_BPS, { allowViComma = false } = {}) {
  if (typeof raw !== 'string') return { ok: false, bps: null, reason: 'not-string' };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, bps: null, reason: 'empty' };
  if (trimmed.startsWith('-')) return { ok: false, bps: null, reason: 'negative-not-allowed' };
  let normalized = trimmed;
  if (allowViComma && /^\d+,\d{1,2}$/.test(trimmed)) {
    normalized = trimmed.replace(',', '.');
  }
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) {
    return { ok: false, bps: null, reason: 'invalid-rate-format' };
  }
  const parsed = CK.parseStrictInputNumber(normalized, {
    digits: 2,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: 0n,
    max: BigInt(maxBps)
  });
  if (parsed.status !== 'ok') return { ok: false, bps: null, reason: parsed.reason || 'out-of-range' };
  return { ok: true, bps: Number(parsed.value), reason: null };
}

function checkPlainKeysOnly(obj, allowedSet) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, errorField: null, reason: 'invalid-input-object' };
  }
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    return { ok: false, errorField: null, reason: 'symbol-key-not-allowed' };
  }
  for (const k of Object.getOwnPropertyNames(obj)) {
    const desc = Object.getOwnPropertyDescriptor(obj, k);
    if (!desc || !desc.enumerable) {
      return { ok: false, errorField: k, reason: 'non-enumerable-key' };
    }
    if (!allowedSet.has(k)) {
      return { ok: false, errorField: k, reason: 'unknown-field' };
    }
    if (obj[k] === undefined) {
      return { ok: false, errorField: k, reason: 'undefined-field' };
    }
  }
  return { ok: true, errorField: null, reason: null };
}

function rejectResult(reason, errorField = null) {
  return {
    ok: false,
    actionsAllowed: false,
    reason,
    errorField,
    ruleSetId: null
  };
}

// Dual-layer statutory guards (mirrored in descriptor.json DAG).
function validateCrossField(s) {
  const cif = BigInt(s.fobVnd) + BigInt(s.freightVnd) + BigInt(s.insuranceVnd);
  if (cif <= 0n) {
    return rejectResult('cif-must-be-positive', 'fobVnd');
  }
  const rawDuty = roundHalfUpBigInt(cif * BigInt(s.importDutyRateBps), 10000n);
  const importDutyExempt = s.shipmentType === 'express_postal'
    ? (cif <= BigInt(EXPRESS_VALUE_THRESHOLD_VND) || rawDuty <= BigInt(EXPRESS_DUTY_THRESHOLD_VND))
    : (cif <= BigInt(GENERAL_VALUE_THRESHOLD_VND) || rawDuty <= BigInt(GENERAL_DUTY_THRESHOLD_VND));

  if (s.sctRateBps > 0 && s.vatCategory !== 'standard_10') {
    return rejectResult('sct-requires-standard-10-vat', 'vatCategory');
  }
  if (importDutyExempt && s.sctRateBps > 0) {
    return rejectResult('sct-with-duty-exempt-unsupported', 'sctRatePct');
  }
  return null;
}

function normalizeStateRuntime(input) {
  const keyCheck = checkPlainKeysOnly(input, COMPUTE_INPUT_KEY_SET);
  if (!keyCheck.ok) return keyCheck;

  const out = { ...DEFAULT_STATE };

  if (Object.prototype.hasOwnProperty.call(input, 'shipmentType')) {
    const v = String(input.shipmentType);
    if (!VALID_SHIPMENT_TYPES.includes(v)) {
      return { ok: false, errorField: 'shipmentType', reason: 'invalid-enum' };
    }
    out.shipmentType = v;
  }

  if (Object.prototype.hasOwnProperty.call(input, 'vatCategory')) {
    const v = String(input.vatCategory);
    if (!VALID_VAT_CATEGORIES.includes(v)) {
      return { ok: false, errorField: 'vatCategory', reason: 'invalid-enum' };
    }
    out.vatCategory = v;
  }

  for (const vf of VND_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(input, vf.key)) {
      const raw = input[vf.key];
      if (typeof raw === 'string') {
        const p = parseVndStrict(raw, vf.max);
        if (!p.ok) return { ok: false, errorField: vf.key, reason: p.reason };
        out[vf.key] = p.value;
      } else if (typeof raw === 'number' && Number.isSafeInteger(raw) && raw >= 0 && raw <= vf.max) {
        out[vf.key] = raw;
      } else {
        return { ok: false, errorField: vf.key, reason: 'invalid-vnd' };
      }
    }
  }

  for (const rf of RATE_FIELDS) {
    const hasPct = Object.prototype.hasOwnProperty.call(input, rf.pctKey);
    const hasBps = Object.prototype.hasOwnProperty.call(input, rf.bpsKey);
    if (hasPct && hasBps) {
      return { ok: false, errorField: rf.pctKey, reason: 'conflicting-rate-fields' };
    }
    if (hasPct) {
      const p = parseRateBpsStrict(String(input[rf.pctKey]), rf.max, { allowViComma: false });
      if (!p.ok) return { ok: false, errorField: rf.pctKey, reason: p.reason };
      out[rf.bpsKey] = p.bps;
    } else if (hasBps) {
      const raw = input[rf.bpsKey];
      if (typeof raw !== 'number' || !Number.isSafeInteger(raw) || raw < 0 || raw > rf.max) {
        return { ok: false, errorField: rf.bpsKey, reason: 'invalid-bps' };
      }
      out[rf.bpsKey] = raw;
    }
  }

  return { ok: true, state: out, errorField: null, reason: null };
}

function stateToEngineInput(s) {
  return {
    shipmentType: s.shipmentType,
    fobVnd: formatVndForInput(s.fobVnd),
    freightVnd: formatVndForInput(s.freightVnd),
    insuranceVnd: formatVndForInput(s.insuranceVnd),
    importDutyRatePct: formatBpsForInput(s.importDutyRateBps),
    sctRatePct: formatBpsForInput(s.sctRateBps),
    vatCategory: s.vatCategory
  };
}

function computeVnImportParcel(input = {}, options = {}) {
  const norm = normalizeStateRuntime(input);
  if (!norm.ok) return rejectResult(norm.reason, norm.errorField);

  const s = norm.state;
  const crossErr = validateCrossField(s);
  if (crossErr) return crossErr;

  const evalDateRes = CK.resolveEvaluationDateStrict(
    input.evaluationDate,
    options.evaluationDate,
    getVietnamTodayIso(new Date())
  );
  if (!evalDateRes.ok) return rejectResult(evalDateRes.reason, 'evaluationDate');
  const evalDate = evalDateRes.date;

  const eng = kitEngine.evaluate(stateToEngineInput(s), { evaluationDate: evalDate });
  if (!eng || !eng.actionsAllowed || !eng.snapshot || !eng.snapshot.outputs) {
    const errField = eng?.errors?.[0]?.field || eng?.errorField || null;
    return rejectResult(eng?.reason || 'engine-rejected', errField);
  }

  const o = eng.snapshot.outputs;
  const toNum = v => Number(v);

  return {
    ok: true,
    actionsAllowed: true,
    reason: null,
    errorField: null,
    ruleSetId: eng.snapshot.ruleSetId,
    evaluationDate: evalDate,
    customsValueVnd: toNum(o.customsValueVnd),
    rawImportDutyVnd: toNum(o.rawImportDutyVnd),
    importDutyExempt: Boolean(o.importDutyExempt),
    importDutyVnd: toNum(o.importDutyVnd),
    importDutySavedVnd: toNum(o.importDutySavedVnd),
    sctTaxableBaseVnd: toNum(o.sctTaxableBaseVnd),
    sctVnd: toNum(o.sctVnd),
    vatRateBps: toNum(o.vatRateBps),
    vatTaxableBaseVnd: toNum(o.vatTaxableBaseVnd),
    vatVnd: toNum(o.vatVnd),
    customsFeeVnd: toNum(o.customsFeeVnd),
    totalTaxesVnd: toNum(o.totalTaxesVnd),
    totalGovernmentChargesVnd: toNum(o.totalGovernmentChargesVnd),
    totalLandedCostVnd: toNum(o.totalLandedCostVnd),
    effectiveTaxRateBps: toNum(o.effectiveTaxRateBps)
  };
}

function evaluateRuntimeWithDrafts(stateObj, draftsObj = {}, options = {}) {
  const sCheck = checkPlainKeysOnly(stateObj, RUNTIME_STATE_KEY_SET);
  if (!sCheck.ok) return rejectResult(sCheck.reason, sCheck.errorField);
  const dCheck = checkPlainKeysOnly(draftsObj, RUNTIME_DRAFT_KEY_SET);
  if (!dCheck.ok) return rejectResult(dCheck.reason, dCheck.errorField);

  if (Object.keys(draftsObj).length > 0) {
    const firstKey = Object.keys(draftsObj)[0];
    return rejectResult('invalid-draft-input', firstKey);
  }
  return computeVnImportParcel(stateObj, options);
}

function statesEqual(a, b) {
  for (const k of RUNTIME_STATE_ALLOWED_KEYS) {
    if (a[k] !== b[k]) return false;
  }
  return true;
}

const HASH_MAP = Object.freeze([
  ['st', 'shipmentType', 'enum', VALID_SHIPMENT_TYPES],
  ['fob', 'fobVnd', 'vnd', MAX_FOB_VND],
  ['frt', 'freightVnd', 'vnd', MAX_FREIGHT_VND],
  ['ins', 'insuranceVnd', 'vnd', MAX_INSURANCE_VND],
  ['dr', 'importDutyRateBps', 'rate', MAX_RATE_BPS],
  ['sct', 'sctRateBps', 'rate', MAX_RATE_BPS],
  ['vat', 'vatCategory', 'enum', VALID_VAT_CATEGORIES]
]);

const ALLOWED_HASH_KEYS = new Set(['preset', ...HASH_MAP.map(row => row[0])]);

function encodeScenarioHash(s) {
  if (statesEqual(s, DEFAULT_STATE)) {
    return '#preset=default';
  }
  const params = new URLSearchParams();
  for (const [shortKey, stateKey, kind] of HASH_MAP) {
    if (kind === 'vnd') params.set(shortKey, formatVndForInput(s[stateKey]));
    else if (kind === 'rate') params.set(shortKey, formatBpsForInput(s[stateKey]));
    else params.set(shortKey, String(s[stateKey]));
  }
  return `#${params.toString()}`;
}

function parseScenarioHashStatus(hashStr) {
  const strict = CK.parseStrictScenarioHash(hashStr, ALLOWED_HASH_KEYS);
  if (strict.status !== 'valid') {
    return { status: strict.status, state: null, reason: strict.reason };
  }

  const keys = Object.keys(strict.params);
  if (Object.prototype.hasOwnProperty.call(strict.params, 'preset')) {
    if (keys.length === 1 && strict.params.preset === 'default') {
      return { status: 'valid', state: { ...DEFAULT_STATE }, reason: null };
    }
    return { status: 'invalid', state: null, reason: 'invalid-preset-hash' };
  }

  const byShort = new Map(HASH_MAP.map(row => [row[0], row]));
  const next = { ...DEFAULT_STATE };
  for (const k of keys) {
    const v = strict.params[k];
    const [, stateKey, kind, constraint] = byShort.get(k);
    if (kind === 'enum') {
      if (!constraint.includes(v)) return { status: 'invalid', state: null, reason: 'invalid-hash-enum' };
      next[stateKey] = v;
    } else if (kind === 'vnd') {
      const p = parseVndStrict(v, constraint);
      if (!p.ok) return { status: 'invalid', state: null, reason: 'invalid-hash-vnd' };
      next[stateKey] = p.value;
    } else {
      const p = parseRateBpsStrict(v, constraint, { allowViComma: false });
      if (!p.ok) return { status: 'invalid', state: null, reason: 'invalid-hash-rate' };
      next[stateKey] = p.bps;
    }
  }

  const check = computeVnImportParcel(next, { evaluationDate: '2026-06-15' });
  if (!check.ok) return { status: 'invalid', state: null, reason: check.reason };
  return { status: 'valid', state: next, reason: null };
}

function parseScenarioHash(hashStr) {
  const res = parseScenarioHashStatus(hashStr);
  return res.status === 'valid' ? res.state : null;
}

const api = {
  LAW_META,
  EXPRESS_VALUE_THRESHOLD_VND,
  EXPRESS_DUTY_THRESHOLD_VND,
  GENERAL_VALUE_THRESHOLD_VND,
  GENERAL_DUTY_THRESHOLD_VND,
  EXPRESS_CUSTOMS_FEE_VND,
  GENERAL_CUSTOMS_FEE_VND,
  VALID_SHIPMENT_TYPES,
  VALID_VAT_CATEGORIES,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  VND_FIELDS,
  RATE_FIELDS,
  getVietnamTodayIso,
  isLawReviewDue,
  fmtVnd,
  fmtBpsPct,
  formatVndForInput,
  formatBpsForInput,
  parseVndStrict,
  parseRateBpsStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computeVnImportParcel,
  evaluateRuntimeWithDrafts
};

if (isNodeCjs) module.exports = api;
return api;
})();
