# LAW-SPEC — `vn-import-parcel` (`Vietnam` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `vn-import-parcel`
- **Primary Model / Region**: `M10` (Cross-Border Parcel Import Duty & VAT Calculator) · `VN` (`timeZone`: `Asia/Ho_Chi_Minh`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2026-12-31`)
  - *Single-Year Statutory Reference (`2026`)*: Evaluates 2026 Vietnam cross-border express/postal parcel and standard general-import duties (*Thuế nhập khẩu*), Special Consumption Tax (*Thuế tiêu thụ đặc biệt — TTĐB*), Value Added Tax (*Thuế giá trị gia tăng — GTGT*), and statutory customs declaration fee (*Phí hải quan*) under **Decision `01/2025/QĐ-TTg`** (effective `2025-02-18`), **Decree `134/2016/NĐ-CP`** (amended by **Decree `18/2021/NĐ-CP`**, consolidated as **`06/VBHN-BTC`**), **Circular `29/2025/TT-BTC`** & **Circular `142/2026/TT-BTC`**, **Law on VAT `48/2024/QH15`** (consolidated **`114/VBHN-VPQH`**) & **Decree `181/2025/NĐ-CP`** (effective `2025-07-01`), **Resolution `204/2025/QH15`** & **Decree `174/2025/NĐ-CP`** (2% VAT reduction to `8%` through `2026-12-31`), **Law on SCT `66/2025/QH15`** (consolidated **`111/VBHN-VPQH`**, effective `2026-01-01`), **Law on Tax Administration `108/2025/QH15`** (consolidated **`162/VBHN-VPQH`**, replacing `Law 38/2019/QH14` in principle from `2026-07-01` with transitional provisions), and **Circular `86/2025/TT-BTC`** (effective `2025-10-12`, replacing `Circular 14/2021/TT-BTC`).
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30`
- **Rule pin**:
  - `vn-import-parcel-2026` (`v2026.01.01`, in-force `2026-01-01`–`2026-12-31`):
    - **Abolition of Express-Parcel VAT Exemption (`Decision 01/2025/QĐ-TTg`, effective `2025-02-18`)**: Completely repeals `Decision 78/2010/QĐ-TTg`. The historic `VND 1,000,000` VAT exemption for low-value express delivery parcels is **abolished** — VAT applies from **VND 1** on all VAT-taxable imports (express/postal and general).
    - **Import Duty De Minimis Exemptions (`06/VBHN-BTC` / `Decree 134/2016/NĐ-CP` Art. 29(2) & Art. 29(3), amended by `Decree 18/2021/NĐ-CP` Art. 1(11))**:
      - **Express / Postal (`shipmentType = 'express_postal'`, Art. 29(2))**: Import duty (*Thuế nhập khẩu*) is exempt (`0 VND`) if **`customsValueVnd <= 1,000,000` OR `rawImportDutyVnd <= 100,000`**. Supported by **Circular `29/2025/TT-BTC`** Field 45 exemption codes (`MTG` minimum value, `MTT` minimum tax amount) and continued reference in **Circular `142/2026/TT-BTC`**. *Statutory evidence note*: The second sentence of Art. 29(2) also uses `hoặc` ("or") when describing full taxation above thresholds, creating a textual overlap; this estimator adopts the inclusive-OR exemption model aligned with `MTG`/`MTT` declaration codes and transparently notes the textual ambiguity.
      - **General Import (`shipmentType = 'general_import'`, Art. 29(3))**: For eligible single-shipment general import declarations (excluding postal/express, gifts, and border-resident regimes), import duty is exempt (`0 VND`) if **`customsValueVnd <= 500,000` OR `rawImportDutyVnd <= 50,000`**. If neither prong is met, full import duty applies on the entire shipment (cliff threshold, not marginal).
    - **2026 VAT Categories (`Law 48/2024/QH15` / `114/VBHN-VPQH` Art. 5 & Art. 9 + `Resolution 204/2025/QH15` + `Decree 174/2025/NĐ-CP`)**:
      - **`8%` (`reduced_8`)**: Temporary 2% VAT reduction in effect `2025-07-01` to `2026-12-31` for eligible standard-rated goods — including eligible IT / consumer electronics products (laptops, tablets, peripherals), apparel, cosmetics, home goods, and general e-commerce merchandise.
      - **`10%` (`standard_10`)**: Statutory standard rate for goods excluded from the 8% reduction under `Decree 174/2025/NĐ-CP` **Art. 1(1)(a)** (telecommunications, financial/banking/securities/insurance/real-estate sectors, specified metal products and mining products *excluding coal*, per **Appendix I**) and **Art. 1(1)(b)** (**SCT-taxable goods and services, excluding gasoline**, per **Appendix II**). *(Art. 1(1)(c) governs uniform application across commercial stages; there is no blanket exclusion for all chemicals or all telecom hardware outside Appendix I.)*
      - **`5%` (`essential_5`)**: Essential goods under `Law 48/2024/QH15` Art. 9(2) (e.g., qualifying medicines, medical equipment, teaching aids).
      - **`0%` Non-Taxable (`non_taxable_art5`)**: Goods **not subject to VAT** (*đối tượng không chịu thuế GTGT*) under `Law 48/2024/QH15` **Art. 5** (distinct from **Art. 9(1)** zero-rated export supplies, which are out of scope for imports).
    - **Statutory Customs Fee (`Circular 86/2025/TT-BTC`, effective `2025-10-12`, superseding `Circular 14/2021/TT-BTC`)**:
      - Express / postal delivery declarations (`express_postal`): **`10,000 VND / declaration`** (per declaration; the old `Circular 14/2021/TT-BTC` low-value commercial express fee waiver is not carried into Art. 3 of `Circular 86/2025/TT-BTC`; statutory special exemptions under Art. 3 such as humanitarian aid/diplomatic goods remain out of scope).
      - Standard / general import declarations (`general_import`): **`20,000 VND / declaration`**.
    - **Cascading Tax Base (`Law 48/2024/QH15` Art. 7, `Decree 181/2025/NĐ-CP` Art. 5, `Law 66/2025/QH15` Art. 6)**:
      1. `Customs Value (CIF)` = `FOB + International Freight + Insurance` (integer VND, limited to the standard **transaction-value method** under `Circular 39/2015/TT-BTC` & `Circular 60/2019/TT-BTC` without royalty/assist/related-party adjustments).
      2. `Import Duty` = `0` if Art. 29(2) (`express_postal`) or Art. 29(3) (`general_import`) exemption applies, else `roundHalfUp(CIF × Import Duty Rate)`.
      3. `Special Consumption Tax (SCT)` = `roundHalfUp((CIF + Import Duty) × SCT Rate)` (only for non-duty-exempt SCT goods; `sctRatePct > 0` with `importDutyExempt === true` is rejected by statutory guard).
      4. `VAT` = `roundHalfUp((CIF + Import Duty + SCT) × VAT Rate)`.
      5. `Total Government Charges` = `Import Duty + SCT + VAT + Customs Fee`.
  - **Scope Exclusions**: Non-commercial gifts (`Decree 134/2016/NĐ-CP` Art. 8), gasoline/motor fuels (special `Decree 174/2025/NĐ-CP` Art. 1(1)(b) exception & 2026 temporary fuel tax regime under `Resolution 19/2026/QH16`), sugary beverages SCT (effective `2027` under `Law 66/2025/QH15`), Environmental Protection Tax (*Thuế bảo vệ môi trường*), anti-dumping / safeguard / countervailing duties, specific/compound import duties, Art. 9(1) zero-rated exports, customs valuation adjustments outside standard transaction value (royalties, assists, fallback methods), statutory special customs-fee waivers under `Circular 86/2025/TT-BTC` Art. 3, C/O FTA origin verification (user supplies applicable MFN or FTA rate), carrier commercial disbursement/brokerage/storage fees, and future e-commerce annual cap rules under **Decree `417/2026/NĐ-CP`** (signed `2026-11-20`, effective `2027-03-01`, `VND 48,000,000/year` cap — not in force during 2026).
  - **Input Validation & Dual-Layer Statutory Guards**: Refuse calculation and retract outputs on:
    - Negative, non-numeric, or non-integer VND amounts (`fobVnd`, `freightVnd`, `insuranceVnd`) or `customsValueVnd <= 0`;
    - Out-of-range rates (`importDutyRatePct < 0 || > 150`, `sctRatePct < 0 || > 150`);
    - Invalid `shipmentType` or `vatCategory`;
    - **Guard A (`sct_requires_standard_10_vat`)**: `sctRatePct > 0 && vatCategory !== 'standard_10'` — under `Decree 174/2025/NĐ-CP` Art. 1(1)(b) & Appendix II, SCT-taxable goods (excluding out-of-scope gasoline/fuel) are barred from the 8% VAT reduction, and 5% / Art. 5 non-taxable VAT combinations with positive SCT lack verified statutory support in this tool;
    - **Guard B (`sct_with_duty_exempt_unsupported`)**: `importDutyExempt && sctRatePct > 0` — under `Decree 181/2025/NĐ-CP` Art. 5(2)(a), import-duty-exempt goods carry a special import VAT taxable-base rule referencing the import dutiable value while `Law 66/2025/QH15` Art. 6 excludes exempted import duty from the SCT base; rather than silently applying the standard cascade to this unverified cross-case, the calculator explicitly refuses the combination and advises consulting customs.
- **Review**: Codex Phase R0 dual-audit (`session 01a2c7cb-cbd3-7990-9283-747a17a9e103`, `2026-12-30`) completed; all P0 (1), P1 (5), and P2 (4) findings remediated and verified (`R0-VERIFIED`).

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Prime Minister of Vietnam (`vanban.chinhphu.vn`) — **Decision `01/2025/QĐ-TTg`** (issued `2025-01-03`, repealing `Decision 78/2010/QĐ-TTg` on tax exemption for low-value express parcels) | `2025-02-18` – ongoing | `in-force` | https://vanban.chinhphu.vn/?pageid=27160&docid=212259 |
| S2 | Government of Vietnam (`congbao.chinhphu.vn`) — **Decree `134/2016/NĐ-CP`** & Ministry of Finance Consolidated **`06/VBHN-BTC`** (implementing Law `107/2016/QH13`; Art. 29(2) express/postal & Art. 29(3) general-import duty exemptions) | `2016-09-01` – ongoing | `in-force` | https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-134-2016-nd-cp-21147.htm and https://datafiles.chinhphu.vn/cpp/files/vbpq/2022/04/06btc.signed.pdf |
| S3 | Government of Vietnam (`vanban.chinhphu.vn`) — **Decree `18/2021/NĐ-CP`** (issued `2021-03-11`, eff. `2021-04-25`; Art. 1(11) amending Art. 29(2) of Decree `134/2016/NĐ-CP`) | `2021-04-25` – ongoing | `in-force` | https://vanban.chinhphu.vn/?pageid=27160&docid=202806 |
| S4 | Ministry of Finance (`datafiles.chinhphu.vn` / `congbao.chinhphu.vn`) — **Circular `29/2025/TT-BTC`** (Field 45 exemption codes `MTG`/`MTT`) & **Circular `142/2026/TT-BTC`** (continuing Art. 29 exemption reference) | `2025`–`2026` – ongoing | `in-force` | https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/6/29-btc.signed.pdf and https://congbao.chinhphu.vn/van-ban/thong-tu-so-142-2026-tt-btc-470611.htm |
| S5 | National Assembly of Vietnam (`vanban.chinhphu.vn` / `congbao.chinhphu.vn`) — **Law on VAT `48/2024/QH15`** & 2026 Consolidated **`114/VBHN-VPQH`** (Art. 5 non-taxable goods, Art. 7 import VAT base, Art. 9 rates `0% / 5% / 10%`) | `2025-07-01` – ongoing | `in-force` | https://vanban.chinhphu.vn/?docid=212476&orggroupid=1&pageid=27160 and https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-114-vbhn-vpqh-469597.htm |
| S6 | Government of Vietnam (`vanban.chinhphu.vn` / `datafiles.chinhphu.vn`) — **Decree `181/2025/NĐ-CP`** (issued `2025-07-01`; Art. 5 import VAT taxable price & Art. 5(2)(a) duty-exempt special rule) | `2025-07-01` – ongoing | `in-force` | https://vanban.chinhphu.vn/?pageid=27160&docid=214336 and https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/7/181nd.signed.pdf |
| S7 | National Assembly & Government of Vietnam (`vanban.chinhphu.vn` / `congbao.chinhphu.vn`) — **Resolution `204/2025/QH15`** & **Decree `174/2025/NĐ-CP`** (2% VAT reduction to `8%` through `2026-12-31`; Art. 1(1)(a)–(b), Appendices I–II) | `2025-07-01` – `2026-12-31` | `in-force` | https://vanban.chinhphu.vn/?docid=214209&pageid=27160 and https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-174-2025-nd-cp-45374.htm |
| S8 | National Assembly of Vietnam (`vanban.chinhphu.vn` / `datafiles.chinhphu.vn`) — **Law on SCT `66/2025/QH15`** & 2026 Consolidated **`111/VBHN-VPQH`** (Art. 6 import SCT base excluding exempted duty; 2026 tariff schedule incl. alcohol `≥20°` 65% / `<20°` 35%; sugary drinks from 2027) | `2026-01-01` – ongoing | `in-force` | https://vanban.chinhphu.vn/?pageid=27160&docid=214598 and https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/5/111-vbhn-vpqh.pdf |
| S9 | National Assembly of Vietnam (`datafiles.chinhphu.vn`) — **Law on Tax Administration `108/2025/QH15`** (2026 Consolidated **`162/VBHN-VPQH`**, replacing `Law 38/2019/QH14` in principle from `2026-07-01` with transitional provisions) & **Resolution `19/2026/QH16`** (2026 temporary fuel tax regime — out of scope) | `2026-07-01` / `2026` | `in-force` | https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/10/162-vbhn-vpqh.signed.pdf and https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/4/nq19_thuebaovemoitruong.pdf |
| S10 | Ministry of Finance (`vanban.chinhphu.vn` / `datafiles.chinhphu.vn`) — **Circular `86/2025/TT-BTC`** (issued `2025-08-28`, eff. `2025-10-12`, replacing `Circular 14/2021/TT-BTC`; customs fee `10,000 VND`/decl express/postal, `20,000 VND`/decl general import) | `2025-10-12` – ongoing | `in-force` | https://vanban.chinhphu.vn/?pageid=27160&docid=215133 and https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/9/86-btc.pdf |
| S11 | Ministry of Finance (`vanban.chinhphu.vn`) — **Circular `39/2015/TT-BTC`** & amending **Circular `60/2019/TT-BTC`** (Customs valuation: standard transaction-value method CIF = transaction value + international freight + insurance to first entry port) | `2015-04-01` / `2019-10-15` – ongoing | `in-force` | https://vanban.chinhphu.vn/?pageid=27160&docid=179552 and https://vanban.chinhphu.vn/?pageid=27160&docid=197882 |
| S12 | Government of Vietnam (`chinhphu.vn`) — **Decree `417/2026/NĐ-CP`** (signed `2026-11-20`; e-commerce customs management, `VND 1,000,000`/order & `VND 48,000,000`/year import duty cap — **future effective `2027-03-01`**, out of scope for 2026) | `2027-03-01` – future | `enacted-future` | https://chinhphu.vn/?pageid=27160&docid=220347&classid=1&orggroupid=2 |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds (`2026`)

| Parameter | `2026` Statutory Value | Exact `BigInt` Value | Statutory Basis |
|---|---|---|---|
| **Effective Calendar Year** | `2026-01-01` to `2026-12-31` | — | S1, S7, S8, S10 |
| **Express/Postal VAT Exemption Threshold** | **`0 VND` (ABOLISHED since `2025-02-18`)** — VAT applies from VND 1 | `0n` | S1 (`Decision 01/2025/QĐ-TTg`) |
| **Express/Postal Import Duty Value Threshold** | **`≤ 1,000,000 VND`** CIF (`express_postal`) | `1000000n` | S2, S3, S4 (`06/VBHN-BTC` Art. 29(2), `MTG`) |
| **Express/Postal Import Duty Tax Threshold** | **`≤ 100,000 VND`** raw import duty (`express_postal`) | `100000n` | S2, S3, S4 (`06/VBHN-BTC` Art. 29(2), `MTT`) |
| **General Import Duty Value Threshold** | **`≤ 500,000 VND`** CIF (`general_import`) | `500000n` | S2 (`06/VBHN-BTC` Art. 29(3)) |
| **General Import Duty Tax Threshold** | **`≤ 50,000 VND`** raw import duty (`general_import`) | `50000n` | S2 (`06/VBHN-BTC` Art. 29(3)) |
| **2026 Reduced VAT Rate (`reduced_8`)** | **`8%`** (`2025-07-01` – `2026-12-31`; incl. eligible IT/electronics; excl. Appendix I–II / SCT goods) | `800n / 10000n` | S7 (`Res. 204/2025/QH15`, `Decree 174/2025/NĐ-CP`) |
| **2026 Standard VAT Rate (`standard_10`)** | **`10%`** (Appendix I excluded telecom/metals/mining excl. coal; Appendix II SCT goods excl. gasoline) | `1000n / 10000n` | S5 (`Law 48/2024/QH15` Art. 9(3)), S7 |
| **2026 Essential VAT Rate (`essential_5`)** | **`5%`** (medicines, medical devices, essential agricultural/teaching goods) | `500n / 10000n` | S5 (`Law 48/2024/QH15` Art. 9(2)) |
| **2026 VAT Non-Taxable (`non_taxable_art5`)** | **`0%`** (non-taxable imports under Art. 5; distinct from Art. 9(1) zero-rated exports) | `0n / 10000n` | S5 (`Law 48/2024/QH15` Art. 5) |
| **Customs Fee — Express / Postal (`express_postal`)** | **`10,000 VND / declaration`** (per declaration; excludes Art. 3 special waivers) | `10000n` | S10 (`Circular 86/2025/TT-BTC`) |
| **Customs Fee — General Import (`general_import`)** | **`20,000 VND / declaration`** | `20000n` | S10 (`Circular 86/2025/TT-BTC`) |

### 3.2 Formula, Calculation Order & Exact BigInt Estimator Convention

All monetary arithmetic uses **exact `BigInt` integer VND** (`1 VND = 1n`; zero IEEE-754 floats). Tax rates are represented in integer basis points (`1% = 100n`, `0.01% = 1n`, denominator `10000n`).

1. **Transparent Estimator Rounding Convention (`roundHalfUpVnd`)**:
   - `roundHalfUpVnd(num, den) = (num * 2n + den) / (den * 2n)` for `num >= 0n, den > 0n` (standard half-up rounding to the nearest integer VND: fractional part `≥ 0.5` rounds up by `+1 VND`, `< 0.5` truncates).
   - **Estimator Disclosure (P1-03)**: Stepwise half-up rounding to integer VND (and comparing rounded `rawImportDutyVnd` against the `100,000` / `50,000 VND` duty thresholds) is a transparent **estimator convention** for deterministic integer VND output; Vietnam tax administration statutes (`Law 38/2019/QH14` and successor `Law 108/2025/QH15` / `162/VBHN-VPQH` effective in principle `2026-07-01`) do not publish a single public VNACCS/VCIS intermediate-step rounding specification, so live customs declarations may differ slightly on fractional or threshold-crossing rounding boundaries.
2. **Step 1 — Customs Value (`Trị giá hải quan`, CIF in integer VND, standard transaction-value method under `Circular 39/2015/TT-BTC` & `60/2019/TT-BTC`)**:
   - `customsValueVnd = fobVnd + freightVnd + insuranceVnd` (must be `> 0n`).
3. **Step 2 — Import Duty (`Thuế nhập khẩu`, `Law 107/2016/QH13` & `06/VBHN-BTC` Art. 29(2)–(3))**:
   - `rawImportDutyVnd = roundHalfUpVnd(customsValueVnd * importDutyRateBps, 10000n)`.
   - **If `shipmentType === 'express_postal'` (Art. 29(2))**:
     - `importDutyExempt = (customsValueVnd <= 1000000n) || (rawImportDutyVnd <= 100000n)`.
   - **If `shipmentType === 'general_import'` (Art. 29(3))**:
     - `importDutyExempt = (customsValueVnd <= 500000n) || (rawImportDutyVnd <= 50000n)`.
   - `importDutyVnd = importDutyExempt ? 0n : rawImportDutyVnd`.
   - `importDutySavedVnd = importDutyExempt ? rawImportDutyVnd : 0n`.
4. **Step 3 — Dual-Layer Statutory Guards & Special Consumption Tax (`Thuế TTĐB`, `Law 66/2025/QH15` / `111/VBHN-VPQH`)**:
   - **Guard A**: If `sctRateBps > 0n && vatCategory !== 'standard_10'`, **reject** (`Decree 174/2025/NĐ-CP` Art. 1(1)(b) & Appendix II exclude SCT goods from `8%` VAT; gasoline/fuel is out of scope; `5%` and `non_taxable_art5` with positive SCT are unsupported).
   - **Guard B**: If `importDutyExempt && sctRateBps > 0n`, **reject** (`Decree 181/2025/NĐ-CP` Art. 5(2)(a) special import VAT base for duty-exempt goods vs `Law 66/2025/QH15` Art. 6 SCT base — unverified cross-case explicitly refused).
   - `sctTaxableBaseVnd = customsValueVnd + importDutyVnd`.
   - `sctVnd = sctRateBps > 0n ? roundHalfUpVnd(sctTaxableBaseVnd * sctRateBps, 10000n) : 0n`.
5. **Step 4 — Value Added Tax (`Thuế GTGT`, `Law 48/2024/QH15` Art. 7 + `Decree 181/2025/NĐ-CP` Art. 5 + `Decision 01/2025/QĐ-TTg`)**:
   - `vatRateBps` mapping: `'reduced_8' -> 800n`, `'standard_10' -> 1000n`, `'essential_5' -> 500n`, `'non_taxable_art5' -> 0n`.
   - `vatTaxableBaseVnd = customsValueVnd + importDutyVnd + sctVnd`.
   - `vatVnd = vatRateBps > 0n ? roundHalfUpVnd(vatTaxableBaseVnd * vatRateBps, 10000n) : 0n`.
   - *(Note: No de minimis VAT exemption applies to `express_postal` or `general_import` in 2026; a `1 VND` parcel is legally VAT-taxable even if `roundHalfUp(0.08) = 0 VND` payable after integer rounding.)*
6. **Step 5 — Statutory Customs Declaration Fee (`Phí hải quan`, `Circular 86/2025/TT-BTC`)**:
   - `customsFeeVnd = shipmentType === 'express_postal' ? 10000n : 20000n`.
7. **Step 6 — Totals & Effective Burden**:
   - `totalTaxesVnd = importDutyVnd + sctVnd + vatVnd`.
   - `totalGovernmentChargesVnd = totalTaxesVnd + customsFeeVnd`.
   - `totalLandedCostVnd = customsValueVnd + totalGovernmentChargesVnd`.
   - `effectiveTaxRateBps = roundHalfUpVnd(totalTaxesVnd * 10000n, customsValueVnd)` (percentage to 2 decimals, e.g., `2960 bps = 29.60%`).

### 3.3 Eligibility, Risk Notices & Exclusions

- **Order-Splitting Risk Notice**: Splitting a single commercial order into multiple sub-`1,000,000 VND` parcels shipped together may trigger customs valuation review or consolidation under Vietnam customs inspection practice; do not rely on parcel splitting to obtain Art. 29(2) duty exemption.
- **IT & Consumer Electronics 8% VAT in 2026**: Under **Decree `174/2025/NĐ-CP`** (implementing **Resolution `204/2025/QH15`**), eligible IT products and consumer electronics (laptops, tablets, peripherals) qualify for `8%` VAT through `2026-12-31`, while excluded categories listed in **Appendix I** (telecommunications services/specified categories, metals, mining excluding coal) and **Appendix II** (SCT goods excluding gasoline) remain at `10%`.
- **Exclusions**: Non-commercial gifts (`Decree 134/2016/NĐ-CP` Art. 8), gasoline/motor fuels (`Decree 174/2025/NĐ-CP` Art. 1(1)(b) exception & `Resolution 19/2026/QH16`), sugary drinks SCT (`2027`+), Environmental Protection Tax, trade remedy duties, specific/compound tariffs, Art. 9(1) zero-rated exports, customs valuation adjustments outside standard transaction value, `Circular 86/2025/TT-BTC` Art. 3 special fee waivers, FTA C/O origin verification, private courier clearance/disbursement fees, and future **Decree `417/2026/NĐ-CP`** (`2027-03-01` e-commerce annual `48,000,000 VND` cap).

---

## 4. Independent Ground-Truth Spot Checks（16 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text & estimator rounding convention BEFORE coding. Note: Cases 1, 2, 4, 14 rely on the Art. 29(2) inclusive-OR model (`MTG`/`MTT`); Cases 3, 9, 12, 13, 14, 16 reflect the stepwise integer VND half-up estimator convention; user-supplied duty/SCT rates are illustrative statutory rates (actual HS Code & C/O eligibility govern live declarations).

1. **Case 1 (Low-Value Express Parcel `≤ 1,000,000 VND` — Post-`2025-02-18` Decision `01/2025/QĐ-TTg`: Import Duty Exempt, `8%` VAT Applies)**: `express_postal`, `fob=650,000`, `freight=150,000`, `ins=0` → `CIF=800,000`; `duty=15%`, `sct=0%`, `reduced_8` → `rawDuty=120,000` exempt (`CIF ≤ 1,000,000`, Art. 29(2) `MTG`) → `importDuty=0` (`saved=120,000`), `sct=0`, `vatBase=800,000`, `vat=64,000`, `fee=10,000` → `totalTaxes=64,000`, `totalGov=74,000`, `landed=874,000`.
2. **Case 2 (Exact `1,000,000 VND` CIF Boundary Express Parcel — Import Duty Exempt, `8%` VAT)**: `express_postal`, `fob=850,000`, `freight=150,000`, `ins=0` → `CIF=1,000,000`; `duty=20%`, `sct=0%`, `reduced_8` → `rawDuty=200,000` exempt (`CIF ≤ 1,000,000`) → `importDuty=0`, `vat=80,000`, `fee=10,000` → `totalTaxes=80,000`, `totalGov=90,000`, `landed=1,090,000`.
3. **Case 3 (Cliff Threshold `1,000,001 VND` Express Parcel — Full Import Duty on Entire Shipment)**: `express_postal`, `fob=1,000,001`, `freight=0`, `ins=0` → `CIF=1,000,001`; `duty=20%`, `sct=0%`, `reduced_8` → `rawDuty=roundHalfUp(200,000.2)=200,000` → taxable (`CIF > 1,000,000` AND `rawDuty > 100,000`) → `importDuty=200,000`, `vatBase=1,200,001`, `vat=roundHalfUp(96,000.08)=96,000`, `fee=10,000` → `totalTaxes=296,000`, `totalGov=306,000`, `landed=1,306,001`.
4. **Case 4 (Express `CIF > 1,000,000` but `rawDuty = 100,000` Exact Boundary — Second Prong `MTT` Exempts Duty)**: `express_postal`, `fob=1,800,000`, `freight=200,000`, `ins=0` → `CIF=2,000,000`; `duty=5%`, `sct=0%`, `reduced_8` → `rawDuty=100,000 ≤ 100,000` → exempt (`saved=100,000`), `importDuty=0`, `vat=160,000`, `fee=10,000` → `totalTaxes=160,000`, `totalGov=170,000`, `landed=2,170,000`.
5. **Case 5 (Laptop / IT Hardware Express Parcel — `0%` Duty + `8%` Reduced VAT under Decree `174/2025/NĐ-CP`)**: `express_postal`, `fob=24,000,000`, `freight=800,000`, `ins=200,000` → `CIF=25,000,000`; `duty=0%`, `sct=0%`, `reduced_8` → `importDuty=0`, `sct=0`, `vat=2,000,000`, `fee=10,000` → `totalTaxes=2,000,000`, `totalGov=2,010,000`, `landed=27,010,000`.
6. **Case 6 (Apparel / Footwear Express Parcel — `20%` MFN Duty + `8%` VAT Cascade)**: `express_postal`, `fob=4,500,000`, `freight=500,000`, `ins=0` → `CIF=5,000,000`; `duty=20%`, `sct=0%`, `reduced_8` → `importDuty=1,000,000`, `vatBase=6,000,000`, `vat=480,000`, `fee=10,000` → `totalTaxes=1,480,000`, `totalGov=1,490,000`, `landed=6,490,000`.
7. **Case 7 (Full 3-Layer Tax Cascade: Spirits `≥ 20°` Alcohol — `45%` Duty + `65%` SCT + Mandatory `10%` VAT; note `< 20°` is `35%` SCT)**: `express_postal`, `fob=3,600,000`, `freight=400,000`, `ins=0` → `CIF=4,000,000`; `duty=45%`, `sct=65%`, `standard_10` → `importDuty=1,800,000`, `sctBase=5,800,000`, `sct=3,770,000`, `vatBase=9,570,000`, `vat=957,000`, `fee=10,000` → `totalTaxes=6,527,000`, `totalGov=6,537,000`, `landed=10,537,000`.
8. **Case 8 (Essential Medical Device Express Parcel — `5%` VAT Tier under Law `48/2024/QH15` Art. 9(2))**: `express_postal`, `fob=2,700,000`, `freight=300,000`, `ins=0` → `CIF=3,000,000`; `duty=0%`, `sct=0%`, `essential_5` → `importDuty=0`, `sct=0`, `vat=150,000`, `fee=10,000` → `totalTaxes=150,000`, `totalGov=160,000`, `landed=3,160,000`.
9. **Case 9 (General Import Above Both Art. 29(3) Thresholds + Exact `0.5 VND` Half-Up Rounding)**: `general_import`, `fob=777,775`, `freight=0`, `ins=0` → `CIF=777,775`; `duty=10%`, `sct=0%`, `standard_10` → `rawDuty=roundHalfUp(77,777.5)=77,778` (`CIF > 500,000` AND `rawDuty > 50,000` → taxable) → `importDuty=77,778`, `vatBase=855,553`, `vat=roundHalfUp(85,555.3)=85,555`, `fee=20,000` → `totalTaxes=163,333`, `totalGov=183,333`, `landed=961,108`.
10. **Case 10 (General Import Art. 29(3) Value Exemption — `400,000 VND @ 20%`)**: `general_import`, `fob=400,000`, `freight=0`, `ins=0` → `CIF=400,000`; `duty=20%`, `sct=0%`, `reduced_8` → `rawDuty=80,000`, exempt via `CIF ≤ 500,000` → `importDuty=0` (`saved=80,000`), `vat=32,000`, `fee=20,000` → `totalTaxes=32,000`, `totalGov=52,000`, `landed=452,000`.
11. **Case 11 (General Import Art. 29(3) Exact `500,000 VND` Boundary — `500,000 @ 20%`)**: `general_import`, `fob=500,000`, `freight=0`, `ins=0` → `CIF=500,000`; `duty=20%`, `sct=0%`, `reduced_8` → `rawDuty=100,000`, exempt via `CIF ≤ 500,000` → `importDuty=0` (`saved=100,000`), `vat=40,000`, `fee=20,000` → `totalTaxes=40,000`, `totalGov=60,000`, `landed=560,000`.
12. **Case 12 (General Import Art. 29(3) Exact `50,000 VND` Tax Boundary — `1,000,000 @ 5%`)**: `general_import`, `fob=1,000,000`, `freight=0`, `ins=0` → `CIF=1,000,000`; `duty=5%`, `sct=0%`, `reduced_8` → `rawDuty=50,000 ≤ 50,000` → exempt (`saved=50,000`), `importDuty=0`, `vat=80,000`, `fee=20,000` → `totalTaxes=80,000`, `totalGov=100,000`, `landed=1,100,000`.
13. **Case 13 (General Import Art. 29(3) Cliff `50,001 VND` Tax — `1,000,020 @ 5%`)**: `general_import`, `fob=1,000,020`, `freight=0`, `ins=0` → `CIF=1,000,020`; `duty=5%`, `sct=0%`, `reduced_8` → `rawDuty=50,001 > 50,000` AND `CIF > 500,000` → taxable → `importDuty=50,001`, `vatBase=1,050,021`, `vat=roundHalfUp(84,001.68)=84,002`, `fee=20,000` → `totalTaxes=134,003`, `totalGov=154,003`, `landed=1,154,023`.
14. **Case 14 (Express Cliff `100,001 VND` Tax — `2,000,020 @ 5%` & Rounding Boundary `2,000,009 @ 5%`)**:
    - `express_postal`, `fob=2,000,020`, `duty=5%`, `sct=0%`, `reduced_8` → `rawDuty=100,001 > 100,000` → taxable → `importDuty=100,001`, `vatBase=2,100,021`, `vat=roundHalfUp(168,001.68)=168,002`, `fee=10,000` → `totalTaxes=268,003`, `totalGov=278,003`, `landed=2,278,023`.
    - `express_postal`, `fob=2,000,009`, `duty=5%`, `sct=0%`, `reduced_8` → `rawDuty=roundHalfUp(100,000.45)=100,000 ≤ 100,000` → exempt under estimator rounding-before-threshold convention → `importDuty=0` (`saved=100,000`), `vat=roundHalfUp(160,000.72)=160,001`, `fee=10,000` → `totalTaxes=160,001`, `totalGov=170,001`, `landed=2,170,010`.
15. **Case 15 (Art. 5 VAT Non-Taxable Import — `non_taxable_art5` + Separate Customs Fee)**: `express_postal`, `fob=1,500,000`, `freight=0`, `ins=0` → `CIF=1,500,000`; `duty=0%`, `sct=0%`, `non_taxable_art5` → `importDuty=0`, `sct=0`, `vat=0`, `fee=10,000` → `totalTaxes=0`, `totalGov=10,000`, `landed=1,510,000`.
16. **Case 16 (Minimal `1 VND` Express Parcel — Legally VAT-Taxable, `0 VND` Payable After Rounding)**: `express_postal`, `fob=1`, `freight=0`, `ins=0` → `CIF=1`; `duty=20%`, `sct=0%`, `reduced_8` → `rawDuty=0`, exempt (`CIF ≤ 1,000,000`), `vat=roundHalfUp(0.08)=0` (taxable status `true`, integer payable `0 VND`), `fee=10,000` → `totalTaxes=0`, `totalGov=10,000`, `landed=10,001`.

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 statutory research for Vietnam 2026 express/postal import duty & VAT | `verified-enacted-in-force` | S1–S11 | Created `docs/LAW-SPEC.md` (`DRAFT`) with 9 ground-truth spot checks; submitted for Codex R0 dual-audit |
| `2026-12-30` | Verified `Decree 417/2026/NĐ-CP` (signed `2026-11-20`, e-commerce `1,000,000 VND`/order & `48,000,000 VND`/year import duty cap) — effective `2027-03-01` | `enacted-future-scheduled` | S12 | Logged as future-scheduled; excluded from `2026` active window (`reviewDue: 2026-12-31`) |
| `2026-12-30` | Codex Phase R0 dual-audit (`01a2c7cb-cbd3-7990-9283-747a17a9e103`) identified P0-01 (`general_import` Art. 29(3) `≤500k/≤50k` duty exemption), P1-01..05 (Art. 29(2) overlap note, `Decree 174` Art. 1(1)(b)/Appendices I–II, estimator rounding disclosure & `Law 108/2025/QH15`, SCT+duty-exempt & SCT+VAT guards), and P2-01..04 (`non_taxable_art5`, transaction-value scope, §2 sources) | `verified-enacted-in-force` | S2, S4, S5, S6, S7, S8, S9, S11 | Remediated all P0/P1/P2 findings in `docs/LAW-SPEC.md`, expanded ground truth to 16 cases, marked `R0-VERIFIED`, and cleared Section 5 open uncertainties |
