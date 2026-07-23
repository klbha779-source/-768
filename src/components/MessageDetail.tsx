import React from 'react';
import { MessageDetail as IMessageDetail } from '../types';
import { formatDate } from '../lib/utils';
import { ArrowRight, User } from 'lucide-react';

interface MessageDetailProps {
  message: IMessageDetail | null;
  onBack: () => void;
  loading: boolean;
}

export function MessageDetail({ message, onBack, loading }: MessageDetailProps) {
  const processHtml = (html: string) => {
    if (!html) return '';
    const baseTag = '<base target="_blank" />';
    if (html.includes('<head>')) {
      return html.replace('<head>', `<head>${baseTag}`);
    }
    return `${baseTag}${html}`;
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#050505]">
        <div className="w-8 h-8 border-4 border-white/10 border-t-indigo-500 rounded-full animate-spin mb-4" />
        <p className="text-white/40">جاري تحميل الرسالة...</p>
      </div>
    );
  }

  if (!message) return null;

  return (
    <div className="flex-1 flex flex-col bg-[#080808] border border-white/10 rounded-3xl overflow-hidden mt-4">
      {/* Header */}
      <div className="p-6 md:p-8 border-b border-white/5 flex items-start gap-4">
        <button
          onClick={onBack}
          className="p-2 hover:bg-white/5 rounded-full text-white/50 transition-colors shrink-0 mt-1"
          title="العودة"
        >
          <ArrowRight size={20} />
        </button>
        <div className="flex-1 overflow-hidden">
          <h2 className="text-xl md:text-2xl font-bold text-white mb-4">{message.subject || '(بدون موضوع)'}</h2>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center shrink-0">
              <User size={20} />
            </div>
            <div className="overflow-hidden">
              <div className="font-medium text-white/90 truncate" dir="ltr">
                {message.from.name ? `${message.from.name} <${message.from.address}>` : message.from.address}
              </div>
              <div className="text-xs text-white/40 mt-1 font-mono">
                {formatDate(message.createdAt)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-6 md:p-8">
        <div className="bg-white/5 rounded-2xl border border-white/5 overflow-hidden min-h-[400px]">
          {message.html && message.html.length > 0 ? (
            <div className="w-full bg-white">
              {/* iframe is typically white bg since most emails are designed for light mode */}
              <iframe
                title="محتوى الرسالة"
                srcDoc={processHtml(message.html[0])}
                className="w-full min-h-[600px] border-0"
                sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-forms allow-scripts"
              />
            </div>
          ) : (
            <div 
              className="p-8 text-white/80 whitespace-pre-wrap font-sans leading-relaxed" 
              dir="auto"
            >
              {message.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
