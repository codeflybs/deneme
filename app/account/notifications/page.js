'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/stores/auth';
import { Bell, CheckCircle2, AlertCircle, MessageCircle } from 'lucide-react';

export default function AccountNotificationsPage() {
  const { token } = useAuthStore();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    fetch('/api/notifications', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.ok ? res.json() : [])
      .then(setNotifications)
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  }, [token]);

  const markRead = async (id) => {
    const res = await fetch(`/api/notifications/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ read: true }),
    });
    if (res.ok) setNotifications((prev) => prev.map((item) => item.id === id ? { ...item, read: true } : item));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Benachrichtigungen</h1>
        <p className="text-sm text-white/40 mt-1">Alle Nachrichten, Lieferupdates und systemrelevanten Hinweise an einem Ort.</p>
      </div>

      <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6">
        {loading ? (
          <p className="text-white/40">Laden...</p>
        ) : notifications.length === 0 ? (
          <div className="text-white/40">Keine Benachrichtigungen.</div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => (
              <div key={notification.id} className={`rounded-3xl border p-4 ${notification.read ? 'border-white/[0.04] bg-[#0f0f14]' : 'border-emerald-500/15 bg-emerald-500/5'}`}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-white/40">
                    {notification.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : notification.type === 'alert' ? <AlertCircle className="w-4 h-4" /> : <MessageCircle className="w-4 h-4" />}
                    <span className="text-xs uppercase tracking-[0.24em]">{notification.category || 'Info'}</span>
                  </div>
                  {!notification.read && (
                    <button onClick={() => markRead(notification.id)} className="text-emerald-300 text-xs hover:underline">Als gelesen markieren</button>
                  )}
                </div>
                <p className="mt-3 text-sm text-white/80">{notification.title}</p>
                <p className="text-xs text-white/40 mt-2">{new Date(notification.createdAt).toLocaleDateString('de-CH')}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
