import type { TravelTrip } from '../../types/travel'

export const trip2024Japan: TravelTrip = {
  id: '2024-japan',
  title: '东京与关西秋日散步',
  seasonLabel: '2024 秋',
  startDate: '2024-11-08',
  endDate: '2024-11-14',
  daysCount: 7,
  countryCodes: ['JP'],
  routeSummary: ['东京', '镰仓', '京都', '宇治'],
  cover: './demo/skyline.svg',
  summary:
    '没有赶景点的一周，顺着电车线逛书店、看海、喝抹茶，在刚转凉的十一月街头慢慢散步。',
  days: [
    {
      day: 1,
      date: '2024.11.08',
      title: '东京湾的蓝色暮色与下北泽小巷',
      stops: ['代代木公园', '下北泽', '涩谷天桥'],
      note: '从天桥上往下看，下班的车流与远方亮起灯光的摩天大楼连成一片。微凉的晚风吹过来，感觉一座城市的节奏突然慢了下来。',
      photos: [
        {
          src: './demo/skyline.svg',
          caption: '夜色刚落下时的城市高楼轮廓',
          location: '东京',
        },
        {
          src: './demo/street.svg',
          caption: '夕阳照在居民区窄窄的电线杆小巷里',
          location: '下北泽',
        },
      ],
    },
    {
      day: 2,
      date: '2024.11.11',
      title: '京都清水寺清晨与宇治川的风',
      stops: ['二年坂', '清水寺', '宇治川', '平等院'],
      note: '七点出门避开了人潮，木质老房子在晨光里安静得只听得见脚步声。午后坐电车去宇治，捧着热热的焙茶拿铁在河边晒太阳。',
      photos: [
        {
          src: './demo/lagoon.svg',
          caption: '宇治川旁安静的水面与远山',
          location: '宇治',
        },
      ],
    },
  ],
}
