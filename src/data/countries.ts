import type { ContinentId, ContinentMeta, CountryInfo, SixContinentId } from '../types/travel'

export const CONTINENTS: ContinentMeta[] = [
  { id: 'asia', nameZh: '亚洲', nameEn: 'Asia', badge: '🌏', sovereignTotal: 48 },
  { id: 'europe', nameZh: '欧洲', nameEn: 'Europe', badge: '🌍', sovereignTotal: 44 },
  { id: 'africa', nameZh: '非洲', nameEn: 'Africa', badge: '🌍', sovereignTotal: 54 },
  { id: 'north_america', nameZh: '北美洲', nameEn: 'North America', badge: '🌎', sovereignTotal: 23 },
  { id: 'south_america', nameZh: '南美洲', nameEn: 'South America', badge: '🌎', sovereignTotal: 12 },
  { id: 'oceania', nameZh: '大洋洲', nameEn: 'Oceania', badge: '🏝️', sovereignTotal: 14 },
  { id: 'antarctica', nameZh: '南极洲', nameEn: 'Antarctica', badge: '🐧', sovereignTotal: 0 },
]

export const SIX_CONTINENTS: Array<ContinentMeta & { id: SixContinentId }> = CONTINENTS.filter(
  (c): c is ContinentMeta & { id: SixContinentId } => c.id !== 'antarctica'
)

export const CONTINENT_BY_ID: Record<ContinentId, ContinentMeta> = CONTINENTS.reduce(
  (acc, item) => {
    acc[item.id] = item
    return acc
  },
  {} as Record<ContinentId, ContinentMeta>
)

export const SOVEREIGN_TOTAL = 195

