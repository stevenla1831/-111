import { useState, useCallback } from 'react';
import { UserPage } from './components/UserPage';
import { StorePage } from './components/StorePage';
import { AdminPage } from './components/AdminPage';
import { Toast } from './components/UI';
import { cn } from './lib/utils';

interface NavBarProps {
  page: string;
  onSwitch: (page: string) => void;
  currentRole: string;
}

function NavBar({ page, onSwitch, currentRole }: NavBarProps) {
  const tabs = [
    { id: 'user', label: '用戶端' },
    { id: 'store', label: '店家後台', roles: ['store', 'admin'] },
    { id: 'admin', label: '管理後台', roles: ['admin'] },
  ];

  return (
    <nav className="sticky top-0 z-100 flex h-14 items-center gap-2 border-b-1.5 border-gray-100 bg-white px-6 shadow-xs">
      <span className="text-[17px] font-black tracking-tight text-brand-green-dark">🎫 優惠抽獎系統</span>
      <div className="ml-auto flex gap-1">
        {tabs
          .filter((t) => !t.roles || t.roles.includes(currentRole))
          .map((t) => (
            <button
              key={t.id}
              className={cn(
                'rounded-lg px-4 py-1.5 text-[13px] font-medium transition-all',
                page === t.id ? 'bg-brand-green-light text-brand-green-dark' : 'text-gray-600 hover:bg-gray-50'
              )}
              onClick={() => onSwitch(t.id)}
            >
              {t.label}
            </button>
          ))}
      </div>
    </nav>
  );
}

export default function App() {
  const [page, setPage] = useState('user');
  const [currentRole] = useState('admin'); // 開發模式: admin可看全部
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const showToast = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
  }, []);

  return (
    <div className="min-h-screen">
      <NavBar page={page} onSwitch={setPage} currentRole={currentRole} />
      <main>
        {page === 'user' && <UserPage showToast={showToast} />}
        {page === 'store' && <StorePage showToast={showToast} />}
        {page === 'admin' && <AdminPage showToast={showToast} />}
      </main>
      {toast && <Toast message={toast.msg} type={toast.type} onDone={() => setToast(null)} />}
    </div>
  );
}
