'use strict';

const messages = {
  vi: {
    appTitle: 'Thuế Nhập Khẩu & GTGT Bưu Gửi VN',
    regionBadge: 'VN · 2026 Hải quan + GTGT',
    langToggleLabel: 'EN',
    ariaLangToggle: 'Chuyển sang tiếng Anh',
    ariaUndo: 'Hoàn tác',
    ariaRedo: 'Làm lại',
    ariaShare: 'Chia sẻ liên kết ứng dụng',
    ariaHelp: 'Trợ giúp và cài đặt',
    ariaMobileTabs: 'Các mục máy tính',
    ariaPresets: 'Tình huống mẫu',
    lawReviewText: 'Lưu ý: Kỳ áp dụng giảm thuế GTGT 8% (Nghị định 174/2025) kết thúc ngày 31/12/2026 và Nghị định 417/2026 dự kiến có hiệu lực từ 01/03/2027. Vui lòng kiểm tra văn bản hiện hành.',
    storageRecoveryMsg: 'Không thể đọc dữ liệu đã lưu hoặc dữ liệu thuộc phiên bản mới hơn. Đang dùng giá trị mặc định.',
    storageRecoverBtn: 'Đặt lại lưu trữ',
    storageConflictMsg: 'Cài đặt lưu cục bộ đã thay đổi ở tab khác. Tạm dừng lưu để tránh ghi đè.',
    storageDismissBtn: 'Đóng',
    errorRecovery: 'Đã xảy ra lỗi ngoài ý muốn. Hãy đặt lại hoặc tải lại trang.',
    reset: 'Đặt lại',
    tabResult: 'Kết quả',
    tabInput: 'Nhập liệu',
    tabDetail: 'Chi tiết',
    heroLabel: 'Tổng Thuế & Phí Hải Quan (2026)',
    statusExpressExempt: 'Miễn thuế NK (Đ.29.2) · Vẫn tính GTGT',
    statusGeneralExempt: 'Miễn thuế NK (Đ.29.3) · Vẫn tính GTGT',
    statusArt5Exempt: 'Miễn thuế NK (Đ.29) · Không chịu GTGT (Đ.5)',
    statusArt5Taxable: 'Chịu thuế NK · Không chịu GTGT (Đ.5)',
    statusTaxable: 'Chịu thuế NK + GTGT (2026)',
    statusFullCascade: 'Đủ 3 tầng: NK + TTĐB + GTGT 10%',
    statusInvalid: 'Kiểm tra dữ liệu nhập',
    barCifLabel: 'Trị giá CIF',
    barDutyLabel: 'Thuế nhập khẩu',
    barSctLabel: 'Thuế TTĐB',
    barVatLabel: 'Thuế GTGT + Phí',
    kpiLandedLabel: 'Tổng chi phí nhận hàng',
    kpiDutyLabel: 'Thuế nhập khẩu (NK)',
    kpiVatLabel: 'Thuế GTGT (VAT)',
    kpiFeeLabel: 'Phí hải quan (TT 86)',
    compareTitle: 'Chi tiết tính thuế chồng tầng 2026',
    traceLabel: 'Quy tắc áp dụng',
    rowCifLabel: 'Trị giá tính thuế hải quan (CIF)',
    rowRawDutyLabel: 'Thuế NK tạm tính / Miễn theo Đ.29',
    rowSctBaseLabel: 'Giá tính thuế TTĐB (CIF + NK)',
    rowSctLabel: 'Thuế tiêu thụ đặc biệt (TTĐB)',
    rowVatBaseLabel: 'Giá tính thuế GTGT (CIF + NK + TTĐB)',
    rowFeeLabel: 'Phí hải quan theo tờ khai (TT 86/2025)',
    copySummary: 'Sao chép tóm tắt',
    exportCsv: 'Xuất CSV',
    printBtn: 'In A4',
    shareBtn: 'Chia sẻ',
    shareIncludeLabel: 'Kèm dữ liệu',
    inputsTitle: 'Thông tin bưu gửi & thuế suất 2026',
    presetLowValue: 'Bưu gửi 800k (Miễn NK)',
    presetLaptop: 'Laptop 25 triệu (8%)',
    presetApparel: 'Quần áo 5 triệu (20%)',
    presetSpirits: 'Rượu ≥20° (TTĐB 65%)',
    shipmentTypeLabel: 'Loại hình tờ khai',
    optExpressPostal: 'Chuyển phát nhanh / Bưu chính (Đ.29.2 · Phí 10.000 ₫)',
    optGeneralImport: 'Nhập khẩu thông thường (Đ.29.3 · Phí 20.000 ₫)',
    fobLabel: 'Giá hàng hóa FOB (VND)',
    freightLabel: 'Cước vận chuyển quốc tế (VND)',
    insuranceLabel: 'Phí bảo hiểm quốc tế (VND)',
    dutyRateLabel: 'Thuế suất nhập khẩu MFN/FTA (%)',
    sctRateLabel: 'Thuế suất TTĐB (%)',
    vatCategoryLabel: 'Mức thuế suất GTGT 2026',
    optVat8: '8% — Giảm thuế GTGT 2026 (NĐ 174/2025, gồm CNTT/điện tử đủ ĐK)',
    optVat10: '10% — Tiêu chuẩn / Loại trừ Phụ lục I–II & hàng chịu TTĐB',
    optVat5: '5% — Hàng thiết yếu (Luật GTGT 48/2024 Đ.9.2)',
    optVatArt5: '0% — Không chịu thuế GTGT (Luật 48/2024 Đ.5)',
    advancedSectionTitle: 'Ghi chú phạm vi & quy ước làm tròn 2026',
    advancedNoteBody: 'Quyết định 01/2025/QĐ-TTg bãi bỏ miễn thuế GTGT hàng giá trị nhỏ qua chuyển phát nhanh từ 18/02/2025. Miễn thuế NK áp dụng theo mô hình HOẶC (MTG/MTT) của Điều 29 (≤1.000.000 ₫ hoặc thuế ≤100.000 ₫ cho CPN; ≤500.000 ₫ hoặc thuế ≤50.000 ₫ cho NK thường). Kết quả làm tròn nửa lên theo từng bước về số nguyên VND là quy ước ước tính (tờ khai VNACCS thực tế có thể chênh nhẹ ở biên làm tròn hoặc điểm vượt ngưỡng miễn thuế); chưa gồm phí dịch vụ hãng vận chuyển, xăng dầu (NQ 19/2026), nước giải khát có đường (từ 2027) và NĐ 417/2026 (từ 01/03/2027).',
    policyNoticeExempt: 'Được miễn thuế nhập khẩu theo Điều 29 (06/VBHN-BTC), nhưng vẫn chịu thuế GTGT từ đồng đầu tiên theo QĐ 01/2025/QĐ-TTg và phí hải quan theo TT 86/2025/TT-BTC.',
    policyNoticeTaxable: 'Vượt ngưỡng miễn thuế nhập khẩu (ngưỡng dốc đứng, tính thuế trên toàn bộ trị giá lô hàng). Không tự ý tách đơn hàng để tránh bị cơ quan hải quan gộp trị giá.',
    policyNoticeArt5: 'Hàng hóa thuộc đối tượng không chịu thuế GTGT theo Điều 5 Luật 48/2024/QH15 (khác với thuế suất 0% xuất khẩu tại Điều 9.1). Phí hải quan xét riêng theo TT 86/2025.',
    errInvalidInput: 'Nhập số nguyên VND không âm (không dấu phẩy phân cách) và thuế suất từ 0 đến 150%.',
    errCifZero: 'Tổng trị giá hải quan CIF (FOB + Cước + Bảo hiểm) phải lớn hơn 0 VND.',
    errSctVat: 'Hàng chịu thuế TTĐB (>0%) không được giảm GTGT xuống 8% (NĐ 174/2025 Đ.1.1.b & Phụ lục II) và công cụ chỉ hỗ trợ mức GTGT 10% (xăng dầu nằm ngoài phạm vi).',
    errSctDutyExempt: 'Trường hợp vừa miễn thuế nhập khẩu vừa chịu thuế TTĐB (>0%) có quy định giá tính thuế GTGT đặc thù (NĐ 181/2025 Đ.5.2.a) và không được ước tính tự động; vui lòng đối chiếu trực tiếp cơ quan hải quan.',
    errOutOfWindow: 'Ngày hiện tại (giờ Việt Nam) nằm ngoài khung pháp lý 2026 (01/01/2026 – 31/12/2026).',
    errCorruptStorage: 'Dữ liệu lưu trong trình duyệt không đọc được. Đặt lại lưu trữ để tiếp tục tính.',
    errInvalidHash: 'Liên kết chia sẻ chứa tham số không hợp lệ. Đã tải giá trị mặc định; hãy sửa hoặc đặt lại.',
    helpTitle: 'Trợ giúp, Nguồn pháp lý & Lưu trữ',
    closeBtn: 'Đóng',
    saveLocalLabel: 'Lưu dữ liệu trên trình duyệt này',
    clearSavedBtn: 'Xóa dữ liệu đã lưu',
    sourcesTitle: 'Nguồn văn bản gốc 2026 & lưu ý',
    sourcesBody: 'QĐ 01/2025/QĐ-TTg (bãi bỏ QĐ 78/2010), NĐ 134/2016/NĐ-CP & 06/VBHN-BTC (Đ.29.2–3), TT 29/2025/TT-BTC (MTG/MTT) & TT 142/2026/TT-BTC, Luật GTGT 48/2024/QH15 (114/VBHN-VPQH), NĐ 181/2025/NĐ-CP, NQ 204/2025/QH15 & NĐ 174/2025/NĐ-CP (giảm GTGT 8% hết 2026), Luật TTĐB 66/2025/QH15 (111/VBHN-VPQH), Luật QLT 108/2025/QH15 (162/VBHN-VPQH từ 01/07/2026), TT 86/2025/TT-BTC (phí 10k/20k), TT 39/2015/TT-BTC (trị giá giao dịch CIF).',
    updates: 'Cập nhật & Bản ngoại tuyến',
    updateBtn: 'Kiểm tra cập nhật',
    checking: 'Đang kiểm tra cập nhật…',
    latest: 'Bạn đang dùng phiên bản mới nhất.',
    updated: 'Đã có bản cập nhật. Tải lại trang để áp dụng.',
    updateFailed: 'Không thể kiểm tra cập nhật (ngoại tuyến hoặc tạm lỗi).',
    browserUpdates: 'Ứng dụng tự động lưu bộ nhớ đệm để dùng ngoại tuyến.',
    offlineLink: 'Tải tệp HTML ngoại tuyến',
    downloadHelp: 'Bản đơn tệp ngoại tuyến có CSP SHA-256 (không cần mạng).',
    fixedVersion: 'Bản ngoại tuyến độc lập (phiên bản cố định).',
    licenseLabel: 'Giấy phép MIT',
    openPast: 'Mở',
    savePast: 'Tải về',
    pastLoading: 'Đang tải danh sách phiên bản…',
    pastEmpty: 'Chưa có phiên bản lưu trữ trước đó.',
    pastUnavailable: 'Không thể tải danh sách phiên bản cũ.',
    copied: 'Đã sao chép bản tóm tắt.',
    csvDownloaded: 'Đã xuất tệp CSV.',
    shareCopied: 'Đã sao chép liên kết.',
    shareFailed: 'Không thể sao chép hoặc chia sẻ.',
    toastReset: 'Đã đặt lại về mặc định.',
    undoBtn: 'Hoàn tác',
    toastSavedClear: 'Đã xóa dữ liệu đã lưu.',
    toastSaveFailed: 'Không thể lưu cục bộ (bộ nhớ đầy hoặc bị chặn).',
    toastQuotaFail: 'Không thể bật lưu cục bộ (bộ nhớ đầy hoặc bị chặn).',
    toastClearFailed: 'Không thể xóa toàn bộ khóa lưu trữ trên trình duyệt.',
    author: "TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút."
  },
  en: {
    appTitle: 'Vietnam Parcel Import Duty & VAT',
    regionBadge: 'VN · 2026 Customs + VAT',
    langToggleLabel: 'VI',
    ariaLangToggle: 'Switch language to Vietnamese',
    ariaUndo: 'Undo',
    ariaRedo: 'Redo',
    ariaShare: 'Share app link',
    ariaHelp: 'Help and settings',
    ariaMobileTabs: 'Calculator sections',
    ariaPresets: 'Scenario presets',
    lawReviewText: 'Note: The 8% VAT reduction (Decree 174/2025) ends 2026-12-31 and Decree 417/2026 takes effect 2027-03-01. Verify current Vietnam customs rules.',
    storageRecoveryMsg: 'Saved data could not be read or came from a newer version. Default values are active.',
    storageRecoverBtn: 'Reset storage',
    storageConflictMsg: 'Local saving was changed in another tab. Saving paused here to avoid overwriting.',
    storageDismissBtn: 'Dismiss',
    errorRecovery: 'Unexpected error. Reset inputs or reload the page.',
    reset: 'Reset',
    tabResult: 'Result',
    tabInput: 'Inputs',
    tabDetail: 'Details',
    heroLabel: 'Total Government Taxes & Fee (2026)',
    statusExpressExempt: 'Duty Exempt (Art. 29(2)) · VAT Applies',
    statusGeneralExempt: 'Duty Exempt (Art. 29(3)) · VAT Applies',
    statusArt5Exempt: 'Duty Exempt · Non-Taxable VAT (Art. 5)',
    statusArt5Taxable: 'Duty Applies · Non-Taxable VAT (Art. 5)',
    statusTaxable: 'Import Duty + VAT Taxable (2026)',
    statusFullCascade: 'Full 3-Layer: Duty + SCT + 10% VAT',
    statusInvalid: 'Check inputs',
    barCifLabel: 'Customs CIF',
    barDutyLabel: 'Import duty',
    barSctLabel: 'SCT (TTĐB)',
    barVatLabel: 'VAT + Fee',
    kpiLandedLabel: 'Total Landed Cost',
    kpiDutyLabel: 'Import Duty',
    kpiVatLabel: 'Value Added Tax (VAT)',
    kpiFeeLabel: 'Customs Fee (Circ. 86)',
    compareTitle: '2026 Cascading Tax Base Breakdown',
    traceLabel: 'Active rule',
    rowCifLabel: 'Customs Value (CIF = FOB + Freight + Ins.)',
    rowRawDutyLabel: 'Raw Duty / Art. 29 Exemption Saved',
    rowSctBaseLabel: 'SCT Taxable Base (CIF + Duty)',
    rowSctLabel: 'Special Consumption Tax (SCT)',
    rowVatBaseLabel: 'VAT Taxable Base (CIF + Duty + SCT)',
    rowFeeLabel: 'Statutory Customs Fee (Circ. 86/2025)',
    copySummary: 'Copy summary',
    exportCsv: 'Export CSV',
    printBtn: 'Print A4',
    shareBtn: 'Share',
    shareIncludeLabel: 'Include scenario',
    inputsTitle: 'Parcel Value & 2026 Statutory Rates',
    presetLowValue: '800k Parcel (Exempt)',
    presetLaptop: '25M Laptop (8% VAT)',
    presetApparel: '5M Apparel (20% Duty)',
    presetSpirits: 'Spirits ≥20° (65% SCT)',
    shipmentTypeLabel: 'Declaration Type',
    optExpressPostal: 'Express / Postal (Art. 29(2) · 10,000 ₫ fee)',
    optGeneralImport: 'General Import (Art. 29(3) · 20,000 ₫ fee)',
    fobLabel: 'Goods Value FOB (VND)',
    freightLabel: 'International Freight (VND)',
    insuranceLabel: 'International Insurance (VND)',
    dutyRateLabel: 'Import Duty Rate MFN/FTA (%)',
    sctRateLabel: 'Special Consumption Tax — SCT (%)',
    vatCategoryLabel: '2026 VAT Category',
    optVat8: '8% — 2026 Reduced VAT (Decree 174/2025, incl. eligible IT/electronics)',
    optVat10: '10% — Standard / Appendix I–II Exclusions & SCT Goods',
    optVat5: '5% — Essential Goods (Law 48/2024 Art. 9(2))',
    optVatArt5: '0% — Non-Taxable under Art. 5 (Law 48/2024)',
    advancedSectionTitle: '2026 Scope, Rounding Convention & Exclusions',
    advancedNoteBody: 'Decision 01/2025/QĐ-TTg abolished the VND 1,000,000 express VAT exemption from 2025-02-18. Import duty exemption follows the inclusive-OR model (MTG/MTT) under Art. 29 (≤1,000,000 ₫ or duty ≤100,000 ₫ for express/postal; ≤500,000 ₫ or duty ≤50,000 ₫ for general import). Stepwise integer VND half-up rounding is an estimator convention (live VNACCS declarations may differ slightly on fractional or threshold-crossing rounding boundaries). Excludes private courier brokerage fees, gasoline/fuels (Res. 19/2026), sugary drinks SCT (from 2027), and Decree 417/2026 (from 2027-03-01).',
    policyNoticeExempt: 'Import duty is exempt under Art. 29 (06/VBHN-BTC), but VAT still applies from VND 1 under Decision 01/2025/QĐ-TTg plus the Circular 86/2025 customs declaration fee.',
    policyNoticeTaxable: 'Exceeds both Art. 29 import duty thresholds (cliff threshold: full duty applies to the entire shipment). Do not split commercial orders to avoid customs consolidation.',
    policyNoticeArt5: 'Non-taxable import under Law 48/2024/QH15 Art. 5 (distinct from Art. 9(1) zero-rated exports). Statutory customs fee under Circular 86/2025 is assessed separately.',
    errInvalidInput: 'Enter valid non-negative integer VND amounts (no grouping separators) and rates between 0% and 150%.',
    errCifZero: 'Customs value CIF (FOB + Freight + Insurance) must be greater than 0 VND.',
    errSctVat: 'SCT-taxable goods (>0%) are excluded from 8% VAT (Decree 174/2025 Art. 1(1)(b) & Appendix II), and only 10% standard VAT is supported here (gasoline/fuel is out of scope).',
    errSctDutyExempt: 'Import-duty-exempt goods with positive SCT (>0%) fall under special VAT base rules (Decree 181/2025 Art. 5(2)(a)) and are not auto-estimated; consult customs.',
    errOutOfWindow: 'Current Vietnam date (Asia/Ho_Chi_Minh) is outside the 2026 statutory window (2026-01-01 to 2026-12-31).',
    errCorruptStorage: 'Saved browser data is unreadable. Reset storage to resume calculations.',
    errInvalidHash: 'Shared link contains invalid parameters. Default values are loaded; edit or reset to clear.',
    helpTitle: 'Help, Sources & Local Storage',
    closeBtn: 'Close',
    saveLocalLabel: 'Save inputs in this browser',
    clearSavedBtn: 'Clear saved data',
    sourcesTitle: 'Official 2026 Primary Sources & Notes',
    sourcesBody: 'Decision 01/2025/QĐ-TTg (repealing Decision 78/2010), Decree 134/2016/NĐ-CP & 06/VBHN-BTC (Art. 29(2)-(3)), Circular 29/2025/TT-BTC (MTG/MTT) & Circular 142/2026/TT-BTC, Law on VAT 48/2024/QH15 (114/VBHN-VPQH), Decree 181/2025/NĐ-CP, Resolution 204/2025/QH15 & Decree 174/2025/NĐ-CP (8% VAT through 2026-12-31), Law on SCT 66/2025/QH15 (111/VBHN-VPQH), Law 108/2025/QH15 (162/VBHN-VPQH from 2026-07-01), Circular 86/2025/TT-BTC (10k/20k VND fee), and Circular 39/2015/TT-BTC (transaction-value CIF).',
    updates: 'Updates & Offline Copy',
    updateBtn: 'Check for update',
    checking: 'Checking for updates…',
    latest: 'You are on the latest version.',
    updated: 'Update ready. Reopen or reload to apply.',
    updateFailed: 'Update check failed (offline or unavailable).',
    browserUpdates: 'This web app caches updates automatically for offline use.',
    offlineLink: 'Download offline HTML',
    downloadHelp: 'Single-file offline copy with SHA-256 CSP (no internet needed).',
    fixedVersion: 'Offline standalone copy (fixed version).',
    licenseLabel: 'MIT License',
    openPast: 'Open',
    savePast: 'Download',
    pastLoading: 'Loading archived versions…',
    pastEmpty: 'No previous archived versions yet.',
    pastUnavailable: 'Could not load archived versions.',
    copied: 'Summary copied to clipboard.',
    csvDownloaded: 'CSV exported.',
    shareCopied: 'Link copied to clipboard.',
    shareFailed: 'Could not copy or share.',
    toastReset: 'Inputs reset to defaults.',
    undoBtn: 'Undo',
    toastSavedClear: 'Saved browser data cleared.',
    toastSaveFailed: 'Could not save locally (storage full or blocked).',
    toastQuotaFail: 'Could not enable local saving (storage full or blocked).',
    toastClearFailed: 'Could not clear all saved keys in this browser.',
    author: "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart."
  }
};

