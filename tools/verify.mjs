import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { offlineHTML } from './offline.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const CK = require('../calc-kit.js');
const DESCRIPTOR = require('../calc-descriptor.js');
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
  LAW_META,
  getVietnamTodayIso,
  isLawReviewDue,
  DEFAULT_STATE,
  fmtVnd,
  fmtBpsPct,
  formatVndForInput,
  formatBpsForInput,
  parseVndStrict,
  parseRateBpsStrict,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  evaluateRuntimeWithDrafts,
  computeVnImportParcel
} = require('../calc.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', () => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
});

test('HTML invariants, zero inline style attrs, static traceRuleVal = —, tablist a11y, and offline SHA-256 CSP bundle', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="vi"[^>]*\bdata-region="VN"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.match(page, /role="tablist"/);
  assert.match(page, /aria-selected="true"/);
  assert.match(page, /aria-controls="panelResult"/);
  assert.match(page, /role="tabpanel"/);
  assert.match(page, /aria-labelledby="helpDialogTitle"/);
  assert.match(page, /<p id="validationMsg"[^>]*><\/p>\s*<div class="workbench-grid"/);
  assert.doesNotMatch(page, /\sstyle="/i, 'index.html must have zero inline style="..." attributes');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(read('style.css'), /@media screen and \(max-width:\s*960px\)/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);

  const builtOffline = offlineHTML();
  assert.equal(read('offline.html'), builtOffline, 'offline.html must match tools/offline.mjs output');
  assert.doesNotMatch(builtOffline, /data-text="(?:updates|browserUpdates|downloadHelp)"/);
  assert.match(builtOffline, /http-equiv="Content-Security-Policy"/);
  assert.match(builtOffline, /script-src 'sha256-/);
  assert.match(builtOffline, /style-src 'sha256-/);
  assert.doesNotMatch(builtOffline, /unsafe-inline/i);
  assert.doesNotMatch(builtOffline, /script-src 'self'/i);
});

test('Bilingual vi + en dictionary completeness (data-text & data-aria-label) and safe fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'vi']);
  const viKeys = Object.keys(messages.vi).sort();
  const enKeys = Object.keys(messages.en).sort();
  assert.deepEqual(enKeys, viKeys);
  const page = read('index.html');
  for (const [lang, dict] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of viKeys) assert.ok(dict[field]?.trim(), `${lang}.${field}`);
    for (const [, field] of page.matchAll(/data-text="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} referenced in index.html`);
    }
    for (const [, field] of page.matchAll(/data-aria-label="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} aria-label in index.html`);
    }
    for (const k of ['checking', 'latest', 'updated', 'updateFailed']) {
      assert.ok(dict[k], `Missing ${lang}.${k} for site.js`);
    }
  }
  assert.equal(matchLanguage('vi-VN'), 'vi');
  assert.equal(matchLanguage('en-US'), 'en');
  assert.equal(detectLanguage(['fr-FR']), 'vi');
});

test('All 32 independent-hand-calculation Oracles match BOTH computeVnImportParcel AND native descriptor engine', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  assert.ok(oracleDoc.cases.length >= 30, 'Must have 30+ independent Oracles');
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    assert.ok(['statutory-scenario', 'boundary'].includes(c.kind), `${c.id} kind must not mislabel derived cases`);
    const res = computeVnImportParcel(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} computeVnImportParcel failed: ${res.reason}`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);

    const nat = nativeEngine.evaluate(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(nat.actionsAllowed, true, `${c.id} native engine failed: ${nat.reason}`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res[k];
      const natVal = nat.snapshot.outputs[k];
      if (typeof exp === 'boolean') {
        assert.equal(actual, exp, `${c.id}.${k}`);
        assert.equal(natVal, exp, `${c.id}.native.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
        assert.equal(String(natVal), String(exp), `${c.id}.native.${k}`);
      }
    }
  }
});

