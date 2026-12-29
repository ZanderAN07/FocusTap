const texts={
 en:{
  modes:['Ready','Focusing','Distracted'],actions:['Start','Distracted','Resume'],
  prefs:'Settings',hide:'Hide (Esc)',stop:'End',today:'Today',sum:'Focus',median:'Median',count:'Distractions',
  empty:'No sessions ended on this day',hint:'Start or mark a distraction with ',recovery:'Back in ',done:'Ended',
  language:'Language',system:'System',dock:'Screen edge',off:'Tray only',left:'Left',right:'Right',
  position:'Position',top:'Upper',middle:'Center',bottom:'Lower',
  keys:'Shortcuts',help:'Space · Start / Distracted / Resume',finish:'Enter · End session',
  numbers:'Use 1–5 to log a reason',save:'Save',quit:'Quit',cancel:'Cancel',
  reasons:['Unsorted','Stray thought','Phone','Interruption','Stuck','Tired'],
  warning:'Shortcut unavailable. Change the modifier keys. ',read:'Cannot read ',write:'Could not save history'
 },
 zh:{
  modes:['待开始','专注中','走神中'],actions:['开始','走神','继续'],
  prefs:'设置',hide:'收起 (Esc)',stop:'结束',today:'今天',sum:'专注',median:'中位',count:'走神',
  empty:'当天没有结束的专注时段',hint:'开始或记录走神，按 ',recovery:'恢复用时 ',done:'结束',
  language:'语言',system:'跟随系统',dock:'屏幕贴边',off:'仅托盘',left:'左侧',right:'右侧',
  position:'位置',top:'靠上',middle:'居中',bottom:'靠下',
  keys:'快捷键',help:'空格 · 开始 / 走神 / 继续',finish:'Enter · 结束本次工作',
  numbers:'用数字键 1–5 直接记录原因',save:'保存',quit:'退出应用',cancel:'取消',
  reasons:['未分类','临时念头','手机诱惑','消息 / 他人','任务卡住','疲劳 / 发呆'],
  warning:'快捷键不可用，请更换组合键 ',read:'无法读取 ',write:'无法保存记录'
 }
}
function language(pref,locale){
 return ['en','zh'].includes(pref)?pref:/^zh/i.test(locale)?'zh':'en'
}
if(typeof module!=='undefined')module.exports={texts,language}
