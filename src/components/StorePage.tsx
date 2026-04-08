import React, { useState, useMemo } from 'react';
import { SidebarLayout } from './SidebarLayout';
import { Card, DataTable, StoreSwitcher, Tag, StockBar, FieldLabel, FieldSelect, FieldInput, Button, SearchBar, UserPreview, StatCard, Switch } from './UI';
import { STORES, MOCK_STOCK, COUPON_TYPES, IMPORT_LOG, MOCK_USERS, MOCK_DRAW_STATS } from '../constants';
import { getStoreName, getCouponTypeInfo } from '../lib/utils';

export function StorePage({ showToast }: { showToast: (msg: string, type?: 'success' | 'error') => void }) {
  const [tab, setTab] = useState('stock');

  const items = [
    {
      title: '店家管理',
      tabs: [
        { id: 'stock', icon: '📦', label: '庫存管理' },
        { id: 'import', icon: '📤', label: '匯入優惠碼' },
        { id: 'grant', icon: '🎁', label: '贈送優惠碼' },
        { id: 'stats', icon: '📊', label: '抽獎統計' },
      ],
    },
  ];

  return (
    <SidebarLayout items={items} activeTab={tab} onTabChange={setTab}>
      {tab === 'stock' && <StoreStockTab showToast={showToast} />}
      {tab === 'import' && <StoreImportTab showToast={showToast} />}
      {tab === 'grant' && <StoreGrantTab showToast={showToast} />}
      {tab === 'stats' && <StoreStatsTab />}
    </SidebarLayout>
  );
}

