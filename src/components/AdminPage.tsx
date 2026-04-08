import React, { useState } from 'react';
import { SidebarLayout } from './SidebarLayout';
import { Card, DataTable, StoreSwitcher, Tag, StatCard, FieldLabel, FieldSelect, FieldInput, Button, SearchBar, UserPreview, Modal } from './UI';
import { STORES, MOCK_USERS, MOCK_COUPONS_ALL } from '../constants';
import { getStoreName } from '../lib/utils';
import { StoreStockTab, StoreImportTab, StoreGrantTab, StoreStatsTab } from './StorePage';

export function AdminPage({ showToast }: { showToast: (msg: string, type?: 'success' | 'error') => void }) {
  const [tab, setTab] = useState('dashboard');
  const [adminActiveStoreId, setAdminActiveStoreId] = useState('STORE-001');

  const items = [
    {
      title: '系統管理',
      tabs: [
        { id: 'dashboard', icon: '🏠', label: '總覽' },
        { id: 'stores', icon: '🏪', label: '店家清單' },
        { id: 'users', icon: '👥', label: '用戶權限' },
        { id: 'coupons', icon: '🎫', label: '全局優惠碼' },
      ],
    },
    {
      title: '分店管理 (管理員模式)',
      tabs: [
        { id: 'admin-stock', icon: '📦', label: '庫存管理' },
        { id: 'admin-import', icon: '📤', label: '批量匯入' },
        { id: 'admin-grant', icon: '🎁', label: '贈送優惠' },
        { id: 'admin-stats', icon: '📊', label: '抽獎統計' },
      ],
    },
  ];

  return (
    <SidebarLayout items={items} activeTab={tab} onTabChange={setTab}>
      {/* Global Tabs */}
      {tab === 'dashboard' && <AdminDashboard />}
      {tab === 'stores' && <AdminStoresTab showToast={showToast} />}
      {tab === 'users' && <AdminUsersTab showToast={showToast} />}
      {tab === 'coupons' && <AdminCouponsTab />}

      {/* Store Management Tabs (Admin Access) */}
      {(tab.startsWith('admin-')) && (
        <div className="animate-fade-in">
          <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-4">
            <div>
              <div className="text-sm font-bold text-gray-400 uppercase tracking-wider">正在管理分店</div>
              <div className="text-xl font-black text-brand-green-dark">{getStoreName(adminActiveStoreId)}</div>
            </div>
            <div className="w-64">
              <FieldSelect value={adminActiveStoreId} onChange={setAdminActiveStoreId}>
                {STORES.map(s => <option key={s.storeId} value={s.storeId}>{s.storeName}</option>)}
              </FieldSelect>
            </div>
          </div>
          
          {tab === 'admin-stock' && <StoreStockTab showToast={showToast} storeId={adminActiveStoreId} />}
          {tab === 'admin-import' && <StoreImportTab showToast={showToast} storeId={adminActiveStoreId} />}
          {tab === 'admin-grant' && <StoreGrantTab showToast={showToast} storeId={adminActiveStoreId} />}
          {tab === 'admin-stats' && <StoreStatsTab storeId={adminActiveStoreId} />}
        </div>
      )}
    </SidebarLayout>
  );
}

function AdminDashboard() {
  return (
    <div className="animate-fade-in">
      <div className="mb-1 text-[22px] font-black">管理員總覽</div>
      <div className="mb-6 text-sm text-gray-400">系統全體數據一覽</div>
      <div className="mb-7 grid grid-cols-1 gap-3.5 md:grid-cols-4">
        <StatCard label="總會員數" value="1,248" color="var(--color-brand-green)" change="↑ 本週 +34" />
        <StatCard label="本週抽獎人次" value="386" color="var(--color-brand-amber)" change="↑ 較上週 +12%" />
        <StatCard label="優惠碼總庫存" value="1,840" color="var(--color-brand-purple)" change="剩餘可用" />
        <StatCard label="合作店家數" value="3" change="全部上線中" />
      </div>
      <Card title="各店本週抽獎狀況" dot="amber">
        <DataTable
          headers={[
            { label: '店家', key: 'store', sortable: true },
            { label: '本週人次', key: 'count', sortable: true },
            { label: '100點剩餘', key: 's100', sortable: true },
            { label: '50點剩餘', key: 's50', sortable: true },
            { label: '20點剩餘', key: 's20', sortable: true },
            { label: '狀態' },
          ]}
          rows={[
            ['白日衣衫淨 總店', 142, 18, 43, 89, <Tag variant="green">正常</Tag>],
            ['白日衣衫淨 東區店', 98, 5, 21, 67, <Tag variant="amber">庫存偏低</Tag>],
            ['白日衣衫淨 北區店', 146, 22, 58, 104, <Tag variant="green">正常</Tag>],
          ]}
        />
      </Card>
    </div>
  );
}

