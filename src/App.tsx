import React, { useState, useEffect, useCallback } from 'react';
import { Account, Message, MessageDetail as IMessageDetail } from './types';
import { fetchDomains, createAccount, fetchToken, fetchMessages, fetchMessageDetail } from './lib/api';
import { Sidebar } from './components/Sidebar';
import { InboxList } from './components/InboxList';
import { MessageDetail } from './components/MessageDetail';
import { Copy, Plus, RefreshCw, Menu, X, CheckCircle2, Mail } from 'lucide-react';

export default function App() {
  const [accounts, setAccounts] = useState<Account[]>(() => {
    const saved = localStorage.getItem('tempmail_accounts');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeAccountId, setActiveAccountId] = useState<string | null>(
    accounts.length > 0 ? accounts[accounts.length - 1].id : null
  );
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [messageDetail, setMessageDetail] = useState<IMessageDetail | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeAccount = accounts.find(a => a.id === activeAccountId);

  // Save accounts to localStorage when changed
  useEffect(() => {
    localStorage.setItem('tempmail_accounts', JSON.stringify(accounts));
  }, [accounts]);

  // Copy email to clipboard
  const handleCopy = () => {
    if (activeAccount) {
      navigator.clipboard.writeText(activeAccount.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Generate new email
  const handleGenerateEmail = async () => {
    try {
      setGenerating(true);
      const domains = await fetchDomains();
      if (!domains || domains.length === 0) throw new Error('لا يوجد نطاقات متاحة');
      
      const domain = domains[Math.floor(Math.random() * domains.length)].domain;
      const randomPrefix = Math.random().toString(36).substring(2, 12);
      const address = `${randomPrefix}@${domain}`;
      const password = Math.random().toString(36).substring(2, 16);

      const accountData = await createAccount(address, password);
      const token = await fetchToken(address, password);

      const newAccount: Account = {
        id: accountData.id,
        address,
        password,
        token,
        createdAt: new Date().toISOString(),
      };

      setAccounts(prev => [...prev, newAccount]);
      setActiveAccountId(newAccount.id);
      setSelectedMessageId(null);
      setSidebarOpen(false);
    } catch (error) {
      alert('حدث خطأ أثناء توليد البريد. يرجى المحاولة مرة أخرى.');
      console.error(error);
    } finally {
      setGenerating(false);
    }
  };

  // Poll for messages
  const loadMessages = useCallback(async (showLoading = false) => {
    if (!activeAccount || !activeAccount.token) return;
    if (showLoading) setLoading(true);
    try {
      const data = await fetchMessages(activeAccount.token);
      setMessages(data);
    } catch (error) {
      console.error('Failed to fetch messages', error);
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [activeAccount]);

  // Initial load & Polling setup
  useEffect(() => {
    loadMessages(true);
    const interval = setInterval(() => loadMessages(false), 10000);
    return () => clearInterval(interval);
  }, [loadMessages, activeAccountId]);

  // Fetch specific message details
  useEffect(() => {
    const loadDetail = async () => {
      if (!activeAccount?.token || !selectedMessageId) {
        setMessageDetail(null);
        return;
      }
      setLoadingMsg(true);
      try {
        const detail = await fetchMessageDetail(activeAccount.token, selectedMessageId);
        setMessageDetail(detail);
      } catch (error) {
        console.error('Failed to load message details', error);
        alert('حدث خطأ في تحميل الرسالة');
        setSelectedMessageId(null);
      } finally {
        setLoadingMsg(false);
      }
    };
    loadDetail();
  }, [selectedMessageId, activeAccount]);

  return (
    <div className="flex h-screen bg-[#050505] font-sans text-white overflow-hidden relative" dir="rtl">
      
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Top Navigation */}
      <nav className="fixed top-0 inset-x-0 h-16 border-b border-white/10 flex items-center justify-between px-4 md:px-8 bg-[#0a0a0a] z-40">
        <div className="flex items-center gap-3">
          <button 
            className="md:hidden p-2 -mr-2 text-white/50 hover:bg-white/5 rounded-md"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Mail className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">بريدي الموثوق <span className="text-indigo-400">PRO</span></span>
        </div>
        <div className="hidden md:flex gap-6 text-xs uppercase tracking-widest text-white/50">
          <span className="text-white border-b border-indigo-500 pb-1">الرئيسية</span>
          <span>الإعدادات</span>
          <span>الخصوصية</span>
          <span>الدعم الفني</span>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden w-full pt-16">
        {/* Sidebar Navigation */}
        <div className={`fixed inset-y-0 right-0 z-30 pt-16 transform transition-transform duration-300 ease-in-out md:relative md:pt-0 md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <Sidebar 
            accounts={accounts} 
            activeAccountId={activeAccountId} 
            onSelectAccount={(id) => {
              setActiveAccountId(id);
              setSelectedMessageId(null);
              setSidebarOpen(false);
            }} 
          />
        </div>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col p-4 md:p-8 overflow-y-auto">
          
          {/* Top Header / Generator */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-6 mb-8 md:mb-12 mt-4 md:mt-0">
            <div>
              <h1 className="text-3xl md:text-4xl font-light mb-2">إدارة البريد المؤقت</h1>
              <p className="text-white/40 text-sm">مولد عناوين بريد حقيقية لاستقبال رموز التحقق فوراً</p>
            </div>
            <button
              onClick={handleGenerateEmail}
              disabled={generating}
              className="px-6 md:px-8 py-3 md:py-4 bg-white text-black font-bold rounded-full hover:bg-indigo-400 transition-colors flex justify-center items-center gap-3 disabled:opacity-70 disabled:hover:bg-white"
            >
              <span>توليد بريد إلكتروني جديد</span>
              {generating ? <RefreshCw size={20} className="animate-spin" /> : <Plus size={20} />}
            </button>
          </div>

          {/* Active Email Display & Content Workspace */}
          {activeAccount ? (
            <>
              {/* Current Address Card */}
              <div className="bg-white/5 border border-white/10 rounded-3xl p-6 md:p-8 mb-8">
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <label className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold">العنوان الحالي النشط</label>
                      <div className="flex items-center gap-2 text-xs text-white/40">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        متصل
                      </div>
                    </div>
                    <div className="text-2xl md:text-3xl font-mono tracking-tight select-all" dir="ltr">
                      {activeAccount.address}
                    </div>
                  </div>
                  <button
                    onClick={handleCopy}
                    className="p-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/5 transition-colors text-white self-start md:self-auto"
                    title="نسخ البريد"
                  >
                    {copied ? <CheckCircle2 size={24} className="text-green-400" /> : <Copy size={24} />}
                  </button>
                </div>
              </div>

              {/* View Area (Inbox or Message Details) */}
              <div className="flex-1 flex flex-col">
                {selectedMessageId ? (
                  <MessageDetail 
                    message={messageDetail} 
                    loading={loadingMsg} 
                    onBack={() => setSelectedMessageId(null)} 
                  />
                ) : (
                  <InboxList 
                    messages={messages} 
                    loading={loading} 
                    onSelectMessage={setSelectedMessageId} 
                  />
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-6">
              <div className="max-w-md w-full text-center opacity-40 hover:opacity-80 transition-opacity">
                <div className="w-20 h-20 bg-white/5 border border-white/10 text-white/50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Mail size={32} />
                </div>
                <h2 className="text-xl font-light mb-2">لا يوجد بريد نشط</h2>
                <p className="text-sm">
                  انقر على زر التوليد في الأعلى للحصول على بريد إلكتروني جديد لاستقبال الرسائل.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