export function StoreStockTab({ showToast, storeId }: { showToast: (msg: string, type?: 'success' | 'error') => void; storeId?: string }) {
  const [activeStoreId, setActiveStoreId] = useState(storeId || 'STORE-001');
  const [sort, setSort] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [filter, setFilter] = useState('');

  const stock = MOCK_STOCK[activeStoreId] || [];
  const typeColors = { '100': '#d43a3a', '50': '#6c40cc', '20': '#e07b00' };
  const typeVariants = { '100': 'red' as const, '50': 'purple' as const, '20': 'green' as const };

  const store = useMemo(() => STORES.find(s => s.storeId === activeStoreId), [activeStoreId]);
  const [showStock, setShowStock] = useState(store?.showStockToUsers || false);
  
  // Stamp Card Settings
  const [enableStamps, setEnableStamps] = useState(store?.enableStampCard || false);
  const [stampsReq, setStampsReq] = useState(store?.stampsRequired || 10);
  const [rewardType, setRewardType] = useState(store?.stampRewardType || 'extra_draw');
  const [rewardCouponType, setRewardCouponType] = useState(store?.stampRewardCouponType || '100');

  const filteredStock = stock.filter(s => s.label.toLowerCase().includes(filter.toLowerCase()));
  const sortedStock = [...filteredStock].sort((a, b) => {
    if (!sort) return 0;
    const aVal = a[sort.key as keyof typeof a] || '';
    const bVal = b[sort.key as keyof typeof b] || '';
    if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const handleToggleStock = (val: boolean) => {
    setShowStock(val);
    showToast(`✅ 已${val ? '開啟' : '關閉'}用戶端庫存顯示`);
  };

  const handleSaveSettings = () => {
    showToast('✅ 店家設定已儲存');
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-1 text-[22px] font-black">獎項庫存管理</div>
      <div className="mb-6 text-sm text-gray-400">查看目前各優惠碼剩餘數量</div>
      
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <StoreSwitcher stores={STORES} active={activeStoreId} onChange={(id) => id && setActiveStoreId(id)} />
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card title={`${getStoreName(activeStoreId)} — 庫存狀況`} dot="green">
            <DataTable
              headers={[
                { label: '優惠類型', key: 'label', sortable: true },
                { label: '剩餘數量', key: 'available', sortable: true },
                { label: '已發放', key: 'assigned', sortable: true },
                { label: '總量', key: 'total', sortable: true },
                { label: '庫存狀態' },
              ]}
              rows={sortedStock.map((s) => [
                <Tag variant={typeVariants[s.type as keyof typeof typeVariants] || 'gray'}>{s.label}</Tag>,
                <strong className="text-sm">{s.available}</strong>,
                <span className="text-sm">{s.assigned}</span>,
                <span className="text-sm">{s.total}</span>,
                <StockBar pct={Math.round((s.available / s.total) * 100)} color={typeColors[s.type as keyof typeof typeColors]} />,
              ])}
              onSort={(key, dir) => setSort({ key, direction: dir })}
              sortConfig={sort}
              onSearch={setFilter}
              searchValue={filter}
            />
          </Card>
        </div>
        <div>
          <Card title="店家功能設定" dot="amber">
            <div className="space-y-6">
              <Switch checked={showStock} onChange={handleToggleStock} label="在用戶端顯示剩餘庫存" />
              
              <div className="border-t border-gray-100 pt-5">
                <div className="mb-4">
                  <Switch checked={enableStamps} onChange={setEnableStamps} label="開通集點卡功能" />
                </div>
                
                {enableStamps && (
                  <div className="animate-fade-in space-y-4 rounded-xl bg-gray-50 p-4">
                    <div>
                      <FieldLabel>集滿幾點可獲得獎勵</FieldLabel>
                      <FieldInput type="number" value={stampsReq} onChange={(e) => setStampsReq(parseInt(e.target.value))} />
                    </div>
                    <div>
                      <FieldLabel>獎勵類型</FieldLabel>
                      <FieldSelect value={rewardType} onChange={(v) => setRewardType(v as any)}>
                        <option value="extra_draw">額外抽獎一次</option>
                        <option value="coupon">贈送優惠券</option>
                      </FieldSelect>
                    </div>
                    {rewardType === 'coupon' && (
                      <div className="animate-slide-up">
                        <FieldLabel>選擇贈送的優惠券類型</FieldLabel>
                        <FieldSelect value={rewardCouponType} onChange={setRewardCouponType}>
                          {COUPON_TYPES.map(t => (
                            <option key={t.type} value={t.type}>{t.label} 優惠碼</option>
                          ))}
                        </FieldSelect>
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              <Button className="w-full" onClick={handleSaveSettings}>儲存設定</Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export function StoreImportTab({ showToast, storeId }: { showToast: (msg: string, type?: 'success' | 'error') => void; storeId?: string }) {
  const [store, setStore] = useState(storeId || 'STORE-001');
  const [customLabel, setCustomLabel] = useState('');
  const [text, setText] = useState('');
  const [sort, setSort] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [filter, setFilter] = useState('');
  
  // Local state to simulate stock update
  const [localStock, setLocalStock] = useState(MOCK_STOCK);

  const currentStock = localStock[store] || [];

  const filteredLogs = IMPORT_LOG.filter(l => 
    l.store.toLowerCase().includes(filter.toLowerCase()) ||
    l.type.toString().includes(filter) ||
    l.operator.toLowerCase().includes(filter.toLowerCase())
  );

  const sortedLogs = [...filteredLogs].sort((a, b) => {
    if (!sort) return 0;
    const aVal = a[sort.key as keyof typeof a] || '';
    const bVal = b[sort.key as keyof typeof b] || '';
    if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const handleImport = () => {
    const codes = text
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (codes.length === 0) {
      showToast('請輸入優惠碼', 'error');
      return;
    }
    if (!customLabel.trim()) {
      showToast('請輸入優惠金額/名稱', 'error');
      return;
    }

    // Simulate stock update
    const count = codes.length;
    setLocalStock(prev => {
      const storeStock = [...(prev[store] || [])];
      // Check if this label already exists, if so add to it, else create new
      const existingIdx = storeStock.findIndex(s => s.label === customLabel);
      if (existingIdx > -1) {
        storeStock[existingIdx] = {
          ...storeStock[existingIdx],
          available: storeStock[existingIdx].available + count,
          total: storeStock[existingIdx].total + count
        };
      } else {
        storeStock.push({
          type: 'custom',
          label: customLabel,
          available: count,
          assigned: 0,
          used: 0,
          total: count
        });
      }
      return { ...prev, [store]: storeStock };
    });

    showToast(`✅ 已匯入 ${count} 組「${customLabel}」優惠碼`);
    setText('');
    setCustomLabel('');
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-1 text-[22px] font-black">批量匯入優惠碼</div>
      <div className="mb-6 text-sm text-gray-400">自定義優惠金額，並批量匯入優惠碼</div>
      
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {currentStock.map(s => (
          <div key={s.label} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="text-[11px] font-bold text-gray-400 uppercase">{s.label}</div>
            <div className="mt-1 text-2xl font-black text-brand-green">{s.available}</div>
            <div className="text-[11px] text-gray-400">當前可用庫存</div>
          </div>
        ))}
      </div>

      <Card title="匯入設定" dot="amber" className="mb-6">
        <div className="mb-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <FieldLabel>選擇店家</FieldLabel>
            <FieldSelect value={store} onChange={setStore}>
              {STORES.map((s) => (
                <option key={s.storeId} value={s.storeId}>
                  {s.storeName}
                </option>
              ))}
            </FieldSelect>
          </div>
          <div>
            <FieldLabel>自定義優惠金額/名稱</FieldLabel>
            <FieldInput placeholder="例：85折、150點" value={customLabel} onChange={(e) => setCustomLabel(e.target.value)} />
          </div>
        </div>
        <div className="mb-3">
          <FieldLabel>貼上優惠碼（每行一組）</FieldLabel>
          <FieldInput placeholder="ABC-1234&#10;ABC-1235&#10;ABC-1236&#10;..." value={text} onChange={(e) => setText(e.target.value)} rows={8} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={handleImport}>📤 確認匯入</Button>
          <Button variant="secondary" onClick={() => setText('')}>
            清除
          </Button>
          <span className="ml-1 text-[12px] text-gray-400">📌 重複優惠碼自動略過</span>
        </div>
      </Card>
      <Card title="匯入紀錄" dot="purple">
        <DataTable
          headers={[
            { label: '時間', key: 'time', sortable: true },
            { label: '店家', key: 'store', sortable: true },
            { label: '類型', key: 'type', sortable: true },
            { label: '匯入數', key: 'count', sortable: true },
            { label: '操作者', key: 'operator', sortable: true },
          ]}
          rows={sortedLogs.map((l) => [
            l.time,
            l.store,
            <Tag variant="purple">{l.type}點</Tag>,
            l.count,
            l.operator,
          ])}
          onSort={(key, dir) => setSort({ key, direction: dir })}
          sortConfig={sort}
          onSearch={setFilter}
          searchValue={filter}
        />
      </Card>
    </div>
  );
}

export function StoreGrantTab({ showToast, storeId }: { showToast: (msg: string, type?: 'success' | 'error') => void; storeId?: string }) {
  const [query, setQuery] = useState('');
  const [foundUser, setFoundUser] = useState<any>(null);
  const [showForm, setShowForm] = useState(false);
  const [grantStore, setGrantStore] = useState(storeId || 'STORE-001');
  const [grantType, setGrantType] = useState('100');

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
      setShowForm(false);
    } else {
      showToast('找不到符合的用戶', 'error');
      setFoundUser(null);
    }
  };

  const handleGrant = () => {
    const ti = getCouponTypeInfo(grantType);
    showToast(`🎁 已贈送 ${ti.label} 優惠碼給 ${foundUser.displayName}`);
    setFoundUser(null);
    setShowForm(false);
    setQuery('');
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-1 text-[22px] font-black">贈送優惠碼給指定用戶</div>
      <div className="mb-6 text-sm text-gray-400">搜尋 LINE 名稱或手機號碼，再選擇要贈送的優惠碼</div>
      <Card title="搜尋用戶" dot="green">
        <SearchBar
          placeholder="輸入 LINE 名稱 或 手機號碼"
          value={query}
          onChange={setQuery}
          onSearch={handleSearch}
          onScan={() => showToast('掃描功能需在 LINE LIFF 中使用', 'error')}
        />
        {foundUser && (
          <UserPreview
            user={foundUser}
            actions={!showForm && <Button onClick={() => setShowForm(true)}>✓ 選擇此用戶</Button>}
          />
        )}
        {showForm && (
          <div className="animate-fade-in mt-4 border-t border-gray-100 pt-4">
            <div className="mb-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <FieldLabel>選擇店家</FieldLabel>
                <FieldSelect value={grantStore} onChange={setGrantStore}>
                  {STORES.map((s) => (
                    <option key={s.storeId} value={s.storeId}>
                      {s.storeName}
                    </option>
                  ))}
                </FieldSelect>
              </div>
              <div>
                <FieldLabel>優惠碼類型</FieldLabel>
                <FieldSelect value={grantType} onChange={setGrantType}>
                  {COUPON_TYPES.map((t) => (
                    <option key={t.type} value={t.type}>
                      {t.label} 優惠碼
                    </option>
                  ))}
                </FieldSelect>
              </div>
            </div>
            <Button variant="amber" onClick={handleGrant}>
              🎁 確認贈送
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}

export function StoreStatsTab({ storeId }: { storeId?: string }) {
  const [activeStoreId, setActiveStoreId] = useState(storeId || 'STORE-001');
  const [sort, setSort] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [filter, setFilter] = useState('');

  const filteredStats = MOCK_DRAW_STATS.filter(s => 
    s.name.toLowerCase().includes(filter.toLowerCase()) ||
    s.status.toLowerCase().includes(filter.toLowerCase())
  );

  const sortedStats = [...filteredStats].sort((a, b) => {
    if (!sort) return 0;
    const aVal = a[sort.key as keyof typeof a] || '';
    const bVal = b[sort.key as keyof typeof b] || '';
    if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <div className="animate-fade-in">
      <div className="mb-1 text-[22px] font-black">抽獎統計</div>
      <div className="mb-6 text-sm text-gray-400">查看各店參與狀況與發放數據</div>
      
      <div className="mb-6">
        <StoreSwitcher stores={STORES} active={activeStoreId} onChange={(id) => id && setActiveStoreId(id)} />
      </div>

      <div className="mb-7 grid grid-cols-1 gap-3.5 md:grid-cols-2">
        <StatCard label="本週參與人數" value="142" color="var(--color-brand-green)" />
        <StatCard label="已發放優惠碼" value="189" color="var(--color-brand-amber)" />
      </div>
      <Card title={`${getStoreName(activeStoreId)} — 用戶抽獎紀錄`} dot="green">
        <DataTable
          headers={[
            { label: 'LINE 名稱', key: 'name', sortable: true },
            { label: '抽獎次數', key: 'count', sortable: true },
            { label: '獲得點數', key: 'points', sortable: true },
            { label: '最近一次', key: 'lastWeek', sortable: true },
            { label: '狀態' },
          ]}
          rows={sortedStats.map((s) => [
            s.name,
            s.count,
            `${s.points}點`,
            `第${s.lastWeek}週`,
            <Tag variant={s.status === 'active' ? 'green' : 'gray'}>{s.status === 'active' ? '活躍' : '沉睡'}</Tag>,
          ])}
          onSort={(key, dir) => setSort({ key, direction: dir })}
          sortConfig={sort}
          onSearch={setFilter}
          searchValue={filter}
        />
      </Card>
    </div>
  );
}
