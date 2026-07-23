const API_URLS = ['https://api.mail.gw', 'https://api.mail.tm'];
let currentApiIndex = 0;

const getApiUrl = () => API_URLS[currentApiIndex];

const fetchWithFallback = async (endpoint: string, options?: RequestInit) => {
  let lastError;
  for (let i = 0; i < API_URLS.length; i++) {
    try {
      const res = await fetch(`${API_URLS[i]}${endpoint}`, options);
      if (res.ok) {
        currentApiIndex = i; // Save working API
        return res;
      }
      if (res.status === 401 || res.status === 403) {
        return res; // Don't retry on auth errors
      }
    } catch (e) {
      lastError = e;
      // Network error, try next URL
    }
  }
  throw lastError || new Error('Failed to fetch');
};

export const fetchDomains = async () => {
  const res = await fetchWithFallback('/domains');
  if (!res.ok) throw new Error('فشل في جلب النطاقات');
  const data = await res.json();
  return data['hydra:member'].filter((d: any) => d.isActive);
};

export const createAccount = async (address: string, password: string) => {
  const res = await fetchWithFallback('/accounts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address, password }),
  });
  if (!res.ok) throw new Error('فشل في إنشاء الحساب');
  return await res.json();
};

export const fetchToken = async (address: string, password: string) => {
  const res = await fetchWithFallback('/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address, password }),
  });
  if (!res.ok) throw new Error('فشل في جلب رمز المصادقة');
  const data = await res.json();
  return data.token;
};

export const fetchMessages = async (token: string) => {
  const res = await fetchWithFallback('/messages', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    if (res.status === 401) throw new Error('انتهت صلاحية الجلسة');
    throw new Error('فشل في جلب الرسائل');
  }
  const data = await res.json();
  return data['hydra:member'];
};

export const fetchMessageDetail = async (token: string, id: string) => {
  const res = await fetchWithFallback(`/messages/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('فشل في جلب تفاصيل الرسالة');
  return await res.json();
};
