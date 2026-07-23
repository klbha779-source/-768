import React from 'react';
import { Account } from '../types';
import { cn, formatDate } from '../lib/utils';
import { Mail, ShieldCheck } from 'lucide-react';

interface SidebarProps {
  accounts: Account[];
  activeAccountId: string | null;
  onSelectAccount: (id: string) => void;
}

export function Sidebar({ accounts, activeAccountId, onSelectAccount }: SidebarProps) {
  // Order accounts from first created to last
  const sortedAccounts = [...accounts].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  return (
    <div className="w-full md:w-72 bg-[#080808] border-l border-white/10 flex flex-col h-full overflow-hidden shrink-0">
      <div className="p-6">
        <h2 className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-4 text-center md:text-right">عناوين البريد النشطة</h2>
        <div className="space-y-3 overflow-hidden">
          {sortedAccounts.length === 0 ? (
            <div className="text-center p-6 text-white/30 text-sm border border-white/5 rounded-xl border-dashed">
              لا توجد حسابات.
            </div>
          ) : (
            sortedAccounts.map((account, idx) => {
              const isActive = activeAccountId === account.id;
              return (
                <button
                  key={account.id}
                  onClick={() => onSelectAccount(account.id)}
                  className={cn(
                    "w-full text-right p-3 rounded-xl transition-all border flex flex-col gap-1",
                    isActive
                      ? "bg-indigo-500/10 border-indigo-500/30"
                      : "bg-white/5 border-white/5 opacity-60 hover:opacity-100"
                  )}
                >
                  <div className="flex justify-between items-center w-full">
                    <span className={cn(
                      "text-[10px] font-mono",
                      isActive ? "text-indigo-400" : "text-white/30"
                    )}>
                      #{String(idx + 1).padStart(2, '0')} - {formatDate(account.createdAt)}
                    </span>
                    {isActive && <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>}
                  </div>
                  <span className={cn(
                    "text-sm font-medium truncate",
                    isActive ? "text-white" : "text-white/80"
                  )} dir="ltr">
                    {account.address}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
      <div className="mt-auto p-6 border-t border-white/5 bg-black/20 hidden md:block">
        <p className="text-[10px] leading-relaxed text-white/30">
          يتم حفظ جميع العناوين بشكل دائم. يمكنك العودة واستلام الأكواد في أي وقت.
        </p>
      </div>
    </div>
  );
}
