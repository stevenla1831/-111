import React from 'react';
import { cn } from '../lib/utils';
import { Search, Camera, ChevronUp, ChevronDown, ArrowUpDown } from 'lucide-react';

interface TagProps {
  children: React.ReactNode;
  variant?: 'green' | 'amber' | 'purple' | 'red' | 'gray';
  className?: string;
}

export function Tag({ children, variant = 'gray', className }: TagProps) {
  const variants = {
    green: 'bg-brand-green-light text-brand-green-dark',
    amber: 'bg-brand-amber-light text-brand-amber',
    purple: 'bg-brand-purple-light text-brand-purple',
    red: 'bg-brand-red-light text-brand-red',
    gray: 'bg-gray-100 text-gray-600',
  };

  return (
    <span className={cn('inline-block rounded-md px-2 py-0.5 text-[11px] font-bold', variants[variant], className)}>
      {children}
    </span>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'amber';
  children?: React.ReactNode;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
}

export function Button({ children, variant = 'primary', className, disabled, ...props }: ButtonProps) {
  const variants = {
    primary: 'bg-brand-green text-white hover:bg-brand-green-dark',
    secondary: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
    outline: 'bg-transparent border-1.5 border-gray-200 text-gray-600 hover:bg-gray-50',
    danger: 'bg-brand-red-light text-brand-red hover:bg-brand-red/10',
    amber: 'bg-brand-amber text-white hover:bg-brand-amber/90',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-semibold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
        variants[variant],
        className
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}

interface CardProps {
  title?: React.ReactNode;
  dot?: 'green' | 'amber' | 'purple';
  children: React.ReactNode;
  className?: string;
}

export function Card({ title, dot, children, className }: CardProps) {
  const dotColors = {
    green: 'bg-brand-green',
    amber: 'bg-brand-amber',
    purple: 'bg-brand-purple',
  };

  return (
    <div className={cn('animate-fade-in rounded-xl border border-gray-100 bg-white p-5 shadow-sm', className)}>
      {title && (
        <div className="mb-3.5 flex items-center gap-2 text-[15px] font-bold">
          {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dotColors[dot])} />}
          {title}
        </div>
      )}
      {children}
    </div>
  );
}

