import { STORES, COUPON_TYPES } from '../constants';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getWeekKey() {
  const now = new Date();
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

export function getStoreName(id: string) {
  const s = STORES.find(s => s.storeId === id);
  return s ? s.storeName : id;
}

export function getCouponTypeInfo(type: string) {
  return COUPON_TYPES.find(t => t.type === String(type)) || COUPON_TYPES[2];
}

export function randomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const c = () => chars[Math.floor(Math.random() * chars.length)];
  const n = () => Math.floor(Math.random() * 10);
  return `${c()}${c()}${c()}-${n()}${n()}${n()}${n()}`;
}