export const COUNTRIES: CountryInfo[] = [
  // ======================== 亚洲 (48) ========================
  { code: 'AF', numericId: '004', nameZh: '阿富汗', nameEn: 'Afghanistan', continent: 'asia', coords: [67.71, 33.94] },
  { code: 'AM', numericId: '051', nameZh: '亚美尼亚', nameEn: 'Armenia', continent: 'asia', coords: [45.04, 40.07] },
  { code: 'AZ', numericId: '031', nameZh: '阿塞拜疆', nameEn: 'Azerbaijan', continent: 'asia', coords: [47.58, 40.14] },
  { code: 'BH', numericId: '048', nameZh: '巴林', nameEn: 'Bahrain', continent: 'asia', coords: [50.55, 26.07] },
  { code: 'BD', numericId: '050', nameZh: '孟加拉国', nameEn: 'Bangladesh', continent: 'asia', coords: [90.36, 23.68] },
  { code: 'BT', numericId: '064', nameZh: '不丹', nameEn: 'Bhutan', continent: 'asia', coords: [90.43, 27.51] },
  { code: 'BN', numericId: '096', nameZh: '文莱', nameEn: 'Brunei', continent: 'asia', coords: [114.73, 4.54] },
  { code: 'KH', numericId: '116', nameZh: '柬埔寨', nameEn: 'Cambodia', continent: 'asia', coords: [104.99, 12.57] },
  { code: 'CN', numericId: '156', nameZh: '中国', nameEn: 'China', continent: 'asia', coords: [104.2, 35.86] },
  { code: 'CY', numericId: '196', nameZh: '塞浦路斯', nameEn: 'Cyprus', continent: 'asia', coords: [33.43, 35.13] },
  { code: 'GE', numericId: '268', nameZh: '格鲁吉亚', nameEn: 'Georgia', continent: 'asia', coords: [43.36, 42.32] },
  { code: 'IN', numericId: '356', nameZh: '印度', nameEn: 'India', continent: 'asia', coords: [78.96, 20.59] },
  { code: 'ID', numericId: '360', nameZh: '印度尼西亚', nameEn: 'Indonesia', continent: 'asia', coords: [113.92, -0.79] },
  { code: 'IR', numericId: '364', nameZh: '伊朗', nameEn: 'Iran', continent: 'asia', coords: [53.69, 32.43] },
  { code: 'IQ', numericId: '368', nameZh: '伊拉克', nameEn: 'Iraq', continent: 'asia', coords: [43.68, 33.22] },
  { code: 'IL', numericId: '376', nameZh: '以色列', nameEn: 'Israel', continent: 'asia', coords: [34.85, 31.05] },
  { code: 'JP', numericId: '392', nameZh: '日本', nameEn: 'Japan', continent: 'asia', coords: [138.25, 36.2] },
  { code: 'JO', numericId: '400', nameZh: '约旦', nameEn: 'Jordan', continent: 'asia', coords: [36.24, 30.59] },
  { code: 'KZ', numericId: '398', nameZh: '哈萨克斯坦', nameEn: 'Kazakhstan', continent: 'asia', coords: [66.92, 48.02] },
  { code: 'KW', numericId: '414', nameZh: '科威特', nameEn: 'Kuwait', continent: 'asia', coords: [47.48, 29.31] },
  { code: 'KG', numericId: '417', nameZh: '吉尔吉斯斯坦', nameEn: 'Kyrgyzstan', continent: 'asia', coords: [74.77, 41.2] },
  { code: 'LA', numericId: '418', nameZh: '老挝', nameEn: 'Laos', continent: 'asia', coords: [102.5, 19.86] },
  { code: 'LB', numericId: '422', nameZh: '黎巴嫩', nameEn: 'Lebanon', continent: 'asia', coords: [35.86, 33.85] },
  { code: 'MY', numericId: '458', nameZh: '马来西亚', nameEn: 'Malaysia', continent: 'asia', coords: [101.98, 4.21] },
  { code: 'MV', numericId: '462', nameZh: '马尔代夫', nameEn: 'Maldives', continent: 'asia', coords: [73.22, 3.2] },
  { code: 'MN', numericId: '496', nameZh: '蒙古', nameEn: 'Mongolia', continent: 'asia', coords: [103.85, 46.86] },
  { code: 'MM', numericId: '104', nameZh: '缅甸', nameEn: 'Myanmar', continent: 'asia', coords: [95.96, 21.92] },
  { code: 'NP', numericId: '524', nameZh: '尼泊尔', nameEn: 'Nepal', continent: 'asia', coords: [84.12, 28.39] },
  { code: 'KP', numericId: '408', nameZh: '朝鲜', nameEn: 'North Korea', continent: 'asia', coords: [127.51, 40.34] },
  { code: 'OM', numericId: '512', nameZh: '阿曼', nameEn: 'Oman', continent: 'asia', coords: [55.98, 21.47] },
  { code: 'PK', numericId: '586', nameZh: '巴基斯坦', nameEn: 'Pakistan', continent: 'asia', coords: [69.35, 30.38] },
  { code: 'PS', numericId: '275', nameZh: '巴勒斯坦', nameEn: 'Palestine', continent: 'asia', coords: [35.23, 31.95] },
  { code: 'PH', numericId: '608', nameZh: '菲律宾', nameEn: 'Philippines', continent: 'asia', coords: [121.77, 12.88] },
  { code: 'QA', numericId: '634', nameZh: '卡塔尔', nameEn: 'Qatar', continent: 'asia', coords: [51.18, 25.35] },
  { code: 'SA', numericId: '682', nameZh: '沙特阿拉伯', nameEn: 'Saudi Arabia', continent: 'asia', coords: [45.08, 23.89] },
  { code: 'SG', numericId: '702', nameZh: '新加坡', nameEn: 'Singapore', continent: 'asia', coords: [103.82, 1.35] },
  { code: 'KR', numericId: '410', nameZh: '韩国', nameEn: 'South Korea', continent: 'asia', coords: [127.77, 35.91] },
  { code: 'LK', numericId: '144', nameZh: '斯里兰卡', nameEn: 'Sri Lanka', continent: 'asia', coords: [80.77, 7.87] },
  { code: 'SY', numericId: '760', nameZh: '叙利亚', nameEn: 'Syria', continent: 'asia', coords: [38.99, 34.8] },
  { code: 'TJ', numericId: '762', nameZh: '塔吉克斯坦', nameEn: 'Tajikistan', continent: 'asia', coords: [71.28, 38.86] },
  { code: 'TH', numericId: '764', nameZh: '泰国', nameEn: 'Thailand', continent: 'asia', coords: [100.99, 15.87] },
  { code: 'TL', numericId: '626', nameZh: '东帝汶', nameEn: 'Timor-Leste', continent: 'asia', coords: [125.73, -8.87] },
  { code: 'TR', numericId: '792', nameZh: '土耳其', nameEn: 'Turkey', continent: 'asia', coords: [35.24, 38.96] },
  { code: 'TM', numericId: '795', nameZh: '土库曼斯坦', nameEn: 'Turkmenistan', continent: 'asia', coords: [59.56, 38.97] },
  { code: 'AE', numericId: '784', nameZh: '阿拉伯联合酋长国', nameEn: 'United Arab Emirates', continent: 'asia', coords: [53.85, 23.42] },
  { code: 'UZ', numericId: '860', nameZh: '乌兹别克斯坦', nameEn: 'Uzbekistan', continent: 'asia', coords: [64.59, 41.38] },
  { code: 'VN', numericId: '704', nameZh: '越南', nameEn: 'Vietnam', continent: 'asia', coords: [108.28, 14.06] },
  { code: 'YE', numericId: '887', nameZh: '也门', nameEn: 'Yemen', continent: 'asia', coords: [48.52, 15.55] },

  // ======================== 欧洲 (44) ========================
  { code: 'AL', numericId: '008', nameZh: '阿尔巴尼亚', nameEn: 'Albania', continent: 'europe', coords: [20.17, 41.15] },
  { code: 'AD', numericId: '020', nameZh: '安道尔', nameEn: 'Andorra', continent: 'europe', coords: [1.52, 42.51] },
  { code: 'AT', numericId: '040', nameZh: '奥地利', nameEn: 'Austria', continent: 'europe', coords: [14.55, 47.52] },
  { code: 'BY', numericId: '112', nameZh: '白俄罗斯', nameEn: 'Belarus', continent: 'europe', coords: [27.95, 53.71] },
  { code: 'BE', numericId: '056', nameZh: '比利时', nameEn: 'Belgium', continent: 'europe', coords: [4.47, 50.5] },
  { code: 'BA', numericId: '070', nameZh: '波黑', nameEn: 'Bosnia and Herzegovina', continent: 'europe', coords: [17.68, 43.92] },
  { code: 'BG', numericId: '100', nameZh: '保加利亚', nameEn: 'Bulgaria', continent: 'europe', coords: [25.49, 42.73] },
  { code: 'HR', numericId: '191', nameZh: '克罗地亚', nameEn: 'Croatia', continent: 'europe', coords: [15.2, 45.1] },
  { code: 'CZ', numericId: '203', nameZh: '捷克', nameEn: 'Czechia', continent: 'europe', coords: [15.47, 49.82] },
  { code: 'DK', numericId: '208', nameZh: '丹麦', nameEn: 'Denmark', continent: 'europe', coords: [9.5, 56.26] },
  { code: 'EE', numericId: '233', nameZh: '爱沙尼亚', nameEn: 'Estonia', continent: 'europe', coords: [25.01, 58.6] },
  { code: 'FI', numericId: '246', nameZh: '芬兰', nameEn: 'Finland', continent: 'europe', coords: [25.75, 61.92] },
  { code: 'FR', numericId: '250', nameZh: '法国', nameEn: 'France', continent: 'europe', coords: [2.21, 46.23] },
  { code: 'DE', numericId: '276', nameZh: '德国', nameEn: 'Germany', continent: 'europe', coords: [10.45, 51.17] },
  { code: 'GR', numericId: '300', nameZh: '希腊', nameEn: 'Greece', continent: 'europe', coords: [21.82, 39.07] },
  { code: 'HU', numericId: '348', nameZh: '匈牙利', nameEn: 'Hungary', continent: 'europe', coords: [19.5, 47.16] },
  { code: 'IS', numericId: '352', nameZh: '冰岛', nameEn: 'Iceland', continent: 'europe', coords: [-19.02, 64.96] },
  { code: 'IE', numericId: '372', nameZh: '爱尔兰', nameEn: 'Ireland', continent: 'europe', coords: [-8.24, 53.41] },
  { code: 'IT', numericId: '380', nameZh: '意大利', nameEn: 'Italy', continent: 'europe', coords: [12.57, 41.87] },
  { code: 'LV', numericId: '428', nameZh: '拉脱维亚', nameEn: 'Latvia', continent: 'europe', coords: [24.6, 56.88] },
  { code: 'LI', numericId: '438', nameZh: '列支敦士登', nameEn: 'Liechtenstein', continent: 'europe', coords: [9.56, 47.17] },
  { code: 'LT', numericId: '440', nameZh: '立陶宛', nameEn: 'Lithuania', continent: 'europe', coords: [23.88, 55.17] },
  { code: 'LU', numericId: '442', nameZh: '卢森堡', nameEn: 'Luxembourg', continent: 'europe', coords: [6.13, 49.82] },
  { code: 'MT', numericId: '470', nameZh: '马耳他', nameEn: 'Malta', continent: 'europe', coords: [14.38, 35.94] },
  { code: 'MD', numericId: '498', nameZh: '摩尔多瓦', nameEn: 'Moldova', continent: 'europe', coords: [28.37, 47.41] },
  { code: 'MC', numericId: '492', nameZh: '摩纳哥', nameEn: 'Monaco', continent: 'europe', coords: [7.42, 43.74] },
  { code: 'ME', numericId: '499', nameZh: '黑山', nameEn: 'Montenegro', continent: 'europe', coords: [19.37, 42.71] },
  { code: 'NL', numericId: '528', nameZh: '荷兰', nameEn: 'Netherlands', continent: 'europe', coords: [5.29, 52.13] },
  { code: 'MK', numericId: '807', nameZh: '北马其顿', nameEn: 'North Macedonia', continent: 'europe', coords: [21.75, 41.61] },
  { code: 'NO', numericId: '578', nameZh: '挪威', nameEn: 'Norway', continent: 'europe', coords: [8.47, 60.47] },
  { code: 'PL', numericId: '616', nameZh: '波兰', nameEn: 'Poland', continent: 'europe', coords: [19.15, 51.92] },
  { code: 'PT', numericId: '620', nameZh: '葡萄牙', nameEn: 'Portugal', continent: 'europe', coords: [-8.22, 39.4] },
  { code: 'RO', numericId: '642', nameZh: '罗马尼亚', nameEn: 'Romania', continent: 'europe', coords: [24.97, 45.94] },
  { code: 'RU', numericId: '643', nameZh: '俄罗斯', nameEn: 'Russia', continent: 'europe', coords: [95.0, 61.52] },
  { code: 'SM', numericId: '674', nameZh: '圣马力诺', nameEn: 'San Marino', continent: 'europe', coords: [12.46, 43.94] },
  { code: 'RS', numericId: '688', nameZh: '塞尔维亚', nameEn: 'Serbia', continent: 'europe', coords: [21.01, 44.02] },
  { code: 'SK', numericId: '703', nameZh: '斯洛伐克', nameEn: 'Slovakia', continent: 'europe', coords: [19.7, 48.67] },
  { code: 'SI', numericId: '705', nameZh: '斯洛文尼亚', nameEn: 'Slovenia', continent: 'europe', coords: [14.99, 46.15] },
  { code: 'ES', numericId: '724', nameZh: '西班牙', nameEn: 'Spain', continent: 'europe', coords: [-3.75, 40.46] },
  { code: 'SE', numericId: '752', nameZh: '瑞典', nameEn: 'Sweden', continent: 'europe', coords: [18.64, 60.13] },
  { code: 'CH', numericId: '756', nameZh: '瑞士', nameEn: 'Switzerland', continent: 'europe', coords: [8.23, 46.82] },
  { code: 'UA', numericId: '804', nameZh: '乌克兰', nameEn: 'Ukraine', continent: 'europe', coords: [31.17, 48.38] },
  { code: 'GB', numericId: '826', nameZh: '英国', nameEn: 'United Kingdom', continent: 'europe', coords: [-3.44, 55.38] },
  { code: 'VA', numericId: '336', nameZh: '梵蒂冈', nameEn: 'Vatican City', continent: 'europe', coords: [12.45, 41.9] },

  // ======================== 非洲 (54) ========================
  { code: 'DZ', numericId: '012', nameZh: '阿尔及利亚', nameEn: 'Algeria', continent: 'africa', coords: [1.66, 28.03] },
  { code: 'AO', numericId: '024', nameZh: '安哥拉', nameEn: 'Angola', continent: 'africa', coords: [17.87, -11.2] },
  { code: 'BJ', numericId: '204', nameZh: '贝宁', nameEn: 'Benin', continent: 'africa', coords: [2.32, 9.31] },
  { code: 'BW', numericId: '072', nameZh: '博茨瓦纳', nameEn: 'Botswana', continent: 'africa', coords: [24.68, -22.33] },
  { code: 'BF', numericId: '854', nameZh: '布基纳法索', nameEn: 'Burkina Faso', continent: 'africa', coords: [-1.56, 12.24] },
  { code: 'BI', numericId: '108', nameZh: '布隆迪', nameEn: 'Burundi', continent: 'africa', coords: [29.92, -3.37] },
  { code: 'CV', numericId: '132', nameZh: '佛得角', nameEn: 'Cabo Verde', continent: 'africa', coords: [-23.63, 15.12] },
  { code: 'CM', numericId: '120', nameZh: '喀麦隆', nameEn: 'Cameroon', continent: 'africa', coords: [12.35, 7.37] },
  { code: 'CF', numericId: '140', nameZh: '中非', nameEn: 'Central African Republic', continent: 'africa', coords: [20.94, 6.61] },
  { code: 'TD', numericId: '148', nameZh: '乍得', nameEn: 'Chad', continent: 'africa', coords: [18.73, 15.45] },
  { code: 'KM', numericId: '174', nameZh: '科摩罗', nameEn: 'Comoros', continent: 'africa', coords: [43.33, -11.65] },
  { code: 'CG', numericId: '178', nameZh: '刚果（布）', nameEn: 'Republic of the Congo', continent: 'africa', coords: [15.83, -0.23] },
  { code: 'CD', numericId: '180', nameZh: '刚果（金）', nameEn: 'Democratic Republic of the Congo', continent: 'africa', coords: [21.76, -4.04] },
  { code: 'CI', numericId: '384', nameZh: '科特迪瓦', nameEn: "Côte d'Ivoire", continent: 'africa', coords: [-5.55, 7.54] },
  { code: 'DJ', numericId: '262', nameZh: '吉布提', nameEn: 'Djibouti', continent: 'africa', coords: [42.59, 11.83] },
  { code: 'EG', numericId: '818', nameZh: '埃及', nameEn: 'Egypt', continent: 'africa', coords: [30.8, 26.82] },
  { code: 'GQ', numericId: '226', nameZh: '赤道几内亚', nameEn: 'Equatorial Guinea', continent: 'africa', coords: [10.27, 1.65] },
  { code: 'ER', numericId: '232', nameZh: '厄立特里亚', nameEn: 'Eritrea', continent: 'africa', coords: [39.78, 15.18] },
  { code: 'SZ', numericId: '748', nameZh: '斯威士兰', nameEn: 'Eswatini', continent: 'africa', coords: [31.47, -26.52] },
  { code: 'ET', numericId: '231', nameZh: '埃塞俄比亚', nameEn: 'Ethiopia', continent: 'africa', coords: [40.49, 9.15] },
  { code: 'GA', numericId: '266', nameZh: '加蓬', nameEn: 'Gabon', continent: 'africa', coords: [11.61, -0.8] },
  { code: 'GM', numericId: '270', nameZh: '冈比亚', nameEn: 'Gambia', continent: 'africa', coords: [-15.31, 13.44] },
  { code: 'GH', numericId: '288', nameZh: '加纳', nameEn: 'Ghana', continent: 'africa', coords: [-1.02, 7.95] },
  { code: 'GN', numericId: '324', nameZh: '几内亚', nameEn: 'Guinea', continent: 'africa', coords: [-9.7, 9.95] },
  { code: 'GW', numericId: '624', nameZh: '几内亚比绍', nameEn: 'Guinea-Bissau', continent: 'africa', coords: [-15.18, 11.8] },
  { code: 'KE', numericId: '404', nameZh: '肯尼亚', nameEn: 'Kenya', continent: 'africa', coords: [37.91, -0.02] },
  { code: 'LS', numericId: '426', nameZh: '莱索托', nameEn: 'Lesotho', continent: 'africa', coords: [28.23, -29.61] },
  { code: 'LR', numericId: '430', nameZh: '利比里亚', nameEn: 'Liberia', continent: 'africa', coords: [-9.43, 6.43] },
  { code: 'LY', numericId: '434', nameZh: '利比亚', nameEn: 'Libya', continent: 'africa', coords: [17.23, 26.34] },
  { code: 'MG', numericId: '450', nameZh: '马达加斯加', nameEn: 'Madagascar', continent: 'africa', coords: [46.87, -18.77] },
  { code: 'MW', numericId: '454', nameZh: '马拉维', nameEn: 'Malawi', continent: 'africa', coords: [34.3, -13.25] },
  { code: 'ML', numericId: '466', nameZh: '马里', nameEn: 'Mali', continent: 'africa', coords: [-4.0, 17.57] },
  { code: 'MR', numericId: '478', nameZh: '毛里塔尼亚', nameEn: 'Mauritania', continent: 'africa', coords: [-10.94, 21.01] },
  { code: 'MU', numericId: '480', nameZh: '毛里求斯', nameEn: 'Mauritius', continent: 'africa', coords: [57.55, -20.35] },
  { code: 'MA', numericId: '504', nameZh: '摩洛哥', nameEn: 'Morocco', continent: 'africa', coords: [-7.09, 31.79] },
  { code: 'MZ', numericId: '508', nameZh: '莫桑比克', nameEn: 'Mozambique', continent: 'africa', coords: [35.53, -18.67] },
  { code: 'NA', numericId: '516', nameZh: '纳米比亚', nameEn: 'Namibia', continent: 'africa', coords: [18.49, -22.96] },
  { code: 'NE', numericId: '562', nameZh: '尼日尔', nameEn: 'Niger', continent: 'africa', coords: [8.08, 17.61] },
  { code: 'NG', numericId: '566', nameZh: '尼日利亚', nameEn: 'Nigeria', continent: 'africa', coords: [8.68, 9.08] },
  { code: 'RW', numericId: '646', nameZh: '卢旺达', nameEn: 'Rwanda', continent: 'africa', coords: [29.87, -1.94] },
  { code: 'ST', numericId: '678', nameZh: '圣多美和普林西比', nameEn: 'Sao Tome and Principe', continent: 'africa', coords: [6.61, 0.19] },
  { code: 'SN', numericId: '686', nameZh: '塞内加尔', nameEn: 'Senegal', continent: 'africa', coords: [-14.45, 14.5] },
  { code: 'SC', numericId: '690', nameZh: '塞舌尔', nameEn: 'Seychelles', continent: 'africa', coords: [55.49, -4.68] },
  { code: 'SL', numericId: '694', nameZh: '塞拉利昂', nameEn: 'Sierra Leone', continent: 'africa', coords: [-11.78, 8.46] },
  { code: 'SO', numericId: '706', nameZh: '索马里', nameEn: 'Somalia', continent: 'africa', coords: [46.2, 5.15] },
  { code: 'ZA', numericId: '710', nameZh: '南非', nameEn: 'South Africa', continent: 'africa', coords: [22.94, -30.56] },
  { code: 'SS', numericId: '728', nameZh: '南苏丹', nameEn: 'South Sudan', continent: 'africa', coords: [31.31, 6.88] },
  { code: 'SD', numericId: '729', nameZh: '苏丹', nameEn: 'Sudan', continent: 'africa', coords: [30.22, 12.86] },
  { code: 'TZ', numericId: '834', nameZh: '坦桑尼亚', nameEn: 'Tanzania', continent: 'africa', coords: [34.89, -6.37] },
  { code: 'TG', numericId: '768', nameZh: '多哥', nameEn: 'Togo', continent: 'africa', coords: [0.82, 8.62] },
  { code: 'TN', numericId: '788', nameZh: '突尼斯', nameEn: 'Tunisia', continent: 'africa', coords: [9.54, 33.89] },
  { code: 'UG', numericId: '800', nameZh: '乌干达', nameEn: 'Uganda', continent: 'africa', coords: [32.29, 1.37] },
  { code: 'ZM', numericId: '894', nameZh: '赞比亚', nameEn: 'Zambia', continent: 'africa', coords: [27.85, -13.13] },
  { code: 'ZW', numericId: '716', nameZh: '津巴布韦', nameEn: 'Zimbabwe', continent: 'africa', coords: [29.15, -19.02] },

  // ======================== 北美洲 (23) ========================
  { code: 'AG', numericId: '028', nameZh: '安提瓜和巴布达', nameEn: 'Antigua and Barbuda', continent: 'north_america', coords: [-61.8, 17.06] },
  { code: 'BS', numericId: '044', nameZh: '巴哈马', nameEn: 'Bahamas', continent: 'north_america', coords: [-77.4, 25.03] },
  { code: 'BB', numericId: '052', nameZh: '巴巴多斯', nameEn: 'Barbados', continent: 'north_america', coords: [-59.54, 13.19] },
  { code: 'BZ', numericId: '084', nameZh: '伯利兹', nameEn: 'Belize', continent: 'north_america', coords: [-88.5, 17.19] },
  { code: 'CA', numericId: '124', nameZh: '加拿大', nameEn: 'Canada', continent: 'north_america', coords: [-106.35, 56.13] },
  { code: 'CR', numericId: '188', nameZh: '哥斯达黎加', nameEn: 'Costa Rica', continent: 'north_america', coords: [-83.75, 9.75] },
  { code: 'CU', numericId: '192', nameZh: '古巴', nameEn: 'Cuba', continent: 'north_america', coords: [-77.78, 21.52] },
  { code: 'DM', numericId: '212', nameZh: '多米尼克', nameEn: 'Dominica', continent: 'north_america', coords: [-61.37, 15.41] },
  { code: 'DO', numericId: '214', nameZh: '多米尼加共和国', nameEn: 'Dominican Republic', continent: 'north_america', coords: [-70.16, 18.74] },
  { code: 'SV', numericId: '222', nameZh: '萨尔瓦多', nameEn: 'El Salvador', continent: 'north_america', coords: [-88.9, 13.79] },
  { code: 'GD', numericId: '308', nameZh: '格林纳达', nameEn: 'Grenada', continent: 'north_america', coords: [-61.68, 12.12] },
  { code: 'GT', numericId: '320', nameZh: '危地马拉', nameEn: 'Guatemala', continent: 'north_america', coords: [-90.23, 15.78] },
  { code: 'HT', numericId: '332', nameZh: '海地', nameEn: 'Haiti', continent: 'north_america', coords: [-72.29, 18.97] },
  { code: 'HN', numericId: '340', nameZh: '洪都拉斯', nameEn: 'Honduras', continent: 'north_america', coords: [-86.24, 15.2] },
  { code: 'JM', numericId: '388', nameZh: '牙买加', nameEn: 'Jamaica', continent: 'north_america', coords: [-77.3, 18.11] },
  { code: 'MX', numericId: '484', nameZh: '墨西哥', nameEn: 'Mexico', continent: 'north_america', coords: [-102.55, 23.63] },
  { code: 'NI', numericId: '558', nameZh: '尼加拉瓜', nameEn: 'Nicaragua', continent: 'north_america', coords: [-85.21, 12.87] },
  { code: 'PA', numericId: '591', nameZh: '巴拿马', nameEn: 'Panama', continent: 'north_america', coords: [-80.78, 8.54] },
  { code: 'KN', numericId: '659', nameZh: '圣基茨和尼维斯', nameEn: 'Saint Kitts and Nevis', continent: 'north_america', coords: [-62.78, 17.36] },
  { code: 'LC', numericId: '662', nameZh: '圣卢西亚', nameEn: 'Saint Lucia', continent: 'north_america', coords: [-60.98, 13.91] },
  { code: 'VC', numericId: '670', nameZh: '圣文森特和格林纳丁斯', nameEn: 'Saint Vincent and the Grenadines', continent: 'north_america', coords: [-61.29, 12.98] },
  { code: 'TT', numericId: '780', nameZh: '特立尼达和多巴哥', nameEn: 'Trinidad and Tobago', continent: 'north_america', coords: [-61.22, 10.69] },
  { code: 'US', numericId: '840', nameZh: '美国', nameEn: 'United States', continent: 'north_america', coords: [-95.71, 37.09] },

  // ======================== 南美洲 (12) ========================
  { code: 'AR', numericId: '032', nameZh: '阿根廷', nameEn: 'Argentina', continent: 'south_america', coords: [-63.62, -38.42] },
  { code: 'BO', numericId: '068', nameZh: '玻利维亚', nameEn: 'Bolivia', continent: 'south_america', coords: [-63.59, -16.29] },
  { code: 'BR', numericId: '076', nameZh: '巴西', nameEn: 'Brazil', continent: 'south_america', coords: [-51.93, -14.24] },
  { code: 'CL', numericId: '152', nameZh: '智利', nameEn: 'Chile', continent: 'south_america', coords: [-71.54, -35.68] },
  { code: 'CO', numericId: '170', nameZh: '哥伦比亚', nameEn: 'Colombia', continent: 'south_america', coords: [-74.3, 4.57] },
  { code: 'EC', numericId: '218', nameZh: '厄瓜多尔', nameEn: 'Ecuador', continent: 'south_america', coords: [-78.18, -1.83] },
  { code: 'GY', numericId: '328', nameZh: '圭亚那', nameEn: 'Guyana', continent: 'south_america', coords: [-58.93, 4.86] },
  { code: 'PY', numericId: '600', nameZh: '巴拉圭', nameEn: 'Paraguay', continent: 'south_america', coords: [-58.44, -23.44] },
  { code: 'PE', numericId: '604', nameZh: '秘鲁', nameEn: 'Peru', continent: 'south_america', coords: [-75.02, -9.19] },
  { code: 'SR', numericId: '740', nameZh: '苏里南', nameEn: 'Suriname', continent: 'south_america', coords: [-56.03, 3.92] },
  { code: 'UY', numericId: '858', nameZh: '乌拉圭', nameEn: 'Uruguay', continent: 'south_america', coords: [-55.77, -32.52] },
  { code: 'VE', numericId: '862', nameZh: '委内瑞拉', nameEn: 'Venezuela', continent: 'south_america', coords: [-66.59, 6.42] },

  // ======================== 大洋洲 (14) ========================
  { code: 'AU', numericId: '036', nameZh: '澳大利亚', nameEn: 'Australia', continent: 'oceania', coords: [133.78, -25.27] },
  { code: 'FJ', numericId: '242', nameZh: '斐济', nameEn: 'Fiji', continent: 'oceania', coords: [178.07, -17.71] },
  { code: 'KI', numericId: '296', nameZh: '基里巴斯', nameEn: 'Kiribati', continent: 'oceania', coords: [-168.73, 1.87] },
  { code: 'MH', numericId: '584', nameZh: '马绍尔群岛', nameEn: 'Marshall Islands', continent: 'oceania', coords: [171.18, 7.13] },
  { code: 'FM', numericId: '583', nameZh: '密克罗尼西亚', nameEn: 'Micronesia', continent: 'oceania', coords: [150.55, 7.43] },
  { code: 'NR', numericId: '520', nameZh: '瑙鲁', nameEn: 'Nauru', continent: 'oceania', coords: [166.93, -0.52] },
  { code: 'NZ', numericId: '554', nameZh: '新西兰', nameEn: 'New Zealand', continent: 'oceania', coords: [174.89, -40.9] },
  { code: 'PW', numericId: '585', nameZh: '帕劳', nameEn: 'Palau', continent: 'oceania', coords: [134.58, 7.51] },
  { code: 'PG', numericId: '598', nameZh: '巴布亚新几内亚', nameEn: 'Papua New Guinea', continent: 'oceania', coords: [143.96, -6.31] },
  { code: 'WS', numericId: '882', nameZh: '萨摩亚', nameEn: 'Samoa', continent: 'oceania', coords: [-172.1, -13.76] },
  { code: 'SB', numericId: '090', nameZh: '所罗门群岛', nameEn: 'Solomon Islands', continent: 'oceania', coords: [160.16, -9.65] },
  { code: 'TO', numericId: '776', nameZh: '汤加', nameEn: 'Tonga', continent: 'oceania', coords: [-175.2, -21.18] },
  { code: 'TV', numericId: '798', nameZh: '图瓦卢', nameEn: 'Tuvalu', continent: 'oceania', coords: [177.65, -7.11] },
  { code: 'VU', numericId: '548', nameZh: '瓦努阿图', nameEn: 'Vanuatu', continent: 'oceania', coords: [166.96, -15.38] },

  // ======================== 地区与特别行政区 (Territories) ========================
  { code: 'HK', numericId: '344', nameZh: '中国香港', nameEn: 'Hong Kong', continent: 'asia', isTerritory: true, coords: [114.17, 22.32] },
  { code: 'MO', numericId: '446', nameZh: '中国澳门', nameEn: 'Macao', continent: 'asia', isTerritory: true, coords: [113.54, 22.19] },
  { code: 'TW', numericId: '158', nameZh: '中国台湾', nameEn: 'Taiwan', continent: 'asia', isTerritory: true, coords: [120.96, 23.7] },
  { code: 'PR', numericId: '630', nameZh: '波多黎各', nameEn: 'Puerto Rico', continent: 'north_america', isTerritory: true, coords: [-66.59, 18.22] },
  { code: 'GL', numericId: '304', nameZh: '格陵兰', nameEn: 'Greenland', continent: 'north_america', isTerritory: true, coords: [-42.6, 71.71] },
  { code: 'PF', numericId: '258', nameZh: '法属波利尼西亚', nameEn: 'French Polynesia', continent: 'oceania', isTerritory: true, coords: [-149.41, -17.68] },
  { code: 'GU', numericId: '316', nameZh: '关岛', nameEn: 'Guam', continent: 'oceania', isTerritory: true, coords: [144.79, 13.44] },
  { code: 'BM', numericId: '060', nameZh: '百慕大', nameEn: 'Bermuda', continent: 'north_america', isTerritory: true, coords: [-64.75, 32.31] },
  { code: 'KY', numericId: '136', nameZh: '开曼群岛', nameEn: 'Cayman Islands', continent: 'north_america', isTerritory: true, coords: [-81.25, 19.31] },
  { code: 'AW', numericId: '533', nameZh: '阿鲁巴', nameEn: 'Aruba', continent: 'north_america', isTerritory: true, coords: [-69.97, 12.52] },
  { code: 'CW', numericId: '531', nameZh: '库拉索', nameEn: 'Curacao', continent: 'north_america', isTerritory: true, coords: [-68.99, 12.17] },
  { code: 'FO', numericId: '234', nameZh: '法罗群岛', nameEn: 'Faroe Islands', continent: 'europe', isTerritory: true, coords: [-6.91, 61.89] },
  { code: 'GI', numericId: '292', nameZh: '直布罗陀', nameEn: 'Gibraltar', continent: 'europe', isTerritory: true, coords: [-5.35, 36.14] },
  { code: 'NC', numericId: '540', nameZh: '新喀里多尼亚', nameEn: 'New Caledonia', continent: 'oceania', isTerritory: true, coords: [165.62, -20.9] },
  { code: 'RE', numericId: '638', nameZh: '留尼汪', nameEn: 'Reunion', continent: 'africa', isTerritory: true, coords: [55.54, -21.12] },
  { code: 'FK', numericId: '238', nameZh: '福克兰群岛', nameEn: 'Falkland Islands', continent: 'south_america', isTerritory: true, coords: [-59.52, -51.8] },
  { code: 'EH', numericId: '732', nameZh: '西撒哈拉', nameEn: 'Western Sahara', continent: 'africa', isTerritory: true, coords: [-12.89, 24.22] },
  { code: 'XK', numericId: '983', nameZh: '科索沃', nameEn: 'Kosovo', continent: 'europe', isTerritory: true, coords: [20.9, 42.6] },
  { code: 'AQ', numericId: '010', nameZh: '南极洲', nameEn: 'Antarctica', continent: 'antarctica', isTerritory: true, coords: [0.0, -78.0] },
]

export const SOVEREIGN_COUNTRIES: CountryInfo[] = COUNTRIES.filter((c) => !c.isTerritory)

export const COUNTRY_BY_CODE: Record<string, CountryInfo> = COUNTRIES.reduce(
  (acc, item) => {
    acc[item.code] = item
    return acc
  },
  {} as Record<string, CountryInfo>
)

export const COUNTRY_BY_NUMERIC_ID: Record<string, CountryInfo> = COUNTRIES.reduce(
  (acc, item) => {
    acc[item.numericId] = item
    return acc
  },
  {} as Record<string, CountryInfo>
)

export const COUNTRY_BY_EN_NAME: Record<string, CountryInfo> = COUNTRIES.reduce(
  (acc, item) => {
    acc[item.nameEn.toLowerCase()] = item
    return acc
  },
  {} as Record<string, CountryInfo>
)