interface ModalProps {
  show: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Modal({ show, title, onClose, children, footer }: ModalProps) {
  if (!show) return null;
  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-bounce-in w-full max-w-[460px] rounded-2xl bg-white p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4.5 text-[17px] font-black">{title}</div>
        <div className="text-sm text-gray-600">{children}</div>
        {footer && <div className="mt-5 flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}

interface SearchBarProps {
  placeholder: string;
  value: string;
  onChange: (val: string) => void;
  onSearch?: () => void;
  onScan?: () => void;
}

export function SearchBar({ placeholder, value, onChange, onSearch, onScan }: SearchBarProps) {
  return (
    <div className="mb-4 flex gap-2">
      <div className="relative flex-1">
        <input
          className="w-full rounded-lg border-1.5 border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[13px] outline-none transition-all focus:border-brand-green"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onSearch?.()}
        />
      </div>
      <Button onClick={onSearch}>
        <Search className="h-4 w-4" /> 搜尋
      </Button>
      {onScan && (
        <Button variant="secondary" onClick={onScan}>
          <Camera className="h-4 w-4" /> 掃 QR
        </Button>
      )}
    </div>
  );
}

import { User } from '../types';

interface UserPreviewProps {
  user: User;
  actions?: React.ReactNode;
  showRole?: boolean;
}

export function UserPreview({ user, actions, showRole }: UserPreviewProps) {
  const roleMap = {
    admin: { label: '管理員', v: 'red' as const },
    store: { label: '店家', v: 'purple' as const },
    user: { label: '一般用戶', v: 'gray' as const },
  };
  const r = roleMap[user.role] || roleMap.user;

  return (
    <div className="animate-fade-in mb-3.5 flex items-center gap-3.5 rounded-lg border-1.5 border-brand-green bg-brand-green-light p-3.5">
      <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-brand-green text-base font-bold text-white">
        {user.pictureUrl ? (
          <img src={user.pictureUrl} className="h-11 w-11 rounded-full object-cover" alt="" referrerPolicy="no-referrer" />
        ) : (
          user.displayName?.charAt(0) || '?'
        )}
      </div>
      <div className="flex-1">
        <div className="text-sm font-bold">{user.displayName}</div>
        <div className="mt-0.5 text-[12px] text-gray-600">
          手機：{user.phone || '未綁定'}
          {showRole && (
            <>
              {' '}
              ｜ 權限：
              <Tag variant={r.v} className="text-[11px]">
                {r.label}
              </Tag>
            </>
          )}
        </div>
      </div>
      {actions && <div className="flex gap-1.5">{actions}</div>}
    </div>
  );
}

interface StoreSwitcherProps {
  stores: { storeId: string; storeName: string }[];
  active: string | null;
  onChange: (id: string | null) => void;
  showAll?: boolean;
}

export function StoreSwitcher({ stores, active, onChange, showAll }: StoreSwitcherProps) {
  return (
    <div className="mb-4 flex flex-wrap gap-1.5">
      {showAll && (
        <button
          className={cn(
            'rounded-full border-1.5 px-3.5 py-1.5 text-[12px] font-semibold transition-all',
            active === null
              ? 'border-brand-green bg-brand-green-light text-brand-green-dark'
              : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
          )}
          onClick={() => onChange(null)}
        >
          全部店家
        </button>
      )}
      {stores.map((s) => (
        <button
          key={s.storeId}
          className={cn(
            'rounded-full border-1.5 px-3.5 py-1.5 text-[12px] font-semibold transition-all',
            active === s.storeId
              ? 'border-brand-green bg-brand-green-light text-brand-green-dark'
              : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
          )}
          onClick={() => onChange(s.storeId)}
        >
          {s.storeName}
        </button>
      ))}
    </div>
  );
}

interface DataTableProps {
  headers: { label: string; key?: string; sortable?: boolean }[];
  rows: React.ReactNode[][];
  emptyText?: string;
  onSort?: (key: string, direction: 'asc' | 'desc') => void;
  sortConfig?: { key: string; direction: 'asc' | 'desc' } | null;
  onSearch?: (val: string) => void;
  searchValue?: string;
}

export function DataTable({ headers, rows, emptyText, onSort, sortConfig, onSearch, searchValue }: DataTableProps) {
  return (
    <div className="space-y-4">
      {onSearch && (
        <div className="relative max-w-xs">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pr-4 pl-9 text-[13px] outline-none focus:border-brand-green"
            placeholder="快速篩選..."
            value={searchValue}
            onChange={(e) => onSearch(e.target.value)}
          />
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr>
              {headers.map((h, i) => (
                <th
                  key={i}
                  className={cn(
                    "border-b-1.5 border-gray-100 px-3 py-2.5 text-left text-[12px] font-bold tracking-wider text-gray-400 whitespace-nowrap",
                    h.sortable && "cursor-pointer hover:text-gray-600"
                  )}
                  onClick={() => h.sortable && h.key && onSort?.(h.key, sortConfig?.key === h.key && sortConfig.direction === 'asc' ? 'desc' : 'asc')}
                >
                  <div className="flex items-center gap-1">
                    {h.label}
                    {h.sortable && (
                      <span className="text-gray-300">
                        {sortConfig?.key === h.key ? (
                          sortConfig.direction === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
                        ) : (
                          <ArrowUpDown className="h-3 w-3" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={headers.length} className="px-6 py-6 text-center text-[13px] text-gray-400">
                  {emptyText || '尚無資料'}
                </td>
              </tr>
            )}
            {rows.map((row, i) => (
              <tr key={i} className="transition-colors hover:bg-gray-50">
                {row.map((cell, j) => (
                  <td key={j} className="border-b border-gray-100 px-3 py-2.5">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  color?: string;
  change?: string;
}

export function StatCard({ label, value, color, change }: StatCardProps) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4.5 shadow-sm">
      <div className="mb-1.5 text-[12px] text-gray-400">{label}</div>
      <div className="text-[26px] font-black" style={{ color: color || 'var(--color-gray-800)' }}>
        {value}
      </div>
      {change && <div className="mt-1 text-[12px] text-gray-400">{change}</div>}
    </div>
  );
}

export function StockBar({ pct, color }: { pct: number; color?: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color || 'var(--color-brand-green)' }}
        />
      </div>
      <span className="min-w-[32px] text-right text-[11px] text-gray-400">{pct}%</span>
    </div>
  );
}

export function FieldLabel({ children }: { children: React.ReactNode }) {
  return <div className="mb-1.5 text-[12px] font-bold text-gray-600">{children}</div>;
}

interface FieldInputProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> {
  type?: string;
  rows?: number;
  placeholder?: string;
  value?: string | number | readonly string[];
  onChange?: React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  className?: string;
}

export function FieldInput({ placeholder, value, onChange, rows, className, ...props }: FieldInputProps) {
  const baseClass =
    'w-full rounded-lg border-1.5 border-gray-200 bg-gray-50 px-3 py-2.5 text-[13px] text-gray-800 outline-none transition-all focus:border-brand-green resize-none';

  if (rows) {
    return (
      <textarea
        className={cn(baseClass, className)}
        placeholder={placeholder}
        value={value as string}
        onChange={onChange as any}
        rows={rows}
        {...(props as any)}
      />
    );
  }

  return (
    <input
      className={cn(baseClass, className)}
      placeholder={placeholder}
      value={value}
      onChange={onChange as any}
      {...props as any}
    />
  );
}

export function FieldSelect({
  value,
  onChange,
  children,
  className,
}: {
  value: string;
  onChange: (val: string) => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <select
      className={cn(
        'w-full rounded-lg border-1.5 border-gray-200 bg-gray-50 px-3 py-2.5 text-[13px] text-gray-800 outline-none transition-all focus:border-brand-green',
        className
      )}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {children}
    </select>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (val: boolean) => void; label?: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-3">
      <div className="relative">
        <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <div
          className={cn(
            'h-6 w-11 rounded-full transition-colors',
            checked ? 'bg-brand-green' : 'bg-gray-200'
          )}
        />
        <div
          className={cn(
            'absolute top-1 left-1 h-4 w-4 rounded-full bg-white transition-transform',
            checked ? 'translate-x-5' : 'translate-x-0'
          )}
        />
      </div>
      {label && <span className="text-[13px] font-medium text-gray-700">{label}</span>}
    </label>
  );
}

export function Toast({ message, type, onDone }: { message: string; type: 'success' | 'error'; onDone: () => void }) {
  React.useEffect(() => {
    const t = setTimeout(onDone, 3000);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div
      className={cn(
        'animate-slide-up fixed bottom-8 left-1/2 z-[1000] w-full max-w-[320px] -translate-x-1/2 rounded-xl px-5 py-3 text-center text-[13px] text-white shadow-xl',
        type === 'error' ? 'bg-brand-red' : 'bg-brand-green'
      )}
    >
      {message}
    </div>
  );
}
