'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof VnImportParcelCalc !== 'undefined' ? VnImportParcelCalc : null);
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

if (!calcMod || !CK) {
  throw new Error('VnImportParcelCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
}

const {
  VALID_SHIPMENT_TYPES,
  VALID_VAT_CATEGORIES,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  getVietnamTodayIso,
  isLawReviewDue,
  fmtVnd,
  fmtBpsPct,
  formatVndForInput,
  formatBpsForInput,
  parseVndStrict,
  parseRateBpsStrict,
  encodeScenarioHash,
  parseScenarioHashStatus,
  computeVnImportParcel,
  evaluateRuntimeWithDrafts
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const OPTIN_KEY = 'vn-import-parcel.storageOptIn';
  const OPTIN_GEN_KEY = 'vn-import-parcel.storageOptInGen';
  const STORAGE_V2_KEY = 'vn-import-parcel.state.v2';
  const STORAGE_V1_KEY = 'vn-import-parcel.state.v1';
  const STORAGE_MIRROR_KEY = 'vn-import-parcel.state.v2.mirror';
  const LANG_KEY = 'vn-import-parcel.language';

  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'barCifVal', 'barDutyVal', 'barSctVal', 'barVatVal',
    'landedOut', 'landedSub',
    'dutyOut', 'dutySub',
    'vatOut', 'vatSub',
    'feeOut', 'feeSub',
    'rowCifOut', 'rowRawDutyOut', 'rowSctBaseOut', 'rowSctOut', 'rowVatBaseOut', 'rowFeeOut',
    'traceRuleVal'
  ]);

  // Strict V2 schema: enum + int types only.
  const stateSchema = CK.createStrictStateSchema({
    shipmentType: { type: 'enum', options: [...VALID_SHIPMENT_TYPES], default: DEFAULT_STATE.shipmentType },
    fobVnd: { type: 'int', min: 0, max: 100000000000, default: DEFAULT_STATE.fobVnd, v2String: true },
    freightVnd: { type: 'int', min: 0, max: 50000000000, default: DEFAULT_STATE.freightVnd, v2String: true },
    insuranceVnd: { type: 'int', min: 0, max: 50000000000, default: DEFAULT_STATE.insuranceVnd, v2String: true },
    importDutyRateBps: { type: 'int', min: 0, max: 15000, default: DEFAULT_STATE.importDutyRateBps, v2String: true },
    sctRateBps: { type: 'int', min: 0, max: 15000, default: DEFAULT_STATE.sctRateBps, v2String: true },
    vatCategory: { type: 'enum', options: [...VALID_VAT_CATEGORIES], default: DEFAULT_STATE.vatCategory }
  });

  // Strict V2 storage validator: explicitly rejects {} and any missing/extra/invalid fields.
  function validateV2StorageStrict(parsed) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
    const keys = Object.keys(parsed);
    if (keys.length === 0) return false;
    for (const k of Object.keys(DEFAULT_STATE)) {
      if (!Object.prototype.hasOwnProperty.call(parsed, k)) return false;
    }
    return stateSchema.isValidV2(parsed);
  }

  let currentLang = typeof detectLanguage === 'function'
    ? detectLanguage(typeof navigator !== 'undefined' ? (navigator.languages || [navigator.language]) : ['vi'])
    : 'vi';
  let storageOptIn = false;
  let optInGen = null;
  let lastKnownV2Raw = null;
  let pendingClear = false;
  let clearedV2DuringPendingClear = false;
  let storageCorruptError = false;
  let corruptSeenGen = null;
  let storageBannerMode = 'none';
  let shareIncludeScenario = false;
  let state = { ...DEFAULT_STATE };
  let drafts = {};
  let editingDomId = null;
  let activeHashError = null;
  let lastValidResult = null;
  let lastErrorField = null;
  let toastUndoSnapshot = null;
  let toastTimer = null;
  let midnightTimer = null;
  let lastEvaluatedDate = null;
  let printDetailsState = null;

  function todayEvaluationDate() {
    return getVietnamTodayIso(new Date());
  }

  function t(key) {
    const dict = (typeof messages !== 'undefined' && (messages[currentLang] || messages.vi)) || {};
    const fallback = (typeof messages !== 'undefined' && messages.en) || {};
    return dict[key] ?? fallback[key] ?? '';
  }

  function applyLocaleTexts() {
    document.documentElement.lang = currentLang;
    for (const node of document.querySelectorAll('[data-text]')) {
      const k = node.getAttribute('data-text');
      if (k) node.textContent = t(k);
    }
    for (const node of document.querySelectorAll('[data-aria-label]')) {
      const k = node.getAttribute('data-aria-label');
      if (k) node.setAttribute('aria-label', t(k));
    }
    if (storageBannerMode !== 'none') updateStorageBanner(storageBannerMode);
  }

  function safeGetStorageItem(key) {
    try {
      return { ok: true, value: localStorage.getItem(key) };
    } catch {
      return { ok: false, value: null };
    }
  }

  function newGenToken() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const b = new Uint8Array(16);
      crypto.getRandomValues(b);
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      const hex = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    return '00000000-0000-4000-8000-000000000000';
  }

  function updateStorageBanner(mode) {
    storageBannerMode = mode;
    const banner = el('storageBanner');
    const txt = el('storageBannerText');
    const btn = el('recoverStorageBtn');
    if (!banner) return;
    if (mode === 'none') {
      banner.hidden = true;
      return;
    }
    if (mode === 'corrupt') {
      if (txt) txt.textContent = t('storageRecoveryMsg');
      if (btn) btn.textContent = t('storageRecoverBtn');
      banner.hidden = false;
    } else if (mode === 'conflict') {
      if (txt) txt.textContent = t('storageConflictMsg');
      if (btn) btn.textContent = t('storageDismissBtn');
      banner.hidden = false;
    }
  }

  // Fail-Fast clearAllAppStorageDetailed(): delete data keys FIRST; if ANY fails, return immediately without touching OPTIN_KEY / OPTIN_GEN_KEY.
  function clearAllAppStorageDetailed() {
    let v2Cleared = false;
    for (const k of [STORAGE_V2_KEY, STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY]) {
      try {
        localStorage.removeItem(k);
        if (k === STORAGE_V2_KEY) v2Cleared = true;
      } catch {
        return { ok: false, v2Cleared };
      }
    }
    for (const k of [OPTIN_KEY, OPTIN_GEN_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        return { ok: false, v2Cleared };
      }
    }
    return { ok: true, v2Cleared };
  }

  function clearAllAppStorage() {
    return clearAllAppStorageDetailed().ok;
  }

  function createGatedAdapter(ctrlGen) {
    return {
      writeV2(v2Obj) {
        if (!ctrlGen || pendingClear) return { ok: false, reason: 'write-blocked' };
        const liveOptRes = safeGetStorageItem(OPTIN_KEY);
        const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
        if (!liveOptRes.ok || !liveGenRes.ok) {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (liveOptRes.value !== '1' || liveGenRes.value !== ctrlGen) {
          return { ok: false, reason: 'stale-gen' };
        }
        const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
        if (!liveV2Res.ok) {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (lastKnownV2Raw !== null && liveV2Res.value !== lastKnownV2Raw) {
          return { ok: false, reason: 'stale-v2-conflict' };
        }
        try {
          const serialized = JSON.stringify(v2Obj);
          localStorage.setItem(STORAGE_V2_KEY, serialized);
          lastKnownV2Raw = serialized;
          return { ok: true, reason: null };
        } catch (err) {
          return { ok: false, reason: 'quota-error', err };
        }
      }
    };
  }

  let historyStack = null;

  function syncUndoButtons() {
    if (!historyStack) return;
    if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
    if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
  }

  function clearAllHistory(cleanState = state) {
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    if (historyStack) historyStack.clear({ state: { ...cleanState }, drafts: {} });
    syncUndoButtons();
  }

  function handleCrossTabRevoke() {
    storageOptIn = false;
    optInGen = null;
    lastKnownV2Raw = null;
    pendingClear = false;
    clearedV2DuringPendingClear = false;
    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
    clearAllHistory(state);
    updateStorageBanner('conflict');
  }

  function canWriteStorageNow() {
    return Boolean(
      storageOptIn &&
      optInGen &&
      !pendingClear &&
      lastValidResult &&
      lastValidResult.ok &&
      !activeHashError &&
      !storageCorruptError &&
      Object.keys(drafts).length === 0
    );
  }

  function saveStateIfOptIn() {
    if (!canWriteStorageNow()) return true;
    const adapter = createGatedAdapter(optInGen);
    const res = adapter.writeV2(stateSchema.runtimeToV2(state));
    if (!res.ok && (res.reason === 'stale-gen' || res.reason === 'stale-v2-conflict')) {
      handleCrossTabRevoke();
      return false;
    }
    if (!res.ok) {
      storageOptIn = false;
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      showToast(t('toastSaveFailed'));
      return false;
    }
    return true;
  }

  function loadInitialStorageAndHash() {
    const optRes = safeGetStorageItem(OPTIN_KEY);
    if (!optRes.ok) {
      storageCorruptError = true;
      corruptSeenGen = null;
      updateStorageBanner('corrupt');
    } else if (optRes.value === '1') {
      const genRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const bootGen = genRes.ok ? genRes.value : null;
      storageOptIn = true;
      optInGen = bootGen || newGenToken();

      const langRes = safeGetStorageItem(LANG_KEY);
      if (langRes.ok && (langRes.value === 'vi' || langRes.value === 'en')) {
        currentLang = langRes.value;
      }

      const rawRes = safeGetStorageItem(STORAGE_V2_KEY);
      if (!rawRes.ok || rawRes.value === null) {
        // P2-02: Missing V2 while OPTIN_KEY === '1' routes into corrupt/recovery banner (never silently defaults with Save Locally ON).
        storageCorruptError = true;
        corruptSeenGen = bootGen;
        updateStorageBanner('corrupt');
      } else {
        try {
          const parsed = JSON.parse(rawRes.value);
          if (validateV2StorageStrict(parsed)) {
            const candidate = { ...stateSchema.v2ToRuntime(parsed) };
            if (computeVnImportParcel(candidate, { evaluationDate: '2026-06-15' }).ok) {
              state = candidate;
              lastKnownV2Raw = rawRes.value;
            } else {
              storageCorruptError = true;
              corruptSeenGen = bootGen;
              updateStorageBanner('corrupt');
            }
          } else {
            storageCorruptError = true;
            corruptSeenGen = bootGen;
            updateStorageBanner('corrupt');
          }
        } catch {
          storageCorruptError = true;
          corruptSeenGen = bootGen;
          updateStorageBanner('corrupt');
        }
      }
    }

    // Invalid hash loads DEFAULT_STATE without touching or leaking saved V2 data.
    const initHash = parseScenarioHashStatus(location.hash);
    if (initHash.status === 'invalid') {
      activeHashError = initHash.reason || 'invalid-hash';
      state = { ...DEFAULT_STATE };
    } else if (initHash.status === 'valid' && initHash.state) {
      state = { ...initHash.state };
    }
  }

  loadInitialStorageAndHash();

  historyStack = CK.createHistoryStack({
    limit: 50,
    initial: { state: { ...state }, drafts: {} }
  });

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const uBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = String(msg ?? '');
    if (uBtn) uBtn.hidden = !withUndo;
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, 3000);
  }

  function clearUrlHashIfSafe() {
    if (typeof location !== 'undefined' && location.protocol !== 'file:' && location.hash &&
        typeof history !== 'undefined' && typeof history.replaceState === 'function') {
      try { history.replaceState(null, '', location.pathname + location.search); } catch {}
    }
  }

  function clearHashErrorOnUserAction() {
    if (activeHashError) {
      activeHashError = null;
      clearUrlHashIfSafe();
    }
  }

  const PRESET_BTN_MAP = [
    ['lowValueExpress', 'presetLowValueBtn'],
    ['laptopIt8Pct', 'presetLaptopBtn'],
    ['apparelCascade', 'presetApparelBtn'],
    ['spiritsFullCascade', 'presetSpiritsBtn']
  ];

  function statesMatch(a, b) {
    for (const k of Object.keys(DEFAULT_STATE)) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  // Tell site.js whether auto-reload after update is safe (false on invalid state, unsaved dirty state, pendingClear, or stale URL hash).
  if (typeof window !== 'undefined') {
    window.webAppCanReload = () => {
      if (!lastValidResult || !lastValidResult.ok) return false;
      if (Object.keys(drafts).length > 0) return false;
      if (pendingClear || storageCorruptError) return false;
      if (!storageOptIn && !statesMatch(state, DEFAULT_STATE)) return false;
      if (typeof location !== 'undefined' && location.hash) {
        const h = parseScenarioHashStatus(location.hash);
        if (h.status === 'invalid') return false;
        if (h.status === 'valid' && h.state && !statesMatch(h.state, state)) return false;
      }
      return true;
    };
  }

  const FIELD_TO_DOM = Object.freeze({
    shipmentType: 'shipmentTypeIn',
    fobVnd: 'fobVndIn',
    freightVnd: 'freightVndIn',
    insuranceVnd: 'insuranceVndIn',
    importDutyRatePct: 'importDutyRateIn',
    sctRatePct: 'sctRateIn',
    vatCategory: 'vatCategoryIn'
  });

  function syncControlsFromState() {
    const setSel = (id, v, fieldKey) => {
      const node = el(id);
      if (!node) return;
      node.value = String(v);
      const isBad = lastErrorField === fieldKey;
      node.classList.toggle('is-invalid', isBad);
      node.setAttribute('aria-invalid', isBad ? 'true' : 'false');
    };
    setSel('shipmentTypeIn', state.shipmentType, 'shipmentType');
    setSel('vatCategoryIn', state.vatCategory, 'vatCategory');

    const syncInput = (domId, draftKey, formattedVal) => {
      const inp = el(domId);
      if (!inp) return;
      const isBadDraft = Object.prototype.hasOwnProperty.call(drafts, draftKey);
      const isBadField = isBadDraft || lastErrorField === draftKey;
      if (editingDomId !== domId && !isBadDraft) {
        inp.value = formattedVal;
      }
      inp.classList.toggle('is-invalid', isBadField);
      inp.setAttribute('aria-invalid', isBadField ? 'true' : 'false');
    };

    syncInput('fobVndIn', 'fobVnd', formatVndForInput(state.fobVnd));
    syncInput('freightVndIn', 'freightVnd', formatVndForInput(state.freightVnd));
    syncInput('insuranceVndIn', 'insuranceVnd', formatVndForInput(state.insuranceVnd));
    syncInput('importDutyRateIn', 'importDutyRatePct', formatBpsForInput(state.importDutyRateBps));
    syncInput('sctRateIn', 'sctRatePct', formatBpsForInput(state.sctRateBps));

    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
    if (el('shareIncludeScenarioBtn')) el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
  }

  function setRetracted(message, errorField = null) {
    lastValidResult = null;
    lastErrorField = errorField;
    syncControlsFromState();
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = t('statusInvalid');
      pill.dataset.status = 'error';
    }
    for (const id of ['barCifFill', 'barDutyFill', 'barSctFill', 'barVatFill']) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.hidden = false;
    }
    const inMsgEl = el('inputValidationMsg');
    if (inMsgEl) {
      inMsgEl.textContent = message;
      inMsgEl.hidden = false;
    }
    if (el('policyNotice')) el('policyNotice').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function errorMessageForReason(reason) {
    switch (reason) {
      case 'cif-must-be-positive': return t('errCifZero');
      case 'sct-requires-standard-10-vat': return t('errSctVat');
      case 'sct-with-duty-exempt-unsupported': return t('errSctDutyExempt');
      case 'out-of-effective-window':
      case 'no-matching-rule-set':
      case 'date-outside-all-rulesets': return t('errOutOfWindow');
      default: return t('errInvalidInput');
    }
  }

  function render() {
    lastErrorField = null;
    syncControlsFromState();

    try {
      if (el('lawReview')) el('lawReview').hidden = !isLawReviewDue(new Date());
    } catch { /* ignore */ }

    if (storageCorruptError) {
      setRetracted(t('errCorruptStorage'));
      return false;
    }
    if (activeHashError) {
      setRetracted(t('errInvalidHash'));
      return false;
    }

    const liveDate = todayEvaluationDate();
    lastEvaluatedDate = liveDate;
    const res = evaluateRuntimeWithDrafts(state, drafts, { evaluationDate: liveDate });
    if (!res.ok || !res.actionsAllowed) {
      setRetracted(errorMessageForReason(res.reason), res.errorField || null);
      return false;
    }

    lastValidResult = res;
    if (el('validationMsg')) el('validationMsg').hidden = true;
    if (el('inputValidationMsg')) el('inputValidationMsg').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    const f = v => fmtVnd(v, currentLang);
    const p = bps => fmtBpsPct(bps, currentLang);

    if (el('heroTotalOut')) el('heroTotalOut').textContent = f(res.totalGovernmentChargesVnd);
    if (el('heroSubOut')) {
      el('heroSubOut').textContent = currentLang === 'vi'
        ? `Thuế suất thực tế ${p(res.effectiveTaxRateBps)} trên CIF · Tổng nhận hàng ${f(res.totalLandedCostVnd)}`
        : `Effective tax ${p(res.effectiveTaxRateBps)} of CIF · Total landed ${f(res.totalLandedCostVnd)}`;
    }

    const pill = el('statusPill');
    if (pill) {
      if (state.vatCategory === 'non_taxable_art5') {
        pill.textContent = res.importDutyExempt ? t('statusArt5Exempt') : t('statusArt5Taxable');
        pill.dataset.status = res.importDutyExempt ? 'ok' : 'info';
      } else if (res.importDutyExempt) {
        pill.textContent = state.shipmentType === 'express_postal' ? t('statusExpressExempt') : t('statusGeneralExempt');
        pill.dataset.status = 'ok';
      } else if (res.sctVnd > 0) {
        pill.textContent = t('statusFullCascade');
        pill.dataset.status = 'warn';
      } else {
        pill.textContent = t('statusTaxable');
        pill.dataset.status = 'info';
      }
    }

    const vatPlusFee = res.vatVnd + res.customsFeeVnd;
    const maxBar = Math.max(res.customsValueVnd, res.importDutyVnd, res.sctVnd, vatPlusFee, 1);
    const pct = v => `${Math.min(100, Math.round((v / maxBar) * 100))}%`;
    if (el('barCifFill')) el('barCifFill').style.width = pct(res.customsValueVnd);
    if (el('barDutyFill')) el('barDutyFill').style.width = pct(res.importDutyVnd);
    if (el('barSctFill')) el('barSctFill').style.width = pct(res.sctVnd);
    if (el('barVatFill')) el('barVatFill').style.width = pct(vatPlusFee);

    if (el('barCifVal')) el('barCifVal').textContent = f(res.customsValueVnd);
    if (el('barDutyVal')) el('barDutyVal').textContent = f(res.importDutyVnd);
    if (el('barSctVal')) el('barSctVal').textContent = f(res.sctVnd);
    if (el('barVatVal')) el('barVatVal').textContent = f(vatPlusFee);

    if (el('landedOut')) el('landedOut').textContent = f(res.totalLandedCostVnd);
    if (el('landedSub')) el('landedSub').textContent = `CIF: ${f(res.customsValueVnd)}`;

    if (el('dutyOut')) el('dutyOut').textContent = f(res.importDutyVnd);
    if (el('dutySub')) {
      el('dutySub').textContent = res.importDutyExempt
        ? (currentLang === 'vi' ? `Miễn Đ.29: ${f(res.importDutySavedVnd)}` : `Art. 29 saved: ${f(res.importDutySavedVnd)}`)
        : `${p(state.importDutyRateBps)} × CIF`;
    }

    if (el('vatOut')) el('vatOut').textContent = f(res.vatVnd);
    if (el('vatSub')) {
      el('vatSub').textContent = state.vatCategory === 'non_taxable_art5'
        ? (currentLang === 'vi' ? 'Không chịu thuế (Đ.5)' : 'Non-taxable (Art. 5)')
        : `${p(res.vatRateBps)} × ${f(res.vatTaxableBaseVnd)}`;
    }

    if (el('feeOut')) el('feeOut').textContent = f(res.customsFeeVnd);
    if (el('feeSub')) {
      el('feeSub').textContent = currentLang === 'vi'
        ? `TTĐB: ${f(res.sctVnd)}`
        : `SCT: ${f(res.sctVnd)}`;
    }

    if (el('rowCifOut')) el('rowCifOut').textContent = f(res.customsValueVnd);
    if (el('rowRawDutyOut')) {
      el('rowRawDutyOut').textContent = res.importDutyExempt
        ? `${f(res.rawImportDutyVnd)} (${currentLang === 'vi' ? 'Miễn' : 'Exempt'})`
        : f(res.importDutyVnd);
    }
    if (el('rowSctBaseOut')) el('rowSctBaseOut').textContent = f(res.sctTaxableBaseVnd);
    if (el('rowSctOut')) el('rowSctOut').textContent = f(res.sctVnd);
    if (el('rowVatBaseOut')) el('rowVatBaseOut').textContent = f(res.vatTaxableBaseVnd);
    if (el('rowFeeOut')) el('rowFeeOut').textContent = f(res.customsFeeVnd);
    if (el('traceRuleVal')) el('traceRuleVal').textContent = `${res.ruleSetId} (${liveDate})`;

    const pNotice = el('policyNotice');
    if (pNotice) {
      if (state.vatCategory === 'non_taxable_art5') {
        pNotice.textContent = t('policyNoticeArt5');
        pNotice.hidden = false;
      } else if (res.importDutyExempt) {
        pNotice.textContent = t('policyNoticeExempt');
        pNotice.hidden = false;
      } else {
        pNotice.textContent = t('policyNoticeTaxable');
        pNotice.hidden = false;
      }
    }
    return true;
  }

  function commitState(nextState, { pushHistory = true } = {}) {
    clearUrlHashIfSafe();
    state = { ...nextState };
    if (pushHistory && historyStack) {
      historyStack.push({ state: { ...state }, drafts: { ...drafts } });
      syncUndoButtons();
    }
    const ok = render();
    if (ok) saveStateIfOptIn();
    return ok;
  }

  const bindSelect = (domId, key) => {
    el(domId)?.addEventListener('change', e => {
      clearHashErrorOnUserAction();
      commitState({ ...state, [key]: e.target.value });
    });
  };
  bindSelect('shipmentTypeIn', 'shipmentType');
  bindSelect('vatCategoryIn', 'vatCategory');

  const bindVnd = (domId, stateKey, maxVnd) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, stateKey)) {
        inp.value = formatVndForInput(state[stateKey]);
      }
    });
    inp.addEventListener('input', () => {
      clearHashErrorOnUserAction();
      const raw = inp.value;
      const parsed = parseVndStrict(raw, maxVnd);
      if (parsed.ok) {
        delete drafts[stateKey];
        commitState({ ...state, [stateKey]: parsed.value });
      } else {
        drafts[stateKey] = raw;
        render();
      }
    });
  };

  bindVnd('fobVndIn', 'fobVnd', 100000000000);
  bindVnd('freightVndIn', 'freightVnd', 50000000000);
  bindVnd('insuranceVndIn', 'insuranceVnd', 50000000000);

  const bindRate = (domId, draftKey, bpsKey, maxBps) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatBpsForInput(state[bpsKey]);
      }
    });
    inp.addEventListener('input', () => {
      clearHashErrorOnUserAction();
      const raw = inp.value;
      const parsed = parseRateBpsStrict(raw, maxBps, { allowViComma: true });
      if (parsed.ok) {
        delete drafts[draftKey];
        commitState({ ...state, [bpsKey]: parsed.bps });
      } else {
        drafts[draftKey] = raw;
        render();
      }
    });
  };

  bindRate('importDutyRateIn', 'importDutyRatePct', 'importDutyRateBps', 15000);
  bindRate('sctRateIn', 'sctRatePct', 'sctRateBps', 15000);

  for (const [presetKey, btnId] of PRESET_BTN_MAP) {
    el(btnId)?.addEventListener('click', () => {
      clearHashErrorOnUserAction();
      drafts = {};
      editingDomId = null;
      commitState({ ...SCENARIO_PRESETS[presetKey] });
    });
  }

  function performReset() {
    clearHashErrorOnUserAction();
    clearUrlHashIfSafe();
    toastUndoSnapshot = { state: { ...state }, drafts: { ...drafts } };
    drafts = {};
    editingDomId = null;
    state = { ...DEFAULT_STATE };
    if (historyStack) {
      historyStack.push({ state: { ...state }, drafts: {} });
      syncUndoButtons();
    }
    const ok = render();
    const savedOk = ok ? saveStateIfOptIn() : true;
    if (savedOk) showToast(t('toastReset'), { withUndo: true });
  }
  el('resetBtn')?.addEventListener('click', performReset);
  el('errorReset')?.addEventListener('click', () => {
    if (el('errorBanner')) el('errorBanner').hidden = true;
    performReset();
  });

  // Undo/Redo clears stale invalid drafts & editingDomId.
  el('undoBtn')?.addEventListener('click', () => {
    if (!toastUndoSnapshot) return;
    state = { ...toastUndoSnapshot.state };
    drafts = {};
    editingDomId = null;
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    render();
    saveStateIfOptIn();
  });

  el('undoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canUndo()) return;
    const prev = historyStack.undo();
    if (prev) {
      state = { ...prev.state };
      drafts = {};
      editingDomId = null;
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('redoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canRedo()) return;
    const next = historyStack.redo();
    if (next) {
      state = { ...next.state };
      drafts = {};
      editingDomId = null;
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('langToggleBtn')?.addEventListener('click', () => {
    currentLang = currentLang === 'vi' ? 'en' : 'vi';
    applyLocaleTexts();
    render();
    if (canWriteStorageNow()) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
      if (liveOptRes.ok && liveGenRes.ok && liveV2Res.ok &&
          liveOptRes.value === '1' && liveGenRes.value === optInGen &&
          (lastKnownV2Raw === null || liveV2Res.value === lastKnownV2Raw)) {
        try { localStorage.setItem(LANG_KEY, currentLang); } catch { /* ignore */ }
      }
    }
  });

  const tabBtns = [...document.querySelectorAll('.tab-btn')];
  function activateTab(btn, { focus = false } = {}) {
    const tab = btn.dataset.tab || 'result';
    const grid = document.querySelector('.workbench-grid');
    if (grid) grid.dataset.activeTab = tab;
    for (const b of tabBtns) {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
      b.setAttribute('tabindex', active ? '0' : '-1');
    }
    if (focus && typeof btn.focus === 'function') btn.focus();
  }
  for (let i = 0; i < tabBtns.length; i++) {
    const btn = tabBtns[i];
    btn.addEventListener('click', () => activateTab(btn));
    btn.addEventListener('keydown', e => {
      if (!tabBtns.length) return;
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (i + 1) % tabBtns.length;
      else if (e.key === 'ArrowLeft') nextIdx = (i - 1 + tabBtns.length) % tabBtns.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabBtns.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        activateTab(tabBtns[nextIdx], { focus: true });
      }
    });
  }

  function ensureFreshValidResult() {
    const ok = render();
    return ok && lastValidResult && lastValidResult.ok && lastValidResult.actionsAllowed ? lastValidResult : null;
  }

  function buildSummaryText(r) {
    const f = v => fmtVnd(v, currentLang);
    const p = bps => fmtBpsPct(bps, currentLang);
    const rulePrefix = currentLang === 'vi' ? 'Quy tắc' : 'Rule';
    const dutyLine = r.importDutyExempt
      ? `${t('kpiDutyLabel')}: ${f(0)} (${currentLang === 'vi' ? `Miễn Đ.29: ${f(r.importDutySavedVnd)}` : `Art. 29 exempt: ${f(r.importDutySavedVnd)}`})`
      : `${t('kpiDutyLabel')}: ${f(r.importDutyVnd)} (${p(state.importDutyRateBps)})`;
    return [
      `${t('appTitle')} (2026 · VN)`,
      `${rulePrefix}: ${r.ruleSetId} (${r.evaluationDate})`,
      `${t('rowCifLabel')}: ${f(r.customsValueVnd)}`,
      dutyLine,
      `${t('rowSctLabel')}: ${f(r.sctVnd)} (${p(state.sctRateBps)})`,
      `${t('kpiVatLabel')}: ${f(r.vatVnd)} (${p(r.vatRateBps)})`,
      `${t('kpiFeeLabel')}: ${f(r.customsFeeVnd)}`,
      `${t('heroLabel')}: ${f(r.totalGovernmentChargesVnd)}`,
      `${t('kpiLandedLabel')}: ${f(r.totalLandedCostVnd)}`
    ].join('\n');
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch { /* fallback */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  el('copySummaryBtn')?.addEventListener('click', async () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const ok = await copyText(buildSummaryText(r));
    showToast(ok ? t('copied') : t('shareFailed'));
  });

  el('exportCsvBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const rows = [
      ['Metric', 'Value_VND', 'RuleSet', 'EvaluationDate'],
      ['Shipment_Type', state.shipmentType, r.ruleSetId, r.evaluationDate],
      ['Customs_Value_CIF', formatVndForInput(r.customsValueVnd), r.ruleSetId, r.evaluationDate],
      ['Raw_Import_Duty', formatVndForInput(r.rawImportDutyVnd), r.ruleSetId, r.evaluationDate],
      ['Import_Duty_Exempt', r.importDutyExempt ? 'true' : 'false', r.ruleSetId, r.evaluationDate],
      ['Import_Duty_Payable', formatVndForInput(r.importDutyVnd), r.ruleSetId, r.evaluationDate],
      ['SCT_Taxable_Base', formatVndForInput(r.sctTaxableBaseVnd), r.ruleSetId, r.evaluationDate],
      ['SCT_Payable', formatVndForInput(r.sctVnd), r.ruleSetId, r.evaluationDate],
      ['VAT_Taxable_Base', formatVndForInput(r.vatTaxableBaseVnd), r.ruleSetId, r.evaluationDate],
      ['VAT_Rate_Pct', formatBpsForInput(r.vatRateBps), r.ruleSetId, r.evaluationDate],
      ['VAT_Payable', formatVndForInput(r.vatVnd), r.ruleSetId, r.evaluationDate],
      ['Customs_Fee_Circular_86_2025', formatVndForInput(r.customsFeeVnd), r.ruleSetId, r.evaluationDate],
      ['Total_Taxes', formatVndForInput(r.totalTaxesVnd), r.ruleSetId, r.evaluationDate],
      ['Total_Government_Charges', formatVndForInput(r.totalGovernmentChargesVnd), r.ruleSetId, r.evaluationDate],
      ['Total_Landed_Cost', formatVndForInput(r.totalLandedCostVnd), r.ruleSetId, r.evaluationDate]
    ];
    const csv = CK.serializeCsvWithBom(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vn-import-parcel-2026-${r.evaluationDate}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('csvDownloaded'));
  });

  el('printBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    window.print();
  });

  el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
    shareIncludeScenario = !shareIncludeScenario;
    el('shareIncludeScenarioBtn')?.setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
  });

  // Canonical HTTPS share URL on file://; AbortError returns silently with 0 clipboard writes.
  async function handleShare(withScenario) {
    const r = ensureFreshValidResult();
    if (!r) return;
    const base = (typeof location !== 'undefined' && location.protocol === 'file:')
      ? 'https://peterkuo.github.io/vn-import-parcel/'
      : `${location.origin}${location.pathname}${location.search}`;
    const url = withScenario ? `${base}${encodeScenarioHash(state)}` : base;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: t('appTitle'), url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyText(url);
    showToast(ok ? t('shareCopied') : t('shareFailed'));
  }

  el('shareBtn')?.addEventListener('click', () => handleShare(shareIncludeScenario));
  el('share')?.addEventListener('click', () => handleShare(false));

  const helpDialog = el('helpDialog');
  el('help')?.addEventListener('click', () => {
    if (helpDialog && typeof helpDialog.showModal === 'function') helpDialog.showModal();
  });
  el('closeHelpBtn')?.addEventListener('click', () => helpDialog?.close());

  // Opt-in / Opt-out with 2-phase commit OPTIN_KEY, fail-fast clearAllAppStorage, pendingClear write-block, & lastKnownV2Raw conflict check.
  el('saveLocalBtn')?.addEventListener('click', () => {
    if (storageOptIn) {
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
      if (!liveGenRes.ok || !liveV2Res.ok) {
        showToast(t('toastClearFailed'));
        return;
      }
      const canDelete = !liveGenRes.value || (optInGen !== null && liveGenRes.value === optInGen);
      if (!canDelete || (lastKnownV2Raw !== null && liveV2Res.value !== lastKnownV2Raw)) {
        handleCrossTabRevoke();
        return;
      }
      const clearRes = clearAllAppStorageDetailed();
      if (!clearRes.ok) {
        storageOptIn = false;
        pendingClear = true;
        clearedV2DuringPendingClear = clearedV2DuringPendingClear || clearRes.v2Cleared;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        updateStorageBanner('conflict');
        showToast(t('toastClearFailed'));
        return;
      }
      storageOptIn = false;
      optInGen = null;
      lastKnownV2Raw = null;
      pendingClear = false;
      clearedV2DuringPendingClear = false;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      updateStorageBanner('none');
      showToast(t('toastSavedClear'));
      return;
    }

    if (pendingClear) {
      showToast(t('toastClearFailed'));
      return;
    }

    const fresh = ensureFreshValidResult();
    if (!fresh || Object.keys(drafts).length > 0 || activeHashError || storageCorruptError) {
      showToast(t('errInvalidInput'));
      return;
    }

    const liveOptRes = safeGetStorageItem(OPTIN_KEY);
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    if (!liveOptRes.ok || !liveGenRes.ok) {
      showToast(t('toastQuotaFail'));
      return;
    }
    if (liveOptRes.value === '1' && liveGenRes.value && liveGenRes.value !== optInGen) {
      handleCrossTabRevoke();
      return;
    }

    // Owned retry: check STORAGE_V2_KEY read & drift, preserve prevStateRaw on LANG_KEY failure.
    const isOwnedRetry = optInGen !== null && liveOptRes.value === '1' && liveGenRes.value === optInGen;
    if (isOwnedRetry) {
      const prevStateRes = safeGetStorageItem(STORAGE_V2_KEY);
      if (!prevStateRes.ok) {
        showToast(t('toastClearFailed'));
        return;
      }
      if (lastKnownV2Raw !== null && prevStateRes.value !== lastKnownV2Raw) {
        handleCrossTabRevoke();
        return;
      }
      const prevStateRaw = prevStateRes.value;
      const nextRaw = JSON.stringify(stateSchema.runtimeToV2(state));
      let wroteV2 = false;
      try {
        localStorage.setItem(STORAGE_V2_KEY, nextRaw);
        wroteV2 = true;
        localStorage.setItem(LANG_KEY, currentLang);
        lastKnownV2Raw = nextRaw;
        storageOptIn = true;
        clearedV2DuringPendingClear = false;
        clearUrlHashIfSafe();
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
        updateStorageBanner('none');
      } catch {
        if (wroteV2) {
          try {
            if (prevStateRaw !== null) localStorage.setItem(STORAGE_V2_KEY, prevStateRaw);
            else localStorage.removeItem(STORAGE_V2_KEY);
          } catch { /* ignore */ }
        }
        storageOptIn = false;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        showToast(t('toastQuotaFail'));
      }
      return;
    }

    // 2-phase commit: write OPTIN_GEN_KEY + payload keys FIRST, commit OPTIN_KEY = '1' LAST.
    const nextGen = newGenToken();
    const nextRaw = JSON.stringify(stateSchema.runtimeToV2(state));
    try {
      localStorage.setItem(OPTIN_GEN_KEY, nextGen);
      localStorage.setItem(STORAGE_V2_KEY, nextRaw);
      localStorage.setItem(LANG_KEY, currentLang);
      localStorage.setItem(OPTIN_KEY, '1');
      lastKnownV2Raw = nextRaw;
      storageOptIn = true;
      optInGen = nextGen;
      pendingClear = false;
      clearedV2DuringPendingClear = false;
      clearUrlHashIfSafe();
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
      updateStorageBanner('none');
    } catch {
      const rbGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      let rollbackRes = { ok: false, v2Cleared: false };
      if (rbGenRes.ok && (rbGenRes.value === nextGen || rbGenRes.value === null)) {
        rollbackRes = clearAllAppStorageDetailed();
      }
      storageOptIn = false;
      optInGen = rollbackRes.ok ? null : nextGen;
      pendingClear = !rollbackRes.ok;
      clearedV2DuringPendingClear = !rollbackRes.ok && rollbackRes.v2Cleared;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      showToast(t('toastQuotaFail'));
    }
  });

  el('clearSavedBtn')?.addEventListener('click', () => {
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
    if (!liveGenRes.ok || !liveV2Res.ok) {
      showToast(t('toastClearFailed'));
      return;
    }
    const canDelete = !liveGenRes.value || (optInGen !== null && liveGenRes.value === optInGen);
    // P1-02: Never skip V2 snapshot check on pendingClear; only allow null if V2 was already cleared by our own failed clear.
    let v2Conflict = false;
    if (!storageCorruptError && lastKnownV2Raw !== null) {
      v2Conflict = clearedV2DuringPendingClear
        ? liveV2Res.value !== null
        : liveV2Res.value !== lastKnownV2Raw;
    }
    if (!canDelete || v2Conflict) {
      handleCrossTabRevoke();
      return;
    }
    const clearRes = clearAllAppStorageDetailed();
    if (!clearRes.ok) {
      pendingClear = true;
      clearedV2DuringPendingClear = clearedV2DuringPendingClear || clearRes.v2Cleared;
      storageOptIn = false;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      showToast(t('toastClearFailed'));
      return;
    }
    const wasCorrupt = storageCorruptError;
    storageOptIn = false;
    optInGen = null;
    lastKnownV2Raw = null;
    pendingClear = false;
    clearedV2DuringPendingClear = false;
    storageCorruptError = false;
    corruptSeenGen = null;
    el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
    updateStorageBanner('none');
    if (wasCorrupt) render();
    showToast(t('toastSavedClear'));
  });

  el('recoverStorageBtn')?.addEventListener('click', () => {
    if (storageBannerMode === 'conflict') {
      updateStorageBanner('none');
      return;
    }
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    if (!liveGenRes.ok) {
      showToast(t('toastClearFailed'));
      return;
    }
    const canDelete = !liveGenRes.value || (corruptSeenGen !== null && liveGenRes.value === corruptSeenGen);
    if (canDelete) {
      const deleted = clearAllAppStorage();
      if (!deleted) {
        pendingClear = true;
        showToast(t('toastClearFailed'));
        return;
      }
    }
    storageCorruptError = false;
    corruptSeenGen = null;
    storageOptIn = false;
    optInGen = null;
    lastKnownV2Raw = null;
    pendingClear = false;
    updateStorageBanner('none');
    render();
  });

  // P1-02: Listen to OPTIN_KEY, OPTIN_GEN_KEY, AND STORAGE_V2_KEY while storageOptIn || optInGen !== null || pendingClear.
  window.addEventListener('storage', e => {
    if (!e.key || e.key === OPTIN_KEY || e.key === OPTIN_GEN_KEY || e.key === STORAGE_V2_KEY) {
      if (!storageOptIn && optInGen === null && !pendingClear) return;
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
      const genMismatch = !liveOptRes.ok || !liveGenRes.ok || liveOptRes.value !== '1' || liveGenRes.value !== optInGen;
      const v2Mismatch = !liveV2Res.ok || (lastKnownV2Raw !== null && (
        clearedV2DuringPendingClear
          ? liveV2Res.value !== null
          : liveV2Res.value !== lastKnownV2Raw
      ));
      if (genMismatch || v2Mismatch) {
        handleCrossTabRevoke();
      }
    }
  });

  // Expand <details> on beforeprint, restore on afterprint.
  window.addEventListener('beforeprint', () => {
    printDetailsState = [];
    for (const d of document.querySelectorAll('details.sub-section')) {
      printDetailsState.push([d, Boolean(d.open)]);
      d.open = true;
    }
    render();
  });
  window.addEventListener('afterprint', () => {
    if (Array.isArray(printDetailsState)) {
      for (const [d, wasOpen] of printDetailsState) d.open = wasOpen;
      printDetailsState = null;
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') render();
  });
  window.addEventListener('focus', () => render());

  // Live Asia/Ho_Chi_Minh 60s date rollover watcher (cleared on pagehide, restarted on pageshow).
  function startDateRolloverWatcher() {
    clearInterval(midnightTimer);
    midnightTimer = setInterval(() => {
      const today = todayEvaluationDate();
      if (lastEvaluatedDate && today !== lastEvaluatedDate) {
        render();
      }
    }, 60000);
  }
  startDateRolloverWatcher();
  window.addEventListener('pagehide', () => {
    clearInterval(midnightTimer);
    midnightTimer = null;
  });
  window.addEventListener('pageshow', () => {
    startDateRolloverWatcher();
    const today = todayEvaluationDate();
    if (lastEvaluatedDate && today !== lastEvaluatedDate) {
      render();
    }
  });

  // Dynamic invalid hash preserves saved V2 & clears drafts/editingDomId/history.
  window.addEventListener('hashchange', () => {
    const h = parseScenarioHashStatus(location.hash);
    if (h.status === 'invalid') {
      activeHashError = h.reason || 'invalid-hash';
      drafts = {};
      editingDomId = null;
      state = { ...DEFAULT_STATE };
      clearAllHistory(state);
    } else if (h.status === 'valid' && h.state) {
      activeHashError = null;
      drafts = {};
      editingDomId = null;
      state = { ...h.state };
    } else {
      activeHashError = null;
    }
    render();
  });

  if (el('version') && typeof RELEASE !== 'undefined') {
    el('version').textContent = RELEASE;
  }
  applyLocaleTexts();
  render();
}

if (isNodeCjs) {
  module.exports = calcMod;
}
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