function AdminStoresTab({ showToast }: { showToast: (msg: string, type?: 'success' | 'error') => void }) {
  const [showModal, setShowModal] = useState(false);
  const [storeName, setStoreName] = useState('');
  const [storeCode, setStoreCode] = useState('');
  const [storeNote, setStoreNote] = useState('');
  const [sort, setSort] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [filter, setFilter] = useState('');

  const filteredStores = STORES.filter(s => 
    s.storeName.toLowerCase().includes(filter.toLowerCase()) || 
    s.storeId.toLowerCase().includes(filter.toLowerCase())
  );

  const sortedStores = [...filteredStores].sort((a, b) => {
    if (!sort) return 0;
    const aVal = a[sort.key as keyof typeof a] || '';
    const bVal = b[sort.key as keyof typeof b] || '';
    if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const handleAdd = () => {
    if (!storeName || !storeCode) {
      showToast('請填寫完整', 'error');
      return;
    }
    showToast(`✅ 店家「${storeName}」已建立！`);
    setShowModal(false);
    setStoreName('');
    setStoreCode('');
    setStoreNote('');
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-1 text-[22px] font-black">店家管理</div>
      <div className="mb-6 text-sm text-gray-400">新增、編輯或停用店家</div>
      <div className="mb-4">
        <Button onClick={() => setShowModal(true)}>＋ 新增店家</Button>
      </div>
      <Card title="目前店家列表" dot="green">
        <DataTable
          headers={[
            { label: '店家名稱', key: 'storeName', sortable: true },
            { label: '店家 ID', key: 'storeId', sortable: true },
            { label: '建立日期', key: 'createdAt', sortable: true },
            { label: '狀態' },
            { label: '操作' },
          ]}
          rows={sortedStores.map((s) => [
            <strong>{s.storeName}</strong>,
            <code className="rounded bg-gray-100 px-1.5 py-0.5 text-[12px]">{s.storeId}</code>,
            s.createdAt,
            <Tag variant="green">上線中</Tag>,
            <Button variant="outline" className="px-2.5 py-1 text-[12px]">
              編輯
            </Button>,
          ])}
          onSort={(key, dir) => setSort({ key, direction: dir })}
          sortConfig={sort}
          onSearch={setFilter}
          searchValue={filter}
        />
      </Card>
      <Modal
        show={showModal}
        title="新增店家"
        onClose={() => setShowModal(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              取消
            </Button>
            <Button onClick={handleAdd}>確認新增</Button>
          </>
        }
      >
        <div className="mb-3">
          <FieldLabel>店家名稱</FieldLabel>
          <FieldInput placeholder="例：白日衣衫淨 南區店" value={storeName} onChange={(e) => setStoreName(e.target.value)} />
        </div>
        <div className="mb-3">
          <FieldLabel>店家代號（英數）</FieldLabel>
          <FieldInput placeholder="例：STORE-004" value={storeCode} onChange={(e) => setStoreCode(e.target.value)} />
        </div>
        <div className="mb-3">
          <FieldLabel>備註</FieldLabel>
          <FieldInput placeholder="選填" value={storeNote} onChange={(e) => setStoreNote(e.target.value)} />
        </div>
      </Modal>
    </div>
  );
}

function AdminUsersTab({ showToast }: { showToast: (msg: string, type?: 'success' | 'error') => void }) {
  const [query, setQuery] = useState('');
  const [foundUser, setFoundUser] = useState<any>(null);
  const [permLevel, setPermLevel] = useState('user');
  const [storeChecks, setStoreChecks] = useState<Record<string, boolean>>({});
  const [sort, setSort] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [filter, setFilter] = useState('');
  
  // Edit Modal State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [editPhone, setEditPhone] = useState('');
  const [editNote, setEditNote] = useState('');

  const handleSearch = () => {
    if (!query.trim()) {
      showToast('請輸入搜尋關鍵字', 'error');
      return;
    }
    const q = query.trim().toLowerCase();
    const found = MOCK_USERS.find(
      (u) => u.displayName.toLowerCase().includes(q) || (u.phone || '').replace(/-/g, '').includes(q.replace(/-/g, ''))
    );
    if (found) {
      setFoundUser(found);
      setPermLevel(found.role);
      const checks: Record<string, boolean> = {};
      STORES.forEach((s) => (checks[s.storeId] = (found.storeAccess || []).includes(s.storeId)));
      setStoreChecks(checks);
    } else {
      showToast('找不到符合的用戶', 'error');
      setFoundUser(null);
    }
  };

  const handleSaveUser = () => {
    showToast(`✅ 已更新 ${editingUser.displayName} 的資料`);
    setShowEditModal(false);
  };

  const handleSetPerm = () => {
    showToast(`✅ 已更新 ${foundUser.displayName} 的權限為「${permLevel}」`);
    setFoundUser(null);
    setQuery('');
  };

  const roleMap = {
    admin: { label: '管理員', v: 'red' as const },
    store: { label: '店家', v: 'purple' as const },
    user: { label: '一般', v: 'gray' as const },
  };

  const filteredUsers = MOCK_USERS.filter(u => 
    u.displayName.toLowerCase().includes(filter.toLowerCase()) || 
    u.phone.includes(filter) ||
    (u.note || '').toLowerCase().includes(filter.toLowerCase())
  );

  const sortedUsers = [...filteredUsers].sort((a, b) => {
    if (!sort) return 0;
    const aVal = a[sort.key as keyof typeof a] || '';
    const bVal = b[sort.key as keyof typeof b] || '';
    if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <div className="animate-fade-in">
      <div className="mb-1 text-[22px] font-black">用戶權限管理</div>
      <div className="mb-6 text-sm text-gray-400">搜尋用戶後指派權限等級</div>
      <Card title="搜尋用戶" dot="purple" className="mb-6">
        <SearchBar
          placeholder="搜尋 LINE 名稱、手機號碼 或 掃描 QR"
          value={query}
          onChange={setQuery}
          onSearch={handleSearch}
          onScan={() => showToast('掃描功能需在 LINE LIFF 中使用', 'error')}
        />
        {foundUser && (
          <>
            <UserPreview user={foundUser} showRole />
            <div className="animate-fade-in mt-3.5 border-t border-gray-100 pt-3.5">
              <div className="mb-3">
                <FieldLabel>設定權限等級</FieldLabel>
                <FieldSelect value={permLevel} onChange={setPermLevel}>
                  <option value="user">一般用戶</option>
                  <option value="store">店家身分</option>
                  <option value="admin">管理員</option>
                </FieldSelect>
              </div>
              {permLevel === 'store' && (
                <div className="mb-3">
                  <FieldLabel>開通哪些店家（店家身分適用）</FieldLabel>
                  <div className="flex flex-wrap gap-2 rounded-lg border-1.5 border-gray-200 bg-gray-50 p-2.5">
                    {STORES.map((s) => (
                      <label key={s.storeId} className="flex cursor-pointer items-center gap-1.5 text-[13px]">
                        <input
                          type="checkbox"
                          checked={!!storeChecks[s.storeId]}
                          onChange={(e) => setStoreChecks((prev) => ({ ...prev, [s.storeId]: e.target.checked }))}
                        />
                        {s.storeName}
                      </label>
                    ))}
                  </div>
                </div>
              )}
              <Button onClick={handleSetPerm}>✓ 確定賦予權限</Button>
            </div>
          </>
        )}
      </Card>
      <Card title="所有帳號列表" dot="amber">
        <DataTable
          headers={[
            { label: 'LINE 名稱', key: 'displayName', sortable: true },
            { label: '手機', key: 'phone', sortable: true },
            { label: '權限', key: 'role', sortable: true },
            { label: '開通店家' },
            { label: '備註', key: 'note', sortable: true },
            { label: '操作' },
          ]}
          rows={sortedUsers.map((u) => {
            const r = roleMap[u.role] || roleMap.user;
            return [
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-full bg-gray-100" />
                <span className="font-bold">{u.displayName}</span>
              </div>,
              u.phone,
              <Tag variant={r.v}>{r.label}</Tag>,
              u.role === 'admin'
                ? '全部'
                : u.storeAccess?.length
                ? u.storeAccess.map((id) => getStoreName(id).replace('白日衣衫淨 ', '')).join('、')
                : '—',
              <span className="text-gray-500">{u.note || '—'}</span>,
              <Button
                variant="outline"
                className="px-2.5 py-1 text-[12px]"
                onClick={() => {
                  setEditingUser(u);
                  setPermLevel(u.role);
                  setEditPhone(u.phone);
                  setEditNote(u.note || '');
                  const checks: Record<string, boolean> = {};
                  STORES.forEach((s) => (checks[s.storeId] = (u.storeAccess || []).includes(s.storeId)));
                  setStoreChecks(checks);
                  setShowEditModal(true);
                }}
              >
                編輯
              </Button>,
            ];
          })}
          onSort={(key, dir) => setSort({ key, direction: dir })}
          sortConfig={sort}
          onSearch={setFilter}
          searchValue={filter}
        />
      </Card>

      {/* Edit User Modal */}
      <Modal
        show={showEditModal}
        title="編輯用戶資料"
        onClose={() => setShowEditModal(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowEditModal(false)}>取消</Button>
            <Button onClick={handleSaveUser}>儲存變更</Button>
          </>
        }
      >
        {editingUser && (
          <div className="space-y-4">
            <UserPreview user={editingUser} />
            <div>
              <FieldLabel>手機號碼</FieldLabel>
              <FieldInput value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
            </div>
            <div>
              <FieldLabel>權限等級</FieldLabel>
              <FieldSelect value={permLevel} onChange={setPermLevel}>
                <option value="user">一般用戶</option>
                <option value="store">店家身分</option>
                <option value="admin">管理員</option>
              </FieldSelect>
            </div>
            {permLevel === 'store' && (
              <div>
                <FieldLabel>開通店家</FieldLabel>
                <div className="flex flex-wrap gap-2 rounded-lg border-1.5 border-gray-200 bg-gray-50 p-2.5">
                  {STORES.map((s) => (
                    <label key={s.storeId} className="flex cursor-pointer items-center gap-1.5 text-[13px]">
                      <input
                        type="checkbox"
                        checked={!!storeChecks[s.storeId]}
                        onChange={(e) => setStoreChecks((prev) => ({ ...prev, [s.storeId]: e.target.checked }))}
                      />
                      {s.storeName}
                    </label>
                  ))}
                </div>
              </div>
            )}
            <div>
              <FieldLabel>備註</FieldLabel>
              <FieldInput value={editNote} onChange={(e) => setEditNote(e.target.value)} rows={3} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function AdminCouponsTab() {
  const [activeStore, setActiveStore] = useState<string | null>(null);
  const [sort, setSort] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [filter, setFilter] = useState('');

  const filteredByStore = activeStore ? MOCK_COUPONS_ALL.filter((c) => c.storeId === activeStore) : MOCK_COUPONS_ALL;
  
  const filtered = filteredByStore.filter(c => 
    c.code.toLowerCase().includes(filter.toLowerCase()) ||
    c.holder.toLowerCase().includes(filter.toLowerCase()) ||
    c.type.toLowerCase().includes(filter.toLowerCase())
  );

  const sorted = [...filtered].sort((a, b) => {
    if (!sort) return 0;
    const aVal = a[sort.key as keyof typeof a] || '';
    const bVal = b[sort.key as keyof typeof b] || '';
    if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const typeVariants = { '100': 'red' as const, '50': 'purple' as const, '20': 'green' as const };
  const statusMap = {
    available: { label: '庫存中', v: 'green' as const },
    assigned: { label: '未使用', v: 'amber' as const },
    used: { label: '已使用', v: 'gray' as const },
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-1 text-[22px] font-black">全局優惠碼總覽</div>
      <div className="mb-6 text-sm text-gray-400">所有店家優惠碼匯總（各店獨立，不可跨店使用）</div>
      <StoreSwitcher stores={STORES} active={activeStore} onChange={setActiveStore} showAll />
      <Card title="優惠碼發放狀態總表" dot="amber">
        <DataTable
          headers={[
            { label: '優惠碼', key: 'code', sortable: true },
            { label: '類型', key: 'type', sortable: true },
            { label: '店家', key: 'storeId', sortable: true },
            { label: '持有人', key: 'holder', sortable: true },
            { label: '發放方式', key: 'method', sortable: true },
            { label: '狀態', key: 'status', sortable: true },
          ]}
          rows={sorted.map((c) => {
            const st = statusMap[c.status] || statusMap.available;
            return [
              <strong>{c.code}</strong>,
              <Tag variant={typeVariants[c.type as keyof typeof typeVariants]}>{c.type}點</Tag>,
              getStoreName(c.storeId).replace('白日衣衫淨 ', ''),
              c.holder,
              c.method,
              <Tag variant={st.v}>{st.label}</Tag>,
            ];
          })}
          onSort={(key, dir) => setSort({ key, direction: dir })}
          sortConfig={sort}
          onSearch={setFilter}
          searchValue={filter}
        />
      </Card>
    </div>
  );
}
