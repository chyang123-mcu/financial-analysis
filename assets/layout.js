// 共用的頁首與頁尾。每頁在 <body data-root="./"> 或 "../" 標出回到網站根目錄的路徑。
(function () {
  const root = document.body.dataset.root || './';
  const here = location.pathname.split('/').pop() || 'index.html';
  const links = [
    ['index.html', '首頁'],
    ['notes/ratio-analysis.html', '比率分析'],
    ['notes/dupont.html', '杜邦分析'],
    ['notes/cash-flow.html', '現金流量分析'],
    ['lab.html', '分析實驗室'],
    ['case.html', '偵探任務'],
  ];
  const nav = links.map(([href, label]) => {
    const active = href.endsWith(here) ? ' class="active"' : '';
    return `<a href="${root}${href}"${active}>${label}</a>`;
  }).join('');
  const header = document.createElement('header');
  header.className = 'site';
  header.innerHTML = `<div class="wrap"><a class="brand" href="${root}index.html">財務分析<span>學習站</span></a><nav>${nav}</nav></div>`;
  document.body.prepend(header);
  const footer = document.createElement('footer');
  footer.innerHTML = '範例公司與數字皆為虛構，僅供教學使用。單位：新台幣千元。<br>' +
    `<a href="https://github.com/chyang123-mcu/financial-analysis">GitHub 原始碼</a>（MIT License）`;
  document.body.append(footer);
})();