test('Dual-layer statutory guard rejection in BOTH calc.js AND native descriptor engine', () => {
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const baseDefaults = Object.fromEntries(DESCRIPTOR.inputs.map(i => [i.id, i.default]));

  const rejections = [
    { name: 'zero CIF', patch: { fobVnd: '0', freightVnd: '0', insuranceVnd: '0' }, errField: 'fobVnd' },
    { name: 'SCT > 0 with reduced_8 VAT', patch: { fobVnd: '4000000', freightVnd: '0', importDutyRatePct: '45.00', sctRatePct: '65.00', vatCategory: 'reduced_8' }, errField: 'vatCategory' },
    { name: 'SCT > 0 with essential_5 VAT', patch: { fobVnd: '4000000', freightVnd: '0', importDutyRatePct: '45.00', sctRatePct: '35.00', vatCategory: 'essential_5' }, errField: 'vatCategory' },
    { name: 'SCT > 0 with non_taxable_art5 VAT', patch: { fobVnd: '4000000', freightVnd: '0', importDutyRatePct: '45.00', sctRatePct: '35.00', vatCategory: 'non_taxable_art5' }, errField: 'vatCategory' },
    { name: 'SCT > 0 with express duty-exempt parcel (Decree 181 Art. 5(2)(a))', patch: { shipmentType: 'express_postal', fobVnd: '800000', freightVnd: '0', importDutyRatePct: '20.00', sctRatePct: '35.00', vatCategory: 'standard_10' }, errField: 'sctRatePct' },
    { name: 'SCT > 0 with general import duty-exempt parcel', patch: { shipmentType: 'general_import', fobVnd: '400000', freightVnd: '0', importDutyRatePct: '20.00', sctRatePct: '35.00', vatCategory: 'standard_10' }, errField: 'sctRatePct' }
  ];

  for (const rCase of rejections) {
    const r = computeVnImportParcel(rCase.patch, { evaluationDate: '2026-06-15' });
    assert.equal(r.ok, false, `calc.js must reject: ${rCase.name}`);
    assert.equal(r.actionsAllowed, false);
    assert.equal(r.errorField, rCase.errField);

    const nat = nativeEngine.evaluate({ ...baseDefaults, ...rCase.patch }, { evaluationDate: '2026-06-15' });
    assert.equal(nat.actionsAllowed, false, `native engine must reject: ${rCase.name}`);
  }

  // Out-of-window 2027-01-01 retracts immediately
  const oow = computeVnImportParcel({}, { evaluationDate: '2027-01-01' });
  assert.equal(oow.ok, false);
  assert.equal(oow.actionsAllowed, false);

  // Reject negative before rounding & grouping separators
  assert.equal(parseVndStrict('-1').ok, false);
  assert.equal(parseVndStrict('-0').ok, false);
  assert.equal(parseVndStrict('1,000,000').ok, false);
  assert.equal(parseVndStrict('1000.5').ok, false);
  assert.equal(parseRateBpsStrict('-0.01').ok, false);
  assert.equal(parseRateBpsStrict('12,50', 15000, { allowViComma: true }).bps, 1250);
  assert.equal(parseRateBpsStrict('150.01').ok, false);

  // Conflicting rate fields, unknown/Symbol/non-enumerable keys rejected
  assert.equal(computeVnImportParcel({ importDutyRatePct: '10.00', importDutyRateBps: 1000 }, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(computeVnImportParcel({ unknownField: 1 }, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(computeVnImportParcel({ [Symbol('x')]: 1 }, { evaluationDate: '2026-06-15' }).ok, false);
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'fobVnd', { value: 1000000, enumerable: false });
  assert.equal(computeVnImportParcel(nonEnum, { evaluationDate: '2026-06-15' }).ok, false);
});

test('Scenario hash (#preset=default, invalid #bad=1/#&/duplicate), formatters & directory names', () => {
  assert.equal(encodeScenarioHash(DEFAULT_STATE), '#preset=default');
  assert.deepEqual(parseScenarioHash('#preset=default'), DEFAULT_STATE);

  const custom = { ...DEFAULT_STATE, fobVnd: 4500000, freightVnd: 500000, importDutyRateBps: 2000 };
  const hash = encodeScenarioHash(custom);
  assert.deepEqual(parseScenarioHash(hash), custom);

  assert.equal(parseScenarioHashStatus('#bad=1').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#&').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#fob=1000&fob=2000').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#preset=default&fob=1000').status, 'invalid');

  assert.equal(fmtVnd(874000, 'vi'), '874.000\u00A0₫');
  assert.equal(fmtVnd(874000, 'en'), '874,000\u00A0₫');
  assert.equal(fmtBpsPct(2960, 'vi'), '29,60%');
  assert.equal(fmtBpsPct(2960, 'en'), '29.60%');
  assert.equal(formatVndForInput(650000), '650000');
  assert.equal(formatBpsForInput(1500), '15.00');
  assert.equal(typeof getVietnamTodayIso(new Date('2026-06-15T12:00:00Z')), 'string');
  assert.equal(isLawReviewDue(new Date('2026-12-30T12:00:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2026-12-31T12:00:00Z')), true);

  assert.equal(evaluateRuntimeWithDrafts(DEFAULT_STATE, { fobVnd: 'abc' }, { evaluationDate: '2026-06-15' }).ok, false);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('V2 persistence round-trip, validateV2StorageStrict({}), 2-phase OPTIN, fail-fast clearAllAppStorage, pendingClear, multi-tab conflict, AbortError, webAppCanReload & sw.js', async () => {
  function bootApp({ initialStorage = {}, initialHash = '', nowIso = '2026-06-15T12:00:00Z', failSetKey = null, failRemoveKey = null, failGetKey = null, shareRejectName = null } = {}) {
    const store = new Map(Object.entries(initialStorage));
    const setOrder = [];
    let currentNow = new Date(nowIso);
    let throwSetKey = failSetKey;
    let throwRemoveKey = failRemoveKey;
    let throwGetKey = failGetKey;
    let clipboardWrites = 0;
    let lastCopied = '';

    const nodes = new Map();
    const makeEl = id => {
      if (nodes.has(id)) return nodes.get(id);
      const listeners = new Map();
      const attrs = new Map();
      const n = {
        id,
        value: '',
        textContent: '',
        hidden: false,
        disabled: false,
        dataset: {},
        style: {},
        classList: {
          _set: new Set(),
          add(c) { this._set.add(c); },
          remove(c) { this._set.delete(c); },
          toggle(c, f) { if (f === undefined ? !this._set.has(c) : f) this._set.add(c); else this._set.delete(c); }
        },
        getAttribute: k => attrs.get(k) ?? null,
        setAttribute: (k, v) => attrs.set(k, String(v)),
        addEventListener: (ev, fn) => {
          if (!listeners.has(ev)) listeners.set(ev, []);
          listeners.get(ev).push(fn);
        },
        dispatch(ev, payload = {}) {
          for (const fn of listeners.get(ev) || []) fn({ target: n, ...payload });
        },
        click() { this.dispatch('click'); }
      };
      nodes.set(id, n);
      return n;
    };

    const FakeDate = class extends Date {
      constructor(...args) { super(...(args.length ? args : [currentNow.getTime()])); }
      static now() { return currentNow.getTime(); }
    };

    const localStorage = {
      getItem: k => {
        if (throwGetKey && k === throwGetKey) throw new Error('StorageReadBlocked');
        return store.has(k) ? store.get(k) : null;
      },
      setItem: (k, v) => {
        setOrder.push(k);
        if (throwSetKey && k === throwSetKey) throw new Error('QuotaExceededError');
        store.set(k, String(v));
      },
      removeItem: k => {
        if (throwRemoveKey && (throwRemoveKey === '*' || k === throwRemoveKey)) throw new Error('RemoveBlocked');
        store.delete(k);
      }
    };

    const winListeners = new Map();
    const winObj = {
      print: () => {},
      addEventListener: (ev, fn) => {
        if (!winListeners.has(ev)) winListeners.set(ev, []);
        winListeners.get(ev).push(fn);
      }
    };
    const replaceCalls = [];
    const ctx = {
      Date: FakeDate,
      Intl, URLSearchParams, Math, JSON, BigInt, Object, Array, Number, String, Boolean, Map, Set, Uint8Array,
      setTimeout: fn => { void fn; return 1; },
      clearTimeout: () => {},
      setInterval: fn => { void fn; return 1; },
      clearInterval: () => {},
      crypto: { randomUUID: () => 'gen-1111-2222-3333-444444444444' },
      location: { protocol: 'https:', origin: 'https://example.test', pathname: '/vn-import-parcel/', search: '', hash: initialHash },
      history: {
        state: null,
        replaceState: (_st, _t, url) => {
          replaceCalls.push(url);
          if (typeof url === 'string' && !url.includes('#')) ctx.location.hash = '';
        }
      },
      navigator: {
        languages: ['vi-VN'],
        clipboard: { writeText: async txt => { clipboardWrites++; lastCopied = txt; } },
        share: shareRejectName ? async () => { const e = new Error('abort'); e.name = shareRejectName; throw e; } : undefined
      },
      localStorage,
      document: {
        documentElement: { lang: 'vi' },
        visibilityState: 'visible',
        getElementById: id => makeEl(id),
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener: () => {}
      },
      window: winObj,
      messages,
      detectLanguage,
      CalculatorKit: CK,
      CalculatorDescriptor: DESCRIPTOR,
      VnImportParcelCalc: require('../calc.js')
    };
    runInNewContext(read('app.js'), ctx);
    return {
      store, setOrder, replaceCalls, nodes, makeEl, ctx, winListeners, winObj,
      setFailSetKey: k => { throwSetKey = k; },
      setFailRemoveKey: k => { throwRemoveKey = k; },
      setFailGetKey: k => { throwGetKey = k; },
      getClipboardWrites: () => clipboardWrites,
      getLastCopied: () => lastCopied
    };
  }

  // 1. Real V2 save -> reload -> restore -> recompute + 2-phase commit OPTIN_KEY written LAST
  const s1 = bootApp();
  assert.equal(s1.winObj.webAppCanReload(), true, 'Clean default state can reload');
  s1.makeEl('presetSpiritsBtn').click();
  assert.equal(s1.makeEl('heroTotalOut').textContent, '6.537.000\u00A0₫');
  assert.equal(s1.winObj.webAppCanReload(), false, 'Unsaved dirty state must return webAppCanReload() === false');
  s1.makeEl('saveLocalBtn').click();
  assert.equal(s1.store.get('vn-import-parcel.storageOptIn'), '1');
  assert.equal(s1.setOrder[s1.setOrder.length - 1], 'vn-import-parcel.storageOptIn', '2-phase commit must write OPTIN_KEY last');
  assert.equal(s1.winObj.webAppCanReload(), true, 'Saved clean state can reload');

  const savedSnapshot = Object.fromEntries(s1.store.entries());
  const s2 = bootApp({ initialStorage: savedSnapshot });
  assert.equal(s2.makeEl('heroTotalOut').textContent, '6.537.000\u00A0₫', 'Reload must restore spirits preset and recompute 6,537,000 VND');

  // 2. validateV2StorageStrict rejects empty {}
  const sEmptyObj = bootApp({
    initialStorage: {
      'vn-import-parcel.storageOptIn': '1',
      'vn-import-parcel.storageOptInGen': 'gen-1',
      'vn-import-parcel.state.v2': '{}'
    }
  });
  assert.equal(sEmptyObj.makeEl('heroTotalOut').textContent, '—', 'Empty {} in V2 storage must trigger corrupt retraction');

  // 3. Invalid hash on boot preserves saved V2 & loads DEFAULT_STATE
  const sBadHash = bootApp({ initialStorage: savedSnapshot, initialHash: '#bad=1' });
  assert.equal(sBadHash.makeEl('heroTotalOut').textContent, '—');
  assert.equal(sBadHash.makeEl('fobVndIn').value, '650000');
  assert.equal(sBadHash.store.get('vn-import-parcel.state.v2'), savedSnapshot['vn-import-parcel.state.v2'], 'Invalid hash must preserve saved V2');

  // 4. Fail-fast clearAllAppStorage + pendingClear blocks writes until Clear Saved succeeds
  const sFailClear = bootApp({ initialStorage: savedSnapshot, failRemoveKey: 'vn-import-parcel.state.v2' });
  sFailClear.makeEl('saveLocalBtn').click(); // opt-out fails on data key
  assert.equal(sFailClear.store.get('vn-import-parcel.storageOptIn'), '1', 'OPTIN_KEY intact on fail-fast');
  assert.equal(sFailClear.winObj.webAppCanReload(), false, 'pendingClear must block reload');
  sFailClear.setFailRemoveKey(null);
  sFailClear.makeEl('clearSavedBtn').click();
  assert.equal(sFailClear.store.size, 0, 'Retry Clear Saved must clean all keys');

  // 5. Owned retry preserves prevStateRaw on LANG_KEY failure & detects sibling drift
  const sOwnedRetry = bootApp({ initialStorage: savedSnapshot });
  const prevRaw = sOwnedRetry.store.get('vn-import-parcel.state.v2');
  sOwnedRetry.setFailSetKey('vn-import-parcel.state.v2');
  sOwnedRetry.makeEl('presetApparelBtn').click();
  sOwnedRetry.setFailSetKey('vn-import-parcel.language');
  sOwnedRetry.makeEl('saveLocalBtn').click();
  assert.equal(sOwnedRetry.store.get('vn-import-parcel.state.v2'), prevRaw, 'Owned retry must rollback prevStateRaw on LANG_KEY error');

  // 6. Multi-tab STORAGE_V2_KEY listener triggers conflict mode
  const sStorageEv = bootApp({ initialStorage: savedSnapshot });
  sStorageEv.store.set('vn-import-parcel.state.v2', '{"v":2,"other":1}');
  for (const fn of sStorageEv.winListeners.get('storage') || []) {
    fn({ key: 'vn-import-parcel.state.v2' });
  }
  assert.equal(sStorageEv.makeEl('saveLocalBtn').getAttribute('aria-pressed'), 'false');

  // 7. Dynamic invalid hashchange clears drafts & undo history
  const sDynHash = bootApp();
  sDynHash.makeEl('fobVndIn').value = 'bad-draft';
  sDynHash.makeEl('fobVndIn').dispatch('input');
  sDynHash.ctx.location.hash = '#&';
  for (const fn of sDynHash.winListeners.get('hashchange') || []) fn();
  assert.equal(sDynHash.makeEl('fobVndIn').value, '650000');
  assert.equal(sDynHash.makeEl('undoStepBtn').disabled, true);

  // 8. Undo clears stale drafts
  const sUndo = bootApp();
  sUndo.makeEl('presetApparelBtn').click();
  sUndo.makeEl('fobVndIn').value = 'abc';
  sUndo.makeEl('fobVndIn').dispatch('input');
  assert.equal(sUndo.makeEl('heroTotalOut').textContent, '—');
  sUndo.makeEl('undoStepBtn').click();
  assert.equal(sUndo.makeEl('heroTotalOut').textContent, '74.000\u00A0₫');

  // 9. AbortError silent + file:// canonical share URL
  const sAbort = bootApp({ shareRejectName: 'AbortError' });
  sAbort.makeEl('shareBtn').click();
  await new Promise(r => setTimeout(r, 10));
  assert.equal(sAbort.getClipboardWrites(), 0);

  const sFile = bootApp();
  sFile.ctx.location.protocol = 'file:';
  sFile.ctx.location.origin = 'null';
  sFile.makeEl('shareBtn').click();
  await new Promise(r => setTimeout(r, 10));
  assert.equal(sFile.getLastCopied(), 'https://peterkuo.github.io/vn-import-parcel/');

  // 10. sw.js isolated cache on checkAndUpdate, null on failure, install rejects without skipWaiting
  {
    const swListeners = new Map();
    let skipCalled = false;
    const openedCaches = [];
    const deletedCaches = [];
    const swCtx = {
      RELEASE: 'v001',
      importScripts: () => {},
      self: {
        location: { origin: 'https://peterkuo.github.io' },
        skipWaiting: () => { skipCalled = true; return Promise.resolve(); },
        clients: { claim: () => Promise.resolve() },
        addEventListener: (ev, fn) => swListeners.set(ev, fn)
      },
      caches: {
        open: async name => {
          openedCaches.push(name);
          return { addAll: async () => { throw new Error('CacheQuotaExceeded'); } };
        },
        keys: async () => ['vn-import-parcel-v000', 'other-app-v001'],
        delete: async k => { deletedCaches.push(k); return true; },
        match: async () => undefined
      },
      fetch: async () => ({ ok: true, text: async () => "const RELEASE = 'v002';\n" }),
      URL, Number, Promise
    };
    runInNewContext(read('sw.js'), swCtx);

    // install rejects without skipWaiting
    let installPromise = null;
    swListeners.get('install')({ waitUntil: p => { installPromise = p; } });
    await assert.rejects(installPromise);
    assert.equal(skipCalled, false, 'sw.js install must NOT call skipWaiting() when addAll fails');

    // checkAndUpdate writes to isolated vn-import-parcel-v002, NEVER deletes it on failure (race-safe), and returns null
    let posted = 'unset';
    let msgPromise = null;
    swListeners.get('message')({
      data: 'check-and-update',
      ports: [{ postMessage: v => { posted = v; } }],
      waitUntil: p => { msgPromise = p; }
    });
    await msgPromise;
    assert.ok(openedCaches.includes('vn-import-parcel-v002'), 'checkAndUpdate must target isolated cache vn-import-parcel-v002');
    assert.equal(posted, null, 'checkAndUpdate must return null on failure');
    assert.equal(deletedCaches.includes('vn-import-parcel-v002'), false, 'P1-03: checkAndUpdate must NEVER delete nextCache on failure');

    // activate cleans only vn-import-parcel- prefix
    let actPromise = null;
    swListeners.get('activate')({ waitUntil: p => { actPromise = p; } });
    await actPromise;
    assert.deepEqual(deletedCaches.filter(k => k === 'other-app-v001'), [], 'activate must NEVER delete sibling app caches');
  }

  // 11. P1-01: Art. 5 non-taxable DOM status badge (NEVER "VAT Applies") in both vi and en
  {
    const sArt5 = bootApp();
    sArt5.makeEl('vatCategoryIn').value = 'non_taxable_art5';
    sArt5.makeEl('vatCategoryIn').dispatch('change');
    assert.equal(sArt5.makeEl('statusPill').textContent, messages.vi.statusArt5Exempt);
    sArt5.makeEl('langToggleBtn').click();
    assert.equal(sArt5.makeEl('statusPill').textContent, messages.en.statusArt5Exempt);
    assert.doesNotMatch(sArt5.makeEl('statusPill').textContent, /VAT Applies/);
    // Above threshold -> Duty Applies · Non-Taxable VAT (Art. 5)
    sArt5.makeEl('fobVndIn').value = '5000000';
    sArt5.makeEl('fobVndIn').dispatch('input');
    assert.equal(sArt5.makeEl('statusPill').textContent, messages.en.statusArt5Taxable);
  }

  // 12. P1-02: pendingClear retry must NOT delete a sibling tab's newly written V2
  {
    const sPend = bootApp({ initialStorage: savedSnapshot, failRemoveKey: 'vn-import-parcel.language' });
    sPend.makeEl('saveLocalBtn').click(); // removes V2, then fails on LANG_KEY -> pendingClear + clearedV2DuringPendingClear
    assert.equal(sPend.store.has('vn-import-parcel.state.v2'), false);
    assert.equal(sPend.store.get('vn-import-parcel.storageOptIn'), '1');
    // Sibling tab writes a new V2 snapshot!
    const siblingNewV2 = '{"shipmentType":"express_postal","fobVnd":"999999","freightVnd":"0","insuranceVnd":"0","importDutyRateBps":"1000","sctRateBps":"0","vatCategory":"reduced_8"}';
    sPend.store.set('vn-import-parcel.state.v2', siblingNewV2);
    sPend.setFailRemoveKey(null);
    sPend.makeEl('clearSavedBtn').click();
    assert.equal(sPend.store.get('vn-import-parcel.state.v2'), siblingNewV2, 'P1-02: pendingClear retry must NEVER delete sibling tab new V2');
  }

  // 13. P1-05: Stale URL hash cleared on edit & webAppCanReload() returns false on invalid state or stale hash
  {
    const sHash = bootApp({ initialHash: '#preset=default' });
    assert.equal(sHash.winObj.webAppCanReload(), true);
    sHash.makeEl('presetApparelBtn').click();
    assert.ok(sHash.replaceCalls.length >= 1, 'P1-05: editing state must clear stale URL hash via history.replaceState');
    assert.equal(sHash.ctx.location.hash, '');
    // Force stale hash back on saved state -> webAppCanReload() must return false!
    sHash.makeEl('saveLocalBtn').click();
    assert.equal(sHash.winObj.webAppCanReload(), true);
    sHash.ctx.location.hash = '#preset=default';
    assert.equal(sHash.winObj.webAppCanReload(), false, 'P1-05: webAppCanReload() must return false when location.hash disagrees with current state');
    // Invalid state -> webAppCanReload() must return false
    sHash.ctx.location.hash = '';
    sHash.makeEl('fobVndIn').value = '0';
    sHash.makeEl('fobVndIn').dispatch('input');
    sHash.makeEl('freightVndIn').value = '0';
    sHash.makeEl('freightVndIn').dispatch('input');
    assert.equal(sHash.winObj.webAppCanReload(), false, 'P1-05: webAppCanReload() must return false when calculation is invalid');
  }

  // 14. P2-02: Missing STORAGE_V2_KEY while OPTIN_KEY === '1' triggers corrupt/recovery banner
  {
    const sMissingV2 = bootApp({
      initialStorage: {
        'vn-import-parcel.storageOptIn': '1',
        'vn-import-parcel.storageOptInGen': 'gen-1'
      }
    });
    assert.equal(sMissingV2.makeEl('heroTotalOut').textContent, '—', 'P2-02: missing V2 with OPTIN=1 must retract & show recovery banner');
    assert.equal(sMissingV2.makeEl('storageBanner').hidden, false);
  }

  // 15. P1-03: sw.js isCacheComplete verifies every asset in ASSETS before short-circuiting
  {
    const swListeners = new Map();
    let addAllCalls = 0;
    const swCtx = {
      RELEASE: 'v001',
      importScripts: () => {},
      self: {
        location: { origin: 'https://peterkuo.github.io' },
        skipWaiting: () => Promise.resolve(),
        clients: { claim: () => Promise.resolve() },
        addEventListener: (ev, fn) => swListeners.set(ev, fn)
      },
      caches: {
        open: async () => ({
          // Partial cache: only './' exists, other assets missing -> must NOT short-circuit!
          match: async asset => (asset === './' ? { ok: true } : undefined),
          addAll: async () => { addAllCalls++; }
        }),
        keys: async () => [],
        delete: async () => true
      },
      fetch: async () => ({ ok: true, text: async () => "const RELEASE = 'v002';\n" }),
      URL, Number, Promise
    };
    runInNewContext(read('sw.js'), swCtx);
    let posted = null;
    let msgPromise = null;
    swListeners.get('message')({
      data: 'check-and-update',
      ports: [{ postMessage: v => { posted = v; } }],
      waitUntil: p => { msgPromise = p; }
    });
    await msgPromise;
    assert.equal(addAllCalls, 1, 'P1-03: partial cache must re-prime via addAll');
    assert.equal(posted, 2);
  }
});
