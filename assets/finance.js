// 財務比率計算（網頁與筆記共用）
// 為了好教好算，資產負債表科目一律用「期末數」；正式分析常用「期初＋期末」平均。
(function () {
  const RATIOS = [
    // 獲利能力
    { key: 'grossMargin', group: '獲利能力', name: '毛利率', unit: '%', formula: '(營業收入 − 營業成本) ÷ 營業收入', calc: d => (d.revenue - d.cogs) / d.revenue, good: 'high', tip: '每賣 100 元，扣掉進貨或生產成本後剩多少。' },
    { key: 'opMargin', group: '獲利能力', name: '營業利益率', unit: '%', formula: '營業利益 ÷ 營業收入', calc: d => d.op_income / d.revenue, good: 'high', tip: '本業（扣掉營業費用後）的賺錢能力。' },
    { key: 'netMargin', group: '獲利能力', name: '淨利率', unit: '%', formula: '本期淨利 ÷ 營業收入', calc: d => d.net_income / d.revenue, good: 'high', tip: '杜邦分析第一個因子。' },
    { key: 'roa', group: '獲利能力', name: '資產報酬率 ROA', unit: '%', formula: '本期淨利 ÷ 資產總計', calc: d => d.net_income / d.total_assets, good: 'high', tip: '公司用全部資產能賺多少。' },
    { key: 'roe', group: '獲利能力', name: '股東權益報酬率 ROE', unit: '%', formula: '本期淨利 ÷ 權益總計', calc: d => d.net_income / d.equity, good: 'high', tip: '股東投入的每 100 元能賺多少。' },
    // 經營效率
    { key: 'assetTurnover', group: '經營效率', name: '總資產周轉率', unit: '次', formula: '營業收入 ÷ 資產總計', calc: d => d.revenue / d.total_assets, good: 'high', tip: '杜邦分析第二個因子：資產被「用」得多勤快。' },
    { key: 'arDays', group: '經營效率', name: '應收帳款收現天數', unit: '天', formula: '應收帳款 ÷ 營業收入 × 365', calc: d => d.receivables / d.revenue * 365, good: 'low', tip: '賣出去後平均要幾天才收到錢。突然變長要小心。' },
    { key: 'invDays', group: '經營效率', name: '存貨周轉天數', unit: '天', formula: '存貨 ÷ 營業成本 × 365', calc: d => d.inventory / d.cogs * 365, good: 'low', tip: '貨平均放幾天才賣掉。' },
    // 償債能力
    { key: 'currentRatio', group: '償債能力', name: '流動比率', unit: '倍', formula: '流動資產 ÷ 流動負債', calc: d => d.current_assets / d.current_liab, good: 'high', tip: '一年內能變現的資產，能還一年內到期的債幾次。' },
    { key: 'quickRatio', group: '償債能力', name: '速動比率', unit: '倍', formula: '(流動資產 − 存貨) ÷ 流動負債', calc: d => (d.current_assets - d.inventory) / d.current_liab, good: 'high', tip: '不靠賣存貨的還債能力，更保守。' },
    { key: 'debtRatio', group: '償債能力', name: '負債比率', unit: '%', formula: '負債總計 ÷ 資產總計', calc: d => d.total_liab / d.total_assets, good: 'low', tip: '資產中有多少是借來的。' },
    { key: 'equityMultiplier', group: '償債能力', name: '權益乘數', unit: '倍', formula: '資產總計 ÷ 權益總計', calc: d => d.total_assets / d.equity, good: 'mid', tip: '杜邦分析第三個因子：財務槓桿。' },
    { key: 'interestCover', group: '償債能力', name: '利息保障倍數', unit: '倍', formula: '營業利益 ÷ 利息費用', calc: d => d.interest ? d.op_income / d.interest : null, good: 'high', tip: '賺的錢夠付利息幾次；沒有借款就不適用。' },
    // 現金流量
    { key: 'cfoToNi', group: '現金流量', name: '盈餘品質（營業現金流 ÷ 淨利）', unit: '倍', formula: '營業活動現金流量 ÷ 本期淨利', calc: d => d.cfo / d.net_income, good: 'high', tip: '帳上的獲利有多少真的收到現金。長期低於 1 要追查。' },
    { key: 'fcf', group: '現金流量', name: '自由現金流量', unit: '千元', formula: '營業活動現金流量 − 資本支出', calc: d => d.cfo - d.capex, good: 'high', tip: '本業賺到、扣掉必要投資後，真正可自由運用的現金。' },
    { key: 'cfoToCl', group: '現金流量', name: '現金流量比率', unit: '%', formula: '營業活動現金流量 ÷ 流動負債', calc: d => d.cfo / d.current_liab, good: 'high', tip: '靠本業現金就能還多少短期負債。' },
  ];

  function calcAll(d) {
    const out = {};
    RATIOS.forEach(r => { out[r.key] = r.calc(d); });
    return out;
  }

  function fmt(v, unit) {
    if (v === null || v === undefined || !isFinite(v)) return '—';
    if (unit === '%') return (v * 100).toFixed(1) + '%';
    if (unit === '天') return v.toFixed(0) + ' 天';
    if (unit === '千元') return Math.round(v).toLocaleString('zh-TW');
    return v.toFixed(2) + ' ' + unit;
  }

  function money(v) {
    return Math.round(v).toLocaleString('zh-TW');
  }

  // 偵探警訊：比較今年與去年
  function redFlags(d, prev) {
    const r = calcAll(d);
    const flags = [];
    if (r.cfoToNi < 0.8) flags.push({ level: 'high', title: '獲利沒有變成現金', text: `營業現金流只有淨利的 ${(r.cfoToNi * 100).toFixed(0)}%。帳上有賺，錢卻沒進來。` });
    if (r.fcf < 0) flags.push({ level: 'mid', title: '自由現金流量為負', text: `扣掉資本支出後少了 ${money(-r.fcf)} 千元，要靠借錢或動用存款。` });
    if (r.currentRatio < 1) flags.push({ level: 'high', title: '短期償債壓力', text: '流動比率低於 1，一年內能變現的資產不夠還一年內到期的債。' });
    if (r.debtRatio > 0.6) flags.push({ level: 'mid', title: '負債偏高', text: `負債比率 ${(r.debtRatio * 100).toFixed(0)}%，超過六成。` });
    if (prev) {
      const p = calcAll(prev);
      const revG = d.revenue / prev.revenue - 1;
      const arG = d.receivables / prev.receivables - 1;
      const invG = d.inventory / prev.inventory - 1;
      if (arG - revG > 0.2) flags.push({ level: 'high', title: '應收帳款暴增', text: `營收成長 ${(revG * 100).toFixed(0)}%，應收帳款卻成長 ${(arG * 100).toFixed(0)}%。收現天數從 ${p.arDays.toFixed(0)} 天變 ${r.arDays.toFixed(0)} 天：可能放寬賒銷，甚至是虛增營收。` });
      if (invG - revG > 0.2) flags.push({ level: 'mid', title: '存貨堆積', text: `存貨成長 ${(invG * 100).toFixed(0)}%，遠高於營收成長 ${(revG * 100).toFixed(0)}%。可能賣不動或備貨過多。` });
      if (d.long_debt > prev.long_debt * 1.3 && d.long_debt - prev.long_debt > 0) flags.push({ level: 'mid', title: '借款大增', text: `長期借款從 ${money(prev.long_debt)} 增加到 ${money(d.long_debt)} 千元。` });
    }
    return flags;
  }

  window.Finance = { RATIOS, calcAll, fmt, money, redFlags };
})();
