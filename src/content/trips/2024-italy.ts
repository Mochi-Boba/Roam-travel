import type { TravelTrip } from '../../types/travel'

export const trip2024Italy: TravelTrip = {
  id: '2024-italy',
  title: '意大利托斯卡纳与罗马夏日',
  seasonLabel: '2024 夏',
  startDate: '2024-06-15',
  endDate: '2024-06-22',
  daysCount: 8,
  countryCodes: ['IT'],
  routeSummary: ['罗马', '锡耶纳', '奥尔恰谷', '佛罗伦萨'],
  cover: './demo/arch.svg',
  summary:
    '从罗马百年拱廊的午后光影，到托斯卡纳起伏丘陵间的丝柏树小路，把地中海夏天的热风与冰淇淋味道打包带回家。',
  days: [
    {
      day: 1,
      date: '2024.06.15',
      title: '罗马阳光穿过百年拱廊',
      stops: ['斗兽场', '威尼斯广场', '万神殿', '特莱维喷泉'],
      note: '午后三点躲进古老的拱形长廊乘凉，阳光斜斜地切在斑驳石壁上，时间仿佛在这里静止了几个世纪。傍晚在街角吃了一球开心果味的 Gelato，暑气全消。',
      photos: [
        {
          src: './demo/arch.svg',
          caption: '午后斜阳下的罗马石拱与长影',
          location: '罗马老城',
        },
        {
          src: './demo/street.svg',
          caption: '赭红色外墙与木百叶窗的小巷',
          location: '特拉斯提弗列',
        },
      ],
    },
    {
      day: 2,
      date: '2024.06.18',
      title: '开进奥尔恰谷的金色麦浪',
      stops: ['皮恩扎', '奥尔恰谷', '蒙塔尔奇诺'],
      note: '离开高速拐进乡间土路，两边全是刚刚泛黄的麦田和成排的丝柏树。山顶小镇风很舒服，点一盘简单的松露意面就可以坐整个下午。',
      photos: [
        {
          src: './demo/street.svg',
          caption: '山城皮恩扎安静的石板小街',
          location: '皮恩扎',
        },
        {
          src: './demo/arch.svg',
          caption: '托斯卡纳修道院的安静回廊',
          location: '奥尔恰谷',
        },
      ],
    },
    {
      day: 3,
      date: '2024.06.21',
      title: '佛罗伦萨的橘色日落',
      stops: ['圣母百花大教堂', '老桥', '米开朗基罗广场'],
      note: '日落前半小时爬上米开朗基罗广场，整座城市的红砖屋顶被镀上一层温暖的橘金色。大家坐在台阶上吹风弹吉他，舍不得天黑。',
      photos: [
        {
          src: './demo/skyline.svg',
          caption: '暮色渐浓时亮起灯火的河岸天际线',
          location: '米开朗基罗广场',
        },
      ],
    },
  ],
}
