# 財務分析 (Financial Analysis)

公開的財務分析學習與實作專案，收錄財務報表分析的方法、範例與程式碼。

🌐 網站：<https://chyang123-mcu.github.io/financial-analysis/>

## 網站內容

| 頁面 | 內容 |
|---|---|
| [首頁](index.html) | 學習路線與範例公司介紹 |
| [比率分析](notes/ratio-analysis.html) | 獲利、效率、償債、現金流量四大類比率與小測驗 |
| [杜邦分析](notes/dupont.html) | ROE ＝ 淨利率 × 總資產周轉率 × 權益乘數，兩家公司對照 |
| [現金流量分析](notes/cash-flow.html) | 三種現金流、盈餘品質、自由現金流量 |
| [分析實驗室](lab.html) | 選公司與年度自動算出比率、杜邦樹與警訊，也能輸入自己的數字 |
| [偵探任務](case.html) | 互動案例：晨光咖啡營收大成長，現金卻變少，要不要借錢給它？ |

## 資料夾

- `notes/`：財務分析概念筆記（比率分析、杜邦分析、現金流量分析）
- `data/`：範例資料，兩家虛構公司三年的財務報表（CSV 與網站用的 JS）。見 [data/README.md](data/README.md)
- `analysis/`：Python 腳本與 Excel 公式範例。見 [analysis/README.md](analysis/README.md)
- `assets/`：網站共用的樣式與計算程式

網站是純 HTML／CSS／JavaScript，不需要建置，直接用瀏覽器開啟 `index.html` 也能使用。

範例公司與數字皆為虛構，僅供教學使用；若加入真實資料，請只使用公開資訊，勿放入機密或個資。

## 授權
MIT License
