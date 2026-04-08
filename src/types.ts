export interface Store {
  storeId: string;
  storeName: string;
  active: boolean;
  createdAt: string;
  showStockToUsers: boolean;
  enableStampCard: boolean;
  stampsRequired: number;
  stampRewardType: 'extra_draw' | 'coupon';
  stampRewardCouponType?: string;
}

export interface User {
  uid: string;
  displayName: string;
  phone: string;
  role: 'admin' | 'store' | 'user';
  storeAccess: string[];
  pictureUrl: string;
  couponCount: number;
  note?: string;
  stamps?: Record<string, number>; // storeId -> current stamps
}

export interface CouponType {
  type: string;
  label: string;
  color: string;
  bgColor: string;
  icon: string;
}

export interface StockItem {
  type: string;
  label: string;
  available: number;
  assigned: number;
  used: number;
  total: number;
}

export interface Coupon {
  code: string;
  type: string;
  storeId: string;
  holder: string;
  method: string;
  status: 'available' | 'assigned' | 'used';
  obtainedAt?: string;
  usedAt?: string | null;
}

export interface DrawStat {
  name: string;
  count: number;
  points: number;
  lastWeek: string;
  status: 'active' | 'inactive';
}

export interface ImportLog {
  time: string;
  store: string;
  type: string;
  count: number;
  operator: string;
}
