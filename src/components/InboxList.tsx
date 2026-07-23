import React from 'react';
import { Message } from '../types';
import { formatDate } from '../lib/utils';
import { Inbox, ChevronLeft } from 'lucide-react';

interface InboxListProps {
  messages: Message[];
  loading: boolean;
  onSelectMessage: (id: string) => void;
}

export function InboxList({ messages, loading, onSelectMessage }: InboxListProps) {
  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between mb-4 px-2">
        <h3 className="text-lg font-medium">صندوق الوارد المباشر</h3>
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          <span className="text-xs text-white/40">
            {loading ? 'يتم التحديث الآن...' : 'مراقبة الرسائل القادمة...'}
          </span>
        </div>
      </div>

      <div className="flex-1 border border-white/10 rounded-3xl bg-[#080808] overflow-hidden flex flex-col">
        {messages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 opacity-40">
            <Inbox size={48} className="mb-4 text-white/20" />
            <p className="text-sm">لم تصل رسائل بعد.</p>
          </div>
        ) : (
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-right whitespace-nowrap min-w-[600px]">
              <thead className="sticky top-0 bg-[#080808] z-10">
                <tr className="text-[11px] text-white/30 uppercase tracking-wider border-b border-white/5">
                  <th className="py-4 px-6 font-medium w-1/4">المرسل</th>
                  <th className="py-4 px-6 font-medium w-2/4">الموضوع</th>
                  <th className="py-4 px-6 font-medium w-1/4">الوقت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {messages.map((message) => {
                  const initial = message.from.name ? message.from.name.charAt(0).toUpperCase() : message.from.address.charAt(0).toUpperCase();
                  const colors = ['bg-blue-500/20 text-blue-400', 'bg-purple-500/20 text-purple-400', 'bg-emerald-500/20 text-emerald-400', 'bg-amber-500/20 text-amber-400'];
                  const colorClass = colors[message.id.charCodeAt(0) % colors.length];
                  
                  return (
                    <tr 
                      key={message.id}
                      onClick={() => onSelectMessage(message.id)}
                      className="hover:bg-white/5 transition-colors cursor-pointer group"
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${colorClass}`}>
                            {initial}
                          </div>
                          <span className="font-medium truncate max-w-[150px]" dir="ltr">
                            {message.from.name || message.from.address}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6 overflow-hidden">
                        <div className="flex flex-col">
                          <span className="text-white/80 font-medium truncate max-w-[300px]">{message.subject || '(بدون موضوع)'}</span>
                          <span className="text-xs text-white/30 truncate max-w-[300px]">{message.intro}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-white/30 text-sm">
                        {formatDate(message.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
