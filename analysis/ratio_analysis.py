"""財務比率分析範例

讀取 data/sample_companies.csv，計算各公司各年度的財務比率與偵探警訊，
印在畫面上，並另存成 analysis/ratios_output.csv（可用 Excel 開啟）。

只用 Python 內建模組，不必安裝任何套件：
    python analysis/ratio_analysis.py

公式與網站「分析實驗室」相同；資產負債表科目一律用期末數。
"""
import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "sample_companies.csv"
OUTPUT = ROOT / "analysis" / "ratios_output.csv"


def load(path):
    """讀 CSV，數字欄位轉成數值。"""
    rows = []
    with open(path, encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            rows.append({k: (v if k == "公司" else float(v)) for k, v in row.items()})
    return rows


def ratios(d):
    """回傳 {比率名稱: 數值}。"""
    return {
        "毛利率": (d["營業收入"] - d["營業成本"]) / d["營業收入"],
        "營業利益率": d["營業利益"] / d["營業收入"],
        "淨利率": d["本期淨利"] / d["營業收入"],
        "ROA": d["本期淨利"] / d["資產總計"],
        "ROE": d["本期淨利"] / d["權益總計"],
        "總資產周轉率": d["營業收入"] / d["資產總計"],
        "權益乘數": d["資產總計"] / d["權益總計"],
        "應收帳款收現天數": d["應收帳款"] / d["營業收入"] * 365,
        "存貨周轉天數": d["存貨"] / d["營業成本"] * 365,
        "流動比率": d["流動資產合計"] / d["流動負債"],
        "速動比率": (d["流動資產合計"] - d["存貨"]) / d["流動負債"],
        "負債比率": d["負債總計"] / d["資產總計"],
        "盈餘品質": d["營業活動現金流量"] / d["本期淨利"],
        "自由現金流量": d["營業活動現金流量"] - d["資本支出"],
    }


def red_flags(d, prev):
    """和網站相同的簡易警訊規則。"""
    r = ratios(d)
    flags = []
    if r["盈餘品質"] < 0.8:
        flags.append("獲利沒有變成現金")
    if r["自由現金流量"] < 0:
        flags.append("自由現金流量為負")
    if r["流動比率"] < 1:
        flags.append("短期償債壓力")
    if r["負債比率"] > 0.6:
        flags.append("負債偏高")
    if prev:
        rev_g = d["營業收入"] / prev["營業收入"] - 1
        if d["應收帳款"] / prev["應收帳款"] - 1 - rev_g > 0.2:
            flags.append("應收帳款暴增")
        if d["存貨"] / prev["存貨"] - 1 - rev_g > 0.2:
            flags.append("存貨堆積")
        if d["長期借款"] > prev["長期借款"] * 1.3 and d["長期借款"] > prev["長期借款"]:
            flags.append("借款大增")
    return flags


PERCENT = {"毛利率", "營業利益率", "淨利率", "ROA", "ROE", "負債比率"}


def show(name, v):
    if name in PERCENT:
        return f"{v * 100:.1f}%"
    if name.endswith("天數"):
        return str(int(v + 0.5))  # 四捨五入，和網站一致
    if name == "自由現金流量":
        return f"{v:,.0f}"
    return f"{v:.2f}"


def main():
    rows = load(DATA)
    results = []
    prev_by_company = {}
    for d in sorted(rows, key=lambda x: (x["公司"], x["年度"])):
        prev = prev_by_company.get(d["公司"])
        r = ratios(d)
        flags = red_flags(d, prev)
        results.append((d["公司"], int(d["年度"]), r, flags))
        prev_by_company[d["公司"]] = d

    names = list(results[0][2].keys())
    for company, year, r, flags in results:
        print(f"\n=== {company} {year} ===")
        for n in names:
            print(f"  {n:<10}{show(n, r[n]):>12}")
        print("  警訊：" + ("、".join(flags) if flags else "無"))

    with open(OUTPUT, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(["公司", "年度", *names, "警訊"])
        for company, year, r, flags in results:
            w.writerow([company, year, *[round(r[n], 4) for n in names], "、".join(flags)])
    print(f"\n已存檔：{OUTPUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