function matchLanguage(tag) {
  if (!tag || typeof tag !== 'string') return null;
  const low = tag.toLowerCase();
  if (low === 'vi' || low.startsWith('vi-')) return 'vi';
  if (low === 'en' || low.startsWith('en-')) return 'en';
  return null;
}

function detectLanguage(list) {
  const arr = Array.isArray(list) ? list : [list];
  for (const item of arr) {
    const m = matchLanguage(item);
    if (m) return m;
  }
  return 'vi';
}


/* taione-brand-footer */
;(function(){
  var _b = {"en":{"author":"TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.","moreApps":"More apps by TaiOne ↗","feedback":"Report issue / suggestion / wish"},"zh-TW":{"author":"TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。","moreApps":"查看 TaiOne 的其他應用程式 ↗","feedback":"回報問題／建議／敲碗"},"zh-CN":{"author":"TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。","moreApps":"查看 TaiOne 的其他应用 ↗","feedback":"反馈问题／建议／许愿"},"ja":{"author":"TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。","moreApps":"TaiOne の他のアプリを見る ↗","feedback":"不具合報告・ご提案・リクエスト"},"ko":{"author":"TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.","moreApps":"TaiOne의 다른 앱 보기 ↗","feedback":"문제 신고 / 제안 / 새 앱 요청"},"es":{"author":"TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.","moreApps":"Más apps de TaiOne ↗","feedback":"Reportar problema / sugerencia / idea"},"pt":{"author":"TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.","moreApps":"Mais apps de TaiOne ↗","feedback":"Relatar problema / sugestão / ideia"},"fr":{"author":"TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.","moreApps":"Plus d’apps de TaiOne ↗","feedback":"Signaler un bug / suggestion / idée"},"de":{"author":"TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.","moreApps":"Weitere Apps von TaiOne ↗","feedback":"Problem melden / Vorschlag / Wunsch"},"it":{"author":"TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.","moreApps":"Altre app di TaiOne ↗","feedback":"Segnala problema / suggerimento / idea"},"ru":{"author":"TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.","moreApps":"Другие приложения TaiOne ↗","feedback":"Сообщить о проблеме / идея / пожелание"},"tr":{"author":"TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.","moreApps":"TaiOne’un diğer uygulamaları ↗","feedback":"Sorun bildir / öneri / yeni uygulama isteği"},"ar":{"author":"يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.","moreApps":"المزيد من تطبيقات TaiOne ↗","feedback":"الإبلاغ عن مشكلة / اقتراح / أمنية"},"hi":{"author":"TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।","moreApps":"TaiOne के अन्य ऐप ↗","feedback":"समस्या रिपोर्ट / सुझाव / नए ऐप का अनुरोध"},"bn":{"author":"TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।","moreApps":"TaiOne-এর অন্যান্য অ্যাপ ↗","feedback":"সমস্যা জানান / পরামর্শ / নতুন অ্যাপের অনুরোধ"},"id":{"author":"TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.","moreApps":"Aplikasi TaiOne lainnya ↗","feedback":"Laporkan masalah / saran / ide aplikasi"},"vi":{"author":"TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.","moreApps":"Ứng dụng khác của TaiOne ↗","feedback":"Báo lỗi / góp ý / đề xuất ứng dụng"},"th":{"author":"TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย","moreApps":"แอปอื่น ๆ ของ TaiOne ↗","feedback":"แจ้งปัญหา / ข้อเสนอแนะ / ขอแอปใหม่"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _b[_k] || _b[_k.split('-')[0]] || _b.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.author) _add.author = _src.author;
      if (!_o.moreApps) _add.moreApps = _src.moreApps;
      if (!_o.feedback) _add.feedback = _src.feedback;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') {
  module.exports = { messages, matchLanguage, detectLanguage };
}
