/* Use the meaning of the card. For instance, 几 is a low table, 干 is a
   shield and 里 is a village. Those Kangxi forms don't change scripts. */
'use strict';
window.ABCTraditional=Object.freeze({
  万:'萬',贝:'貝',见:'見',妈:'媽',马:'馬',鸟:'鳥',鱼:'魚',龙:'龍',龟:'龜',黄:'黃',
  车:'車',风:'風',门:'門',问:'問',间:'間',闪:'閃',户:'戶',尘:'塵',从:'從',众:'眾',
  云:'雲',叶:'葉',开:'開',气:'氣',网:'網',虫:'蟲',讠:'言',纟:'糹',饣:'飠',钅:'釒',
  猫:'貓',东:'東',长:'長',麦:'麥',齿:'齒',飞:'飛',页:'頁',丝:'絲',专:'專',电:'電',
  齐:'齊',书:'書',灯:'燈',占:'佔',双:'雙',话:'話',语:'語',钱:'錢',树:'樹',无:'無'
});
// The Kangxi deck already contains traditional headwords such as 馬.
window.ABCSimplified=Object.freeze(Object.fromEntries(
  Array.from('戶見貝車長門頁風飛馬魚鳥麥黃齊齒龍龜韋鹵黽靑',(ch,i)=>[ch,'户见贝车长门页风飞马鱼鸟麦黄齐齿龙龟韦卤黾青'[i]])));
