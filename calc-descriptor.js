'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "vn-import-parcel",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "VN",
    "jurisdiction": "Vietnam",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2026-12-31",
    "authority": "Prime Minister / National Assembly / Government / Ministry of Finance of Vietnam — Decision 01/2025/QĐ-TTg, Decree 134/2016/NĐ-CP (06/VBHN-BTC Art. 29(2)-(3)), Law on VAT 48/2024/QH15 (114/VBHN-VPQH), Decree 174/2025/NĐ-CP (8% VAT), Law on SCT 66/2025/QH15 (111/VBHN-VPQH), and Circular 86/2025/TT-BTC",
    "officialUrl": "https://vanban.chinhphu.vn/?pageid=27160&docid=212259",
    "checkedAt": "2026-12-30",
    "timeZone": "Asia/Ho_Chi_Minh",
    "sources": [
      "vanban.chinhphu.vn — Decision 01/2025/QĐ-TTg (effective 2025-02-18, repealing Decision 78/2010/QĐ-TTg; abolishes VND 1,000,000 VAT exemption for express delivery parcels).",
      "congbao.chinhphu.vn & datafiles.chinhphu.vn — Decree 134/2016/NĐ-CP (amended by Decree 18/2021/NĐ-CP, consolidated 06/VBHN-BTC Art. 29(2) express/postal ≤1,000,000 VND or ≤100,000 VND duty; Art. 29(3) general import ≤500,000 VND or ≤50,000 VND duty) & Circular 29/2025/TT-BTC (MTG/MTT) / Circular 142/2026/TT-BTC.",
      "vanban.chinhphu.vn & congbao.chinhphu.vn — Law on VAT 48/2024/QH15 (114/VBHN-VPQH), Decree 181/2025/NĐ-CP, Resolution 204/2025/QH15, Decree 174/2025/NĐ-CP (8% VAT through 2026-12-31; Art. 1(1)(a)-(b), Appendices I-II), Law on SCT 66/2025/QH15 (111/VBHN-VPQH), Law 108/2025/QH15 (162/VBHN-VPQH), Circular 86/2025/TT-BTC (10,000/20,000 VND customs fee), and Circular 39/2015/TT-BTC (transaction-value CIF)."
    ],
    "exclusions": [
      "Excludes non-commercial gifts (Decree 134 Art. 8), gasoline/motor fuels (Decree 174 Art. 1(1)(b) exception & Resolution 19/2026/QH16), sugary beverages SCT (effective 2027), Environmental Protection Tax, trade remedy duties, specific/compound duties, and Art. 9(1) zero-rated exports.",
      "Excludes customs valuation adjustments outside standard transaction value (Circular 39/2015 royalties/assists/fallback methods), Circular 86/2025 Art. 3 special customs-fee waivers, FTA C/O origin verification, and private carrier brokerage/disbursement fees.",
      "Excludes future e-commerce annual cap rules under Decree 417/2026/NĐ-CP (effective 2027-03-01) and explicitly rejects unverified SCT + duty-exempt cross-cases (Decree 181 Art. 5(2)(a))."
    ],
    "assumptions": [
      "All monetary arithmetic uses exact BigInt integer VND (1 VND = 1n, zero IEEE-754 floats) with stepwise half-up rounding to integer VND as a transparent estimator convention (live VNACCS/VCIS declarations may differ slightly on fractional or threshold-crossing rounding boundaries).",
      "Art. 29(2) express/postal duty exemption uses the inclusive-OR model (CIF ≤ 1,000,000 VND OR raw duty ≤ 100,000 VND) aligned with Circular 29/2025 MTG/MTT declaration codes, transparently noting Art. 29(2) second-sentence textual overlap.",
      "CIF customs value is limited to FOB + international freight + insurance under the standard transaction-value method (Circular 39/2015/TT-BTC)."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "vn-import-parcel-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "vn2026"
    }
  ],
  "format": {
    "currency": "VND",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "shipmentType",
      "type": "enum",
      "options": [
        "express_postal",
        "general_import"
      ],
      "default": "express_postal",
      "privacy": "private",
      "required": true
    },
    {
      "id": "fobVnd",
      "type": "money",
      "min": "0",
      "max": "100000000000",
      "default": "650000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "freightVnd",
      "type": "money",
      "min": "0",
      "max": "50000000000",
      "default": "150000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "insuranceVnd",
      "type": "money",
      "min": "0",
      "max": "50000000000",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "importDutyRatePct",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "15000",
      "default": "15.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "sctRatePct",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "15000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "vatCategory",
      "type": "enum",
      "options": [
        "reduced_8",
        "standard_10",
        "essential_5",
        "non_taxable_art5"
      ],
      "default": "reduced_8",
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "lowValueExpress",
      "kind": "official",
      "values": {
        "shipmentType": "express_postal",
        "fobVnd": "650000",
        "freightVnd": "150000",
        "insuranceVnd": "0",
        "importDutyRatePct": "15.00",
        "sctRatePct": "0.00",
        "vatCategory": "reduced_8"
      }
    },
    {
      "id": "laptopIt8Pct",
      "kind": "official",
      "values": {
        "shipmentType": "express_postal",
        "fobVnd": "24000000",
        "freightVnd": "800000",
        "insuranceVnd": "200000",
        "importDutyRatePct": "0.00",
        "sctRatePct": "0.00",
        "vatCategory": "reduced_8"
      }
    },
    {
      "id": "apparelCascade",
      "kind": "official",
      "values": {
        "shipmentType": "express_postal",
        "fobVnd": "4500000",
        "freightVnd": "500000",
        "insuranceVnd": "0",
        "importDutyRatePct": "20.00",
        "sctRatePct": "0.00",
        "vatCategory": "reduced_8"
      }
    },
    {
      "id": "spiritsFullCascade",
      "kind": "official",
      "values": {
        "shipmentType": "express_postal",
        "fobVnd": "3600000",
        "freightVnd": "400000",
        "insuranceVnd": "0",
        "importDutyRatePct": "45.00",
        "sctRatePct": "65.00",
        "vatCategory": "standard_10"
      }
    }
  ],
  "params": {
    "vn2026": {
      "expressValueThresholdVnd": "1000000",
      "expressDutyThresholdVnd": "100000",
      "generalValueThresholdVnd": "500000",
      "generalDutyThresholdVnd": "50000",
      "expressCustomsFeeVnd": "10000",
      "generalCustomsFeeVnd": "20000",
      "vatReducedBps": "800",
      "vatStandardBps": "1000",
      "vatEssentialBps": "500",
      "vatNonTaxableBps": "0"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "one",
      "op": "const",
      "value": {
        "int": "1"
      }
    },
    {
      "id": "bpsDenom",
      "op": "const",
      "value": {
        "int": "10000"
      }
    },
    {
      "id": "fobPlusFreight",
      "op": "math.add",
      "args": [
        "$in.fobVnd",
        "$in.freightVnd"
      ]
    },
    {
      "id": "customsValueVnd",
      "op": "math.add",
      "args": [
        "$n.fobPlusFreight",
        "$in.insuranceVnd"
      ]
    },
    {
      "id": "cifGtZero",
      "op": "logic.gt",
      "args": [
        "$n.customsValueVnd",
        "$n.zero"
      ]
    },
    {
      "id": "guardCifNum",
      "op": "logic.if",
      "args": [
        "$n.cifGtZero",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardCifPositive",
      "op": "round.clamp",
      "args": [
        "$n.guardCifNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "fobVnd"
    },
    {
      "id": "rawImportDutyVnd",
      "op": "math.mulDivRound",
      "args": [
        "$n.customsValueVnd",
        "$in.importDutyRatePct",
        "$n.bpsDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isExpress",
      "op": "logic.eq",
      "args": [
        "$in.shipmentType",
        "express_postal"
      ]
    },
    {
      "id": "expressValExempt",
      "op": "logic.lte",
      "args": [
        "$n.customsValueVnd",
        "$p.expressValueThresholdVnd"
      ]
    },
    {
      "id": "expressDutyExempt",
      "op": "logic.lte",
      "args": [
        "$n.rawImportDutyVnd",
        "$p.expressDutyThresholdVnd"
      ]
    },
    {
      "id": "expressExemptBool",
      "op": "logic.or",
      "args": [
        "$n.expressValExempt",
        "$n.expressDutyExempt"
      ]
    },
    {
      "id": "generalValExempt",
      "op": "logic.lte",
      "args": [
        "$n.customsValueVnd",
        "$p.generalValueThresholdVnd"
      ]
    },
    {
      "id": "generalDutyExempt",
      "op": "logic.lte",
      "args": [
        "$n.rawImportDutyVnd",
        "$p.generalDutyThresholdVnd"
      ]
    },
    {
      "id": "generalExemptBool",
      "op": "logic.or",
      "args": [
        "$n.generalValExempt",
        "$n.generalDutyExempt"
      ]
    },
    {
      "id": "importDutyExempt",
      "op": "logic.if",
      "args": [
        "$n.isExpress",
        "$n.expressExemptBool",
        "$n.generalExemptBool"
      ]
    },
    {
      "id": "importDutyVnd",
      "op": "logic.if",
      "args": [
        "$n.importDutyExempt",
        "$n.zero",
        "$n.rawImportDutyVnd"
      ]
    },
    {
      "id": "importDutySavedVnd",
      "op": "logic.if",
      "args": [
        "$n.importDutyExempt",
        "$n.rawImportDutyVnd",
        "$n.zero"
      ]
    },
    {
      "id": "sctEqZero",
      "op": "logic.eq",
      "args": [
        "$in.sctRatePct",
        "$n.zero"
      ]
    },
    {
      "id": "sctGtZero",
      "op": "logic.gt",
      "args": [
        "$in.sctRatePct",
        "$n.zero"
      ]
    },
    {
      "id": "isVatStandard10",
      "op": "logic.eq",
      "args": [
        "$in.vatCategory",
        "standard_10"
      ]
    },
    {
      "id": "guardSctVatBool",
      "op": "logic.or",
      "args": [
        "$n.sctEqZero",
        "$n.isVatStandard10"
      ]
    },
    {
      "id": "guardSctVatNum",
      "op": "logic.if",
      "args": [
        "$n.guardSctVatBool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardSctVat",
      "op": "round.clamp",
      "args": [
        "$n.guardSctVatNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "vatCategory"
    },
    {
      "id": "notDutyExempt",
      "op": "logic.not",
      "args": [
        "$n.importDutyExempt"
      ]
    },
    {
      "id": "guardSctDutyExemptBool",
      "op": "logic.or",
      "args": [
        "$n.sctEqZero",
        "$n.notDutyExempt"
      ]
    },
    {
      "id": "guardSctDutyExemptNum",
      "op": "logic.if",
      "args": [
        "$n.guardSctDutyExemptBool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardSctDutyExempt",
      "op": "round.clamp",
      "args": [
        "$n.guardSctDutyExemptNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "sctRatePct"
    },
    {
      "id": "sctTaxableBaseVnd",
      "op": "math.add",
      "args": [
        "$n.customsValueVnd",
        "$n.importDutyVnd"
      ]
    },
    {
      "id": "rawSctVnd",
      "op": "math.mulDivRound",
      "args": [
        "$n.sctTaxableBaseVnd",
        "$in.sctRatePct",
        "$n.bpsDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "sctVnd",
      "op": "logic.if",
      "args": [
        "$n.sctGtZero",
        "$n.rawSctVnd",
        "$n.zero"
      ]
    },
    {
      "id": "isVatReduced8",
      "op": "logic.eq",
      "args": [
        "$in.vatCategory",
        "reduced_8"
      ]
    },
    {
      "id": "isVatEssential5",
      "op": "logic.eq",
      "args": [
        "$in.vatCategory",
        "essential_5"
      ]
    },
    {
      "id": "vatRateEssOrZero",
      "op": "logic.if",
      "args": [
        "$n.isVatEssential5",
        "$p.vatEssentialBps",
        "$p.vatNonTaxableBps"
      ]
    },
    {
      "id": "vatRateStdOrLower",
      "op": "logic.if",
      "args": [
        "$n.isVatStandard10",
        "$p.vatStandardBps",
        "$n.vatRateEssOrZero"
      ]
    },
    {
      "id": "vatRateBps",
      "op": "logic.if",
      "args": [
        "$n.isVatReduced8",
        "$p.vatReducedBps",
        "$n.vatRateStdOrLower"
      ]
    },
    {
      "id": "vatTaxableBaseVnd",
      "op": "math.add",
      "args": [
        "$n.sctTaxableBaseVnd",
        "$n.sctVnd"
      ]
    },
    {
      "id": "vatRateGtZero",
      "op": "logic.gt",
      "args": [
        "$n.vatRateBps",
        "$n.zero"
      ]
    },
    {
      "id": "rawVatVnd",
      "op": "math.mulDivRound",
      "args": [
        "$n.vatTaxableBaseVnd",
        "$n.vatRateBps",
        "$n.bpsDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "vatVnd",
      "op": "logic.if",
      "args": [
        "$n.vatRateGtZero",
        "$n.rawVatVnd",
        "$n.zero"
      ]
    },
    {
      "id": "customsFeeVnd",
      "op": "logic.if",
      "args": [
        "$n.isExpress",
        "$p.expressCustomsFeeVnd",
        "$p.generalCustomsFeeVnd"
      ]
    },
    {
      "id": "dutyPlusSct",
      "op": "math.add",
      "args": [
        "$n.importDutyVnd",
        "$n.sctVnd"
      ]
    },
    {
      "id": "totalTaxesVnd",
      "op": "math.add",
      "args": [
        "$n.dutyPlusSct",
        "$n.vatVnd"
      ],
      "requires": [
        "$n.guardCifPositive",
        "$n.guardSctVat",
        "$n.guardSctDutyExempt"
      ]
    },
    {
      "id": "totalGovernmentChargesVnd",
      "op": "math.add",
      "args": [
        "$n.totalTaxesVnd",
        "$n.customsFeeVnd"
      ],
      "requires": [
        "$n.guardCifPositive",
        "$n.guardSctVat",
        "$n.guardSctDutyExempt"
      ]
    },
    {
      "id": "totalLandedCostVnd",
      "op": "math.add",
      "args": [
        "$n.customsValueVnd",
        "$n.totalGovernmentChargesVnd"
      ],
      "requires": [
        "$n.guardCifPositive",
        "$n.guardSctVat",
        "$n.guardSctDutyExempt"
      ]
    },
    {
      "id": "effectiveTaxRateBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalTaxesVnd",
        "$n.bpsDenom",
        "$n.customsValueVnd"
      ],
      "rounding": "HALF_UP",
      "requires": [
        "$n.guardCifPositive",
        "$n.guardSctVat",
        "$n.guardSctDutyExempt"
      ]
    }
  ],
  "outputs": [
    {
      "id": "customsValueVnd",
      "ref": "$n.customsValueVnd",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "rawImportDutyVnd",
      "ref": "$n.rawImportDutyVnd",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "importDutyExempt",
      "ref": "$n.importDutyExempt",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "importDutyVnd",
      "ref": "$n.importDutyVnd",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "importDutySavedVnd",
      "ref": "$n.importDutySavedVnd",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "sctTaxableBaseVnd",
      "ref": "$n.sctTaxableBaseVnd",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "sctVnd",
      "ref": "$n.sctVnd",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "vatRateBps",
      "ref": "$n.vatRateBps",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "vatTaxableBaseVnd",
      "ref": "$n.vatTaxableBaseVnd",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "vatVnd",
      "ref": "$n.vatVnd",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "customsFeeVnd",
      "ref": "$n.customsFeeVnd",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalTaxesVnd",
      "ref": "$n.totalTaxesVnd",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalGovernmentChargesVnd",
      "ref": "$n.totalGovernmentChargesVnd",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "totalLandedCostVnd",
      "ref": "$n.totalLandedCostVnd",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "effectiveTaxRateBps",
      "ref": "$n.effectiveTaxRateBps",
      "type": "integer",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "totalGovernmentChargesVnd",
          "importDutyVnd",
          "vatVnd",
          "totalLandedCostVnd"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "vn-01-express-800k-duty-exempt-vat-8pct",
      "vn-02-express-1m-exact-boundary-duty-exempt",
      "vn-03-express-1000001-cliff-full-duty",
      "vn-04-express-2m-5pct-mtt-100k-exempt",
      "vn-05-express-laptop-25m-0duty-8vat",
      "vn-06-express-apparel-5m-20duty-8vat",
      "vn-07-express-spirits-4m-45duty-65sct-10vat",
      "vn-08-express-medical-3m-5vat",
      "vn-09-general-777775-halfup-10duty-10vat",
      "vn-10-general-400k-20duty-art29-3-exempt",
      "vn-11-general-500k-exact-boundary-exempt",
      "vn-12-general-1m-5pct-50k-duty-exempt",
      "vn-13-general-1000020-5pct-50001-taxable",
      "vn-14-express-2000020-5pct-100001-taxable",
      "vn-15-express-2000009-5pct-halfup-100k-exempt",
      "vn-16-express-art5-non-taxable-vat-zero",
      "vn-17-express-1vnd-minimal-parcel",
      "vn-18-general-500001-20duty-cliff-taxable",
      "vn-19-express-2000010-5pct-halfup-100001-taxable",
      "vn-20-general-1000009-5pct-halfup-50k-exempt",
      "vn-21-general-1000010-5pct-halfup-50001-taxable",
      "vn-22-express-10pct-excluded-telecom-metal",
      "vn-23-general-spirits-under-20deg-35sct",
      "vn-24-express-fractional-duty-rate-12-50pct",
      "vn-25-general-freight-and-insurance-cif",
      "vn-26-express-high-value-luxury-100m",
      "vn-27-general-essential-5pct-with-10duty",
      "vn-28-general-art5-non-taxable-with-duty",
      "vn-29-express-zero-fob-positive-freight",
      "vn-30-jan1-2026-window-start",
      "vn-31-jul1-2026-law108-transition",
      "vn-32-dec31-2026-window-end"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
