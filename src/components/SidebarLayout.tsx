import React from 'react';
import { cn } from '../lib/utils';

interface SidebarLayoutProps {
  items: {
    title: string;
    tabs: { id: string; icon: string; label: string }[];
  }[];
  activeTab: string;
  onTabChange: (id: string) => void;
  children: React.ReactNode;
}

export function SidebarLayout({ items, activeTab, onTabChange, children }: SidebarLayoutProps) {
  return (
    <div className="flex min-h-[calc(100vh-56px)] flex-col md:flex-row">
      {/* Sidebar */}
      <div className="w-full flex-shrink-0 border-b border-gray-100 bg-white p-3 md:w-[220px] md:border-b-0 md:border-r-1.5 md:p-5">
        <div className="flex gap-1 overflow-x-auto md:block">
          {items.map((section, si) => (
            <React.Fragment key={si}>
              <div className="hidden px-2 pt-4 pb-1.5 text-[11px] font-bold tracking-widest text-gray-400 uppercase md:block">
                {section.title}
              </div>
              {section.tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={cn(
                    'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition-all whitespace-nowrap md:w-full md:text-left',
                    activeTab === tab.id
                      ? 'bg-brand-green-light font-bold text-brand-green-dark'
                      : 'text-gray-600 hover:bg-gray-50'
                  )}
                >
                  <span className="w-5 text-center text-base">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-x-hidden overflow-y-auto p-7 md:p-8">
        <div className="mx-auto max-w-5xl">{children}</div>
      </div>
    </div>
  );
}
