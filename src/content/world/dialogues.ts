import type { DialogueLine, Id } from '../../contracts/index.js';

export const mageTrainingTargetDialogues: Record<Id, DialogueLine[]> = {
  'archery-target-low-intro': [{ speaker: '低位箭靶', text: '接下星蘅的三靶試煉後，站在地面，用普通攻擊施放魔杖彈，命中同高度的靶心。' }],
  'archery-target-high-intro': [{ speaker: '高臺箭靶', text: '爬上木葉鎮西側的短梯，到與靶相同的高度站穩，再用魔杖彈命中。三座靶都命中後，回到地面，在木葉商人東側找星蘅回報。' }],
  'archery-target-far-intro': [{ speaker: '遠臺箭靶', text: '爬上木葉鎮東側的短梯，在同一平臺靠近靶心，站穩後施放魔杖彈。三座靶都命中後，回到地面，在木葉商人東側找星蘅領獎。' }],
};

export const dialogues: Record<Id, DialogueLine[]> = {
  'rogue-mentor-intro': [{ speaker: '夜嵐', text: '完成森芽的營地任務後，爬木葉鎮中央長梯到上層訓練臺找我。近身靶用普攻，連刺靶按技能1免費連刺，紅框出現後撤離。失敗可再連刺重試，完成後回來轉職領獎。' }],
  'rogue-close-intro': [{ speaker: '近身靶・普攻', text: '先找夜嵐接取試煉，再靠近本靶按普攻。短刃射程48，要在相同高度近身命中。' }],
  'rogue-double-intro': [{ speaker: '連刺靶・技能1', text: '靠近後按技能1試用免費連刺，兩段都命中後會出現900ms紅框預警，收招後走出框線。失敗可再次連刺重試。' }],
  'rogue-evade-intro': [{ speaker: '撤離訓練標', text: '對連刺靶完成兩段連刺後，讓整個身體在紅框判定前走出框線，即可完成撤離。完成試煉後，沿上層訓練臺向左找夜嵐領獎。' }],
  'mage-mentor-intro': [{ speaker: '星蘅', text: '我是研究森林符文的星蘅。完成森芽的營地任務後，來接受三靶共鳴試煉。魔杖彈不耗MP，但需要站穩施法；爬到與靶相同高度，命中三座靶後回來轉職。日後學會冰霜環可以緩速普通怪，並為閃現保留MP。' }],
  'archer-mentor-intro': [{ speaker: '青翎', text: '我是青翎，在木葉鎮教導弓術。先完成森芽的營地任務，再來接受三靶試煉；箭只會水平飛行，高臺上的箭靶需要爬到相應高度。射中後回來找我領取轉職獎勵。' }],
  'archery-target-low-intro': [{ speaker: '低位箭靶', text: '木葉鎮的地面箭靶。接取青翎的試煉後，用短弓射中靶心；交談不會完成命中目標。' }],
  'archery-target-high-intro': [{ speaker: '高臺箭靶', text: '木葉鎮西側高臺上的箭靶。爬上附近梯子，站在相同高度射擊。三座箭靶都命中後，回到地面，在鎮西側找青翎回報。' }],
  'archery-target-far-intro': [{ speaker: '遠臺箭靶', text: '木葉鎮東側高臺上的箭靶。爬上東側梯子，在射程內用短弓射中靶心。三座箭靶都命中後，回到地面，在鎮西側找青翎領獎。' }],
  'guide-intro': [
    {
      speaker: '森芽',
      text: '我是森芽，負責照看晨光營地周邊的旅人。森林裡的怪物最近變得躁動，先在營地外熟悉步伐，再回來告訴我你的發現。',
    },
  ],
  'mentor-intro': [
    {
      speaker: '岩嶺教官',
      text: '我是岩嶺教官，在木葉鎮訓練新進冒險者。先完成手邊的任務，再談劍士之路；每次受訓後都回鎮上向我報告進度。',
    },
  ],
  'merchant-intro': [
    {
      speaker: '木葉商人',
      text: '我替木葉鎮的旅人準備武器、防具與藥水。帶上金幣再選購需要的補給，冒險途中也記得回來整理背包。',
    },
  ],
  'healer-intro': [
    {
      speaker: '晨露',
      text: '我是晨露，會在木葉鎮替旅人免費恢復體力與魔力。若你剛結束戰鬥或準備出發，先靠近我休整，再確認下一段路線。',
    },
  ],
  'frost-guide-intro': [
    {
      speaker: '雪芽',
      text: '我是雪芽，負責照看霜雪群島的海岸通道。交付北路狼牙後，也可調查霜松隘道高台的航標，再回雪痕海岸報告。完成冰潮誓約並領取謝禮後，達到 Lv30 可由東門前往琥珀砂岸。',
    },
  ],
  'keeper-intro': [
    {
      speaker: '礦道守望者',
      text: '我是礦道守望者，守著赤岩山徑通往古礦的入口。古礦的封印最近很不安穩；完成教官的調查後，接下來的路由我替你安排。',
    },
  ],
  'sands-guide-intro': [
    {
      speaker: '琉砂',
      text: '我是琉砂，負責巡查琥珀砂岸的流沙通道。交付日井古道後，可接下盆地歇腳處的委託，抵達日井盆地並擊退兩隻甲蟲，再回琥珀砂岸報告。完成日井誓約後，南方航路會通往潮痕營站。',
    },
  ],
  'ruins-archivist-intro': [
    {
      speaker: '芷衡',
      text: '我是芷衡，負責記錄潮痕營站的舊航標。司鐘者倒下後，請回營站找我手動領取守誓旅冠，再接下回到木葉鎮向教官報告的歸途。',
    },
  ],
  'ruins-medic-intro': [
    {
      speaker: '青禾',
      text: '我是青禾，負責照看潮痕營站的旅人。歇好了再走，鐘聲可以等，你的傷不能。',
    },
  ],
  'ruins-pathfinder-intro': [
    {
      speaker: '行舟',
      text: '我是行舟，替舊航標記下潮汐與回聲。回營站的西門一直敞開；完成並領取「兩段回聲」後，再來找我接下誓鐘委託，從東門進入內殿。',
    },
  ],
  'ruins-stele-west-intro': [
    {
      speaker: '西回聲碑',
      text: '碑面刻著旅人的歸途，潮痕沿著石紋向西流去。更深的記錄仍被鹽霧遮住，尚未留下清晰字跡。',
    },
  ],
  'ruins-stele-east-intro': [
    {
      speaker: '東回聲碑',
      text: '碑面刻著旅人的歸途，潮痕沿著石紋向西流去。更深的記錄仍被鹽霧遮住，尚未留下清晰字跡。',
    },
  ],
  'frost-route-marker-intro': [
    {
      speaker: '霜松航標',
      text: '風雪磨去航標的漆色，石刻仍指向群島外海。若已接下雪芽的委託，請調查一次，再回雪痕海岸向她報告。',
    },
  ],
};
