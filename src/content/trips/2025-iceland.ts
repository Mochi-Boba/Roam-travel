import type { TravelTrip } from '../../types/travel'

export const trip2025Iceland: TravelTrip = {
  id: '2025-iceland',
  title: '秋日冰岛环岛 10 日',
  seasonLabel: '2025 秋',
  startDate: '2025-10-01',
  endDate: '2025-10-10',
  daysCount: 10,
  countryCodes: ['IS'],
  routeSummary: ['雷克雅未克', '黄金圈', '维克黑沙滩', '杰古沙龙冰河湖'],
  cover: './demo/glacier.svg',
  summary:
    '沿着一号公路自驾逆时针绕岛一周，在十月的荒原风声、瀑布水雾和第一道极光里，重新认识世界尽头的样子。',
  days: [
    {
      day: 1,
      date: '2025.10.01',
      title: '落地雷克雅未克，与温柔的蓝湖雾气',
      stops: ['凯夫拉维克机场', '蓝湖温泉', '雷克雅未克大教堂'],
      note: '长途飞行后直接钻进乳蓝色的地热温泉里，零度的冷空气和热气交织在脸上，疲惫一下子就散了。傍晚去市中心喝了热乎乎的羊肉汤，天边刚好挂着粉紫色的晚霞。',
      photos: [
        {
          src: './demo/glacier.svg',
          caption: '暮色刚落下的雷克雅未克湾，空气清冽透亮',
          location: '雷克雅未克',
        },
        {
          src: './demo/volcano.svg',
          caption: '火山岩地貌包裹着冒热气的温泉池',
          location: '蓝湖',
        },
      ],
    },
    {
      day: 2,
      date: '2025.10.02',
      title: '黄金圈的风：间歇泉与黄金瀑布',
      stops: ['辛格维利尔国家公园', '盖歇尔间歇泉', '黄金瀑布'],
      note: '站在欧亚与北美板块交界的裂谷之间，风大得几乎要把帽子吹走。黄金瀑布的水声轰鸣到听不见彼此说话，彩虹却稳稳地架在半空里。',
      photos: [
        {
          src: './demo/lagoon.svg',
          caption: '峡谷之间清澈得像玻璃一样的冰川融水',
          location: '辛格维利尔',
        },
        {
          src: './demo/glacier.svg',
          caption: '黄金圈沿途一望无际的秋日苔原',
          location: '冰岛南岸',
        },
      ],
    },
    {
      day: 3,
      date: '2025.10.04',
      title: '黑沙滩与冰川的风',
      stops: ['塞里雅兰瀑布', '斯科加瀑布', '维克黑沙滩'],
      note: '沿着一号公路继续向南行驶，十月的风裹挟着细雨掠过苔原。水雾在瀑布前散开，午后抵达维克镇时，乌云恰好裂开一道缝，看北大西洋的浪拍打着黑色玄武岩礁石。',
      photos: [
        {
          src: './demo/glacier.svg',
          caption: 'Seljalandsfoss · 瀑布后的水雾与风声',
          location: '塞里雅兰瀑布',
        },
        {
          src: './demo/volcano.svg',
          caption: 'Reynisfjara · 黑色砾石与海蚀柱',
          location: '维克黑沙滩',
        },
      ],
    },
  ],
}
