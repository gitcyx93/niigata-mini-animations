// ======== 行程数据 ========
// 日期、在哪、做什么、价格，全在这里。改行程只改这个文件，不碰画面代码。字都是草稿，等主人改
const TITLE_TEXT = '妙高';                                             // 立在第 1 镜雪坡上的两个大字
const TITLE_SUB = '东京出发　6天4滑1日游';
const STOPS = [                                                       // 一镜一条
  {time: '1月29日 下午', name: '池之平温泉 Alpen Blick 滑雪场', what: '又宽又缓，适合初学者'},
  {time: '1月29日 晚上', name: '赤仓温泉', what: '夜滑'},
  {time: '每晚', name: '池之平 Hotel Alpen Blick', what: '天然黑汤温泉，连住三晚'},
  {time: '1月30日、31日', name: '还是这片坡', what: '滑一整天'},
  {time: '2月1日', name: '最后一趟', what: '晚上住松之山温泉'},
  {time: '2月2日', name: '清津峡', what: '光之隧道'},
  {time: '2月2日', name: '十日町和服工坊', what: '看振袖怎么染', more: '清酒酒造也在这一天'},
  {time: '2月2日 傍晚', name: '雪洞', what: '烤年糕'},
];
const PRICE = '每人 225,000 日元（含税）';
const INCLUDES = '巴士、5晚住宿、5早4晚餐';
const RULES = '2人成行，最多18人，6岁以上';
const MEET = '1月28日 成田机场／池袋集合';
