import { Store, User, CouponType, StockItem, Coupon, DrawStat, ImportLog } from './types';

export const STORES: Store[] = [
  { 
    storeId: 'STORE-001', 
    storeName: '白日衣衫淨 總店', 
    active: true, 
    createdAt: '2024-01-15', 
    showStockToUsers: true,
    enableStampCard: true,
    stampsRequired: 10,
    stampRewardType: 'extra_draw'
  },
  { 
    storeId: 'STORE-002', 
    storeName: '白日衣衫淨 東區店', 
    active: true, 
    createdAt: '2024-02-20', 
    showStockToUsers: false,
    enableStampCard: false,
    stampsRequired: 5,
    stampRewardType: 'coupon',
    stampRewardCouponType: '50'
  },
  { 
    storeId: 'STORE-003', 
    storeName: '白日衣衫淨 北區店', 
    active: true, 
    createdAt: '2024-03-10', 
    showStockToUsers: true,
    enableStampCard: true,
    stampsRequired: 8,
    stampRewardType: 'coupon',
    stampRewardCouponType: '20'
  },
];

export const MOCK_USERS: User[] = [
  { uid: 'U001', displayName: '林小姐', phone: '0900-111-222', role: 'admin', storeAccess: [], pictureUrl: '', couponCount: 5, note: '系統管理員', stamps: { 'STORE-001': 3 } },
  { uid: 'U002', displayName: '王先生', phone: '0900-333-444', role: 'store', storeAccess: ['STORE-001', 'STORE-002'], pictureUrl: '', couponCount: 8, note: '總店負責人', stamps: { 'STORE-001': 7 } },
  { uid: 'U003', displayName: '陳小明', phone: '0912-345-678', role: 'user', storeAccess: [], pictureUrl: '', couponCount: 3, note: '常客', stamps: { 'STORE-001': 5, 'STORE-003': 2 } },
  { uid: 'U004', displayName: '張美玲', phone: '0933-777-888', role: 'user', storeAccess: [], pictureUrl: '', couponCount: 12, note: '', stamps: { 'STORE-001': 9 } },
  { uid: 'U005', displayName: '李大華', phone: '0955-222-333', role: 'user', storeAccess: [], pictureUrl: '', couponCount: 1, note: '', stamps: { 'STORE-001': 1 } },
];

export const COUPON_TYPES: CouponType[] = [
  { type: '100', label: '100 點', color: '#d43a3a', bgColor: '#fdeaea', icon: '🔴' },
  { type: '50', label: '50 點', color: '#6c40cc', bgColor: '#f2edff', icon: '🟣' },
  { type: '20', label: '20 點', color: '#1a9e5c', bgColor: '#e6f7ef', icon: '🟢' },
];

export const MOCK_STOCK: Record<string, StockItem[]> = {
  'STORE-001': [
    { type: '100', label: '100 點', available: 18, assigned: 32, used: 0, total: 50 },
    { type: '50', label: '50 點', available: 43, assigned: 57, used: 0, total: 100 },
    { type: '20', label: '20 點', available: 89, assigned: 111, used: 0, total: 200 },
  ],
  'STORE-002': [
    { type: '100', label: '100 點', available: 5, assigned: 25, used: 0, total: 30 },
    { type: '50', label: '50 點', available: 21, assigned: 39, used: 0, total: 60 },
    { type: '20', label: '20 點', available: 67, assigned: 83, used: 0, total: 150 },
  ],
  'STORE-003': [
    { type: '100', label: '100 點', available: 22, assigned: 18, used: 0, total: 40 },
    { type: '50', label: '50 點', available: 58, assigned: 22, used: 0, total: 80 },
    { type: '20', label: '20 點', available: 104, assigned: 96, used: 0, total: 200 },
  ],
};

export const MOCK_COUPONS_ALL: Coupon[] = [
  { code: 'XTK-4521', type: '100', storeId: 'STORE-001', holder: '陳小明', method: '抽獎', status: 'assigned' },
  { code: 'PQR-9944', type: '50', storeId: 'STORE-002', holder: '林雅婷', method: '抽獎', status: 'assigned' },
  { code: 'GHJ-1122', type: '20', storeId: 'STORE-003', holder: '陳小明', method: '抽獎', status: 'used' },
  { code: 'ZZZ-8801', type: '100', storeId: 'STORE-001', holder: '—', method: '—', status: 'available' },
  { code: 'MNO-5566', type: '50', storeId: 'STORE-002', holder: '王大偉', method: '店家贈送', status: 'used' },
  { code: 'AAA-1111', type: '100', storeId: 'STORE-001', holder: '—', method: '—', status: 'available' },
  { code: 'BBB-2222', type: '20', storeId: 'STORE-003', holder: '張美玲', method: '抽獎', status: 'assigned' },
];

export const MOCK_DRAW_STATS: DrawStat[] = [
  { name: '陳小明', count: 8, points: 520, lastWeek: 'W15', status: 'active' },
  { name: '林雅婷', count: 5, points: 280, lastWeek: 'W14', status: 'active' },
  { name: '王大偉', count: 3, points: 160, lastWeek: 'W12', status: 'inactive' },
  { name: '張美玲', count: 12, points: 840, lastWeek: 'W15', status: 'active' },
];

export const MY_COUPONS: Coupon[] = [
  { code: 'XTK-4521', type: '100', storeId: 'STORE-001', holder: '陳小明', method: 'draw', status: 'assigned', obtainedAt: '2025-03-20', usedAt: null },
  { code: 'PQR-9944', type: '50', storeId: 'STORE-002', holder: '陳小明', method: 'draw', status: 'assigned', obtainedAt: '2025-03-10', usedAt: null },
  { code: 'GHJ-1122', type: '20', storeId: 'STORE-003', holder: '陳小明', method: 'draw', status: 'used', obtainedAt: '2025-02-25', usedAt: '2025-03-01' },
];

export const IMPORT_LOG: ImportLog[] = [
  { time: '04/07 14:32', store: '總店', type: '100', count: 50, operator: '林小姐' },
  { time: '04/05 10:11', store: '東區店', type: '50', count: 100, operator: '王先生' },
  { time: '04/01 09:00', store: '北區店', type: '20', count: 200, operator: '林小姐' },
];
