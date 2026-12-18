import type { TravelTrip } from '../../types/travel'

export const trip2025Korea: TravelTrip = {
  id: '2025-korea',
  title: '首尔春日周末：Coldplay 星海与江南慢逛 2 日',
  seasonLabel: '2025 春',
  startDate: '2025-04-18',
  endDate: '2025-04-19',
  daysCount: 2,
  countryCodes: ['KR'],
  routeSummary: ['首尔圣水洞', '高阳综合运动场', '首尔江南'],
  cover: './photos/2025-korea/day01-01-coldplay-hearts.webp',
  heroCover: './photos/2025-korea/cover-hero.webp',
  summary:
    '春日周末飞往首尔：第一天在圣水洞喝完热气腾腾的水芹菜牛肉汤，乘地铁北上高阳综合运动场，在酷玩乐队 Moon Goggles 折射出的漫天彩虹爱心、彩色巨型气球与看台星海里大合唱到十点；次日留在江南新沙洞慢逛吃炸鸡。',
  mapData: {
    waypoints: [
      // Cities
      {
        id: 'city-seoul',
        name: '首尔',
        coords: [37.5326, 127.0246],
        kind: 'city',
        subtitle: '圣水洞 · 江南新沙洞 · 宿 首尔江南沃科酒店',
        dayNumbers: [1, 2],
        labelPos: 'right',
        hasHotel: true,
      },
      {
        id: 'city-goyang',
        name: '高阳',
        coords: [37.6769, 126.7439],
        kind: 'city',
        subtitle: '高阳综合运动场 · Coldplay 演唱会',
        dayNumbers: [1],
        labelPos: 'left',
      },

      // Hotel
      {
        id: 'hotel-seoul-voco',
        name: '首尔江南沃科酒店',
        coords: [37.5187, 127.0248],
        kind: 'hotel',
        subtitle: 'Day 01–02 入住（江南新沙洞）',
        dayNumbers: [1, 2],
      },

      // Sights: Day 01 Seongsu & Goyang Stadium
      {
        id: 'sight-seoul-seongsu',
        name: '圣水洞水芹菜牛肉汤',
        coords: [37.5425, 127.0538],
        kind: 'sight',
        subtitle: '洒满鲜绿水芹碎的牛肉汤、生牛肉拌饭与泡菜饼',
        dayNumbers: [1],
        labelPos: 'right',
      },
      {
        id: 'sight-goyang-stadium',
        name: '高阳综合运动场',
        coords: [37.6769, 126.7439],
        kind: 'sight',
        subtitle: 'Coldplay Music of the Spheres 世巡首尔场夜海与彩虹烟花',
        dayNumbers: [1],
        labelPos: 'top',
      },

      // Sights: Day 02 Gangnam & Sinsa
      {
        id: 'sight-seoul-sinsa-chicken',
        name: '江南新沙·论岘洞韩式炸鸡',
        coords: [37.514, 127.0191],
        kind: 'sight',
        subtitle: '芝士撒粉炸鸡拼盘与酥脆爆浆芝士球',
        dayNumbers: [2],
        labelPos: 'left',
      },
      {
        id: 'sight-seoul-garosugil',
        name: '新沙洞林荫道商圈',
        coords: [37.5187, 127.0248],
        kind: 'sight',
        subtitle: '沃科酒店与 Olive Young 联名街区慢逛采买',
        dayNumbers: [2],
        labelPos: 'right',
      },
    ],
    segments: [
      {
        from: [37.5326, 127.0246],
        to: [37.6769, 126.7439],
        mode: 'train',
        roundTrip: true,
        label: '地铁往返：首尔 ⇄ 高阳综合运动场',
        day: 1,
      },
    ],
  },
  days: [
    {
      day: 1,
      date: '2025.04.18',
      title: '圣水洞牛肉汤，与高阳综合运动场的 Coldplay 星海',
      stops: ['圣水洞', '高阳综合运动场'],
      transport: '首尔地铁往返高阳综合运动场',
      hotel: '首尔江南沃科酒店',
      note: '下午三点多先在圣水洞吃了一顿很地道的水芹菜烤肉与牛肉汤——清亮汤底飘着整锅切得细碎的新鲜水芹，旁边拌上生牛肉配脆萝卜片，热乎又清爽。随后一路搭地铁北上高阳综合运动场，六点进场时夕阳刚退去，圆形大屏打起“#ColdplaySeoul”蓝底彩虹条。随着看台几万只手环同时亮起荧光，主舞台喷出红紫彩烟、空中飘来五彩大星球，戴上散光眼镜，灯光瞬间化作一重又一重彩虹心形光晕把全场裹在里面，最后以“BELIEVE IN LOVE”夜空烟花收尾，嗓子喊哑才搭地铁回到江南新沙洞的沃科酒店。',
      photos: [
        {
          src: './photos/2025-korea/day01-01-coldplay-hearts.webp',
          caption: '透过 Moon Goggles 望见满场荧光与舞台灯光化作一重重彩虹爱心',
          location: '高阳综合运动场 · 高阳',
          aspect: 'landscape',
        },
        {
          src: './photos/2025-korea/day01-02-seongsu-minari-beef.webp',
          caption: '开唱前在圣水洞吃到的青绿水芹菜牛肉汤、生拌牛肉与橙黄烤红薯片',
          location: '圣水洞 · 首尔',
          aspect: 'landscape',
        },
        {
          src: './photos/2025-korea/day01-03-coldplay-seoul-screen.webp',
          caption: '开场前亮起“#ColdplaySeoul”与四色爱心的巨大圆形主屏',
          location: '高阳综合运动场 · 高阳',
          aspect: 'portrait',
        },
        {
          src: './photos/2025-korea/day01-04-coldplay-confetti-smoke.webp',
          caption: '夜场高潮处主舞台冲天而起的绯红与堇紫烟花彩雾',
          location: '高阳综合运动场 · 高阳',
          aspect: 'portrait',
        },
        {
          src: './photos/2025-korea/day01-05-coldplay-wristband-sea.webp',
          caption: '体育场看台上下连成一片的白紫星光灯海与内场大彩球',
          location: '高阳综合运动场 · 高阳',
          aspect: 'portrait',
        },
        {
          src: './photos/2025-korea/day01-06-coldplay-fireworks.webp',
          caption: '尾声响彻高阳夜空的红绿尾迹烟花与场边“BELIEVE IN LOVE”灯牌',
          location: '高阳综合运动场 · 高阳',
          aspect: 'portrait',
        },
      ],
    },
    {
      day: 2,
      date: '2025.04.19',
      title: '江南新沙洞慢逛：刚出锅的芝士炸鸡与爆浆芝士球',
      stops: ['新沙洞', '论岘洞'],
      transport: '首尔江南步行漫游',
      hotel: '首尔江南沃科酒店',
      note: '前夜演唱会唱到十点多散场，周六上午踏踏实实睡到午后，只在江南新沙与论岘洞几条小街慢慢散步。下午四点多拐进炸鸡店，直接点了一大盘刚炸好的 BHC 金黄芝士粉鸡腿鸡翅配爆浆芝士球，咸甜浓郁、外皮酥到掉渣。晚间再去新沙洞林荫道周边和 Olive Young 顺路扫货补齐日用品，拎着战利品溜达回沃科酒店休息。',
      photos: [
        {
          src: './photos/2025-korea/day02-01-bhc-cheese-chicken.webp',
          caption: '满满裹上金黄奶酪调味粉与欧芹碎的酥脆韩式炸鸡拼盘',
          location: '江南区新沙洞 · 首尔',
          aspect: 'portrait',
        },
        {
          src: './photos/2025-korea/day02-02-bhc-cheese-balls.webp',
          caption: '现炸外酥里糯、咬开满口温热拉丝芝士的焦糖色芝士球',
          location: '江南区新沙洞 · 首尔',
          aspect: 'portrait',
        },
      ],
    },
  ],
}
