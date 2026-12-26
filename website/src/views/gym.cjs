'use strict';
const { ico, img } = require('./parts.cjs');
const mark =
  '<svg viewBox="0 0 54 44" width="49" height="42" aria-hidden="true"><path d="M12 2h41L41 42H0Z" fill="#181b18"/><path d="M11 19h6l2-7h5l-6 20h-5l2-7H9Zm12 0h9l2-7h5l-6 20h-5l2-7h-9Zm16 0h5l-2 6h-5Z" fill="#c5fc3a"/></svg>';
const icons = [
  'Dumbbell',
  'Bike',
  'PersonStanding',
  'ArrowRight',
  'TicketCheck',
  'ScanLine',
  'History',
  'Plus',
  'Minus',
  'Check',
  'Activity',
  'DoorOpen',
  'CalendarCheck',
  'CalendarDays',
];
module.exports = (policy) => `<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex,nofollow">
<title>自律场｜校园无人健身房 · 组内样例</title>
<link rel="icon" href="assets/favicon.svg">
<link rel="stylesheet" href="assets/gym.css"></head>
<body data-page="gym">
<a class="skip" href="#panel">跳至正文</a>
<header><div class="frame top">
<a href="#book" class="brand" aria-label="自律场首页">${mark}<b>自律场</b></a>
<nav aria-label="健身房">
<a href="#book" id="book">场馆预约</a><a href="#pass" id="pass">我的预约<i hidden></i></a><a href="#history" id="history">训练记录</a>
</nav>
<a href="works.html" class="back">${ico('ArrowLeft', 17)} 返回作品</a>
</div></header>
<main class="frame">
<section class="hero">
${img('gym-hero.jpg', '健身房时段练习插图')}
<div class="hero-title">
<div class="stamp"><i></i> 组内教学样例</div>
<h1>校园无人健身房</h1>
<div class="facts"><span>${ico('Clock3', 17)}全天开放</span><span>${ico('ScanLine', 18)}自助入场</span><span>${ico('Timer', 18)}每场 60 分钟</span></div></div>
<div class="occupancy">
<div class="row"><span>当前在馆</span><span id="traffic"></span></div>
<div class="metric"><b id="people">–</b><span> / 48 人</span></div>
<div id="meter" aria-hidden="true"></div></div>
</section>
<div id="panel" tabindex="-1"></div>
<noscript>请启用 JavaScript 以查看时段和管理预约。</noscript>
</main>
<footer><div class="frame row"><span>自律场 &nbsp;·&nbsp; 组内样例</span><a href="works.html">北京高校 OPC 社区 &nbsp; / &nbsp; 作品与产品 ${ico('ArrowUpRight', 15)}</a></div></footer>
<dialog aria-labelledby="dialog-title"><div class="row"><h2 id="dialog-title"></h2><button id="close" aria-label="关闭">${ico('X', 22)}</button></div><p id="detail"></p><div class="dialog-actions"><button id="dismiss" class="secondary">返回</button><button id="accept" class="primary"></button></div></dialog>
<div id="notice" role="status"></div>
${icons.map((name) => '<template id="i-' + name + '">' + ico(name, 21) + '</template>').join('')}
<script src="assets/gym.js"></script>
</body></html>`;
