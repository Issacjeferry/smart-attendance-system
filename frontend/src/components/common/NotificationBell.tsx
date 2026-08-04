import { Bell, X, CheckCheck, AlertCircle, Info, CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';
import { useEffect, useRef, useState, useCallback } from 'react';
import { notificationService } from '../../services/notificationService';
import type { Notification } from '../../services/notificationService';

const typeConfig = {
  INFO:    { icon: Info,          bg: 'bg-blue-50',   border: 'border-l-blue-400',  text: 'text-blue-700',  dot: 'bg-blue-500'   },
  SUCCESS: { icon: CheckCircle,   bg: 'bg-green-50',  border: 'border-l-green-400', text: 'text-green-700', dot: 'bg-green-500'  },
  WARNING: { icon: AlertTriangle, bg: 'bg-amber-50',  border: 'border-l-amber-400', text: 'text-amber-700', dot: 'bg-amber-500'  },
  DANGER:  { icon: AlertCircle,   bg: 'bg-red-50',    border: 'border-l-red-400',   text: 'text-red-700',   dot: 'bg-red-500'    },
};

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diff < 60)    return 'just now';
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

interface NotificationBellProps {
  className?: string;
}

const NotificationBell = ({ className = '' }: NotificationBellProps) => {
  const [open, setOpen]                   = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount]     = useState(0);
  const [loading, setLoading]             = useState(false);
  const [markingAll, setMarkingAll]       = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const res = await notificationService.getUnreadCount();
      setUnreadCount(res.data.count);
    } catch { /* silent */ }
  }, []);

  // Poll unread count every 30s
  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notificationService.getNotifications();
      setNotifications(res.data);
      setUnreadCount(res.data.filter(n => !n.isRead).length);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, []);

  const handleOpen = () => {
    setOpen(prev => {
      if (!prev) fetchNotifications();
      return !prev;
    });
  };

  const handleMarkRead = async (id: number) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, isRead: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch { /* silent */ }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch { /* silent */ }
    finally { setMarkingAll(false); }
  };

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await notificationService.deleteNotification(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
      const deleted = notifications.find(n => n.id === id);
      if (deleted && !deleted.isRead) setUnreadCount(prev => Math.max(0, prev - 1));
    } catch { /* silent */ }
  };

  return (
    <div ref={ref} className={`relative ${className}`}>
      {/* Bell Button */}
      <button
        id="notification-bell"
        onClick={handleOpen}
        className="relative p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
        aria-label="Notifications"
      >
        <Bell size={20} className={open ? 'text-primary-600' : ''} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {open && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
            <div className="flex items-center gap-2">
              <Bell size={16} className="text-primary-600" />
              <span className="font-semibold text-gray-800">Notifications</span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 bg-primary-100 text-primary-700 text-xs font-bold rounded-full">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                disabled={markingAll}
                className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-800 font-medium disabled:opacity-50"
              >
                {markingAll
                  ? <Loader2 size={12} className="animate-spin" />
                  : <CheckCheck size={12} />}
                Mark all read
              </button>
            )}
          </div>

          {/* Body */}
          <div className="max-h-[420px] overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 size={24} className="animate-spin text-primary-500" />
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <Bell size={32} className="mb-2 opacity-30" />
                <p className="text-sm font-medium">All caught up!</p>
                <p className="text-xs mt-1">No notifications yet.</p>
              </div>
            ) : (
              <ul>
                {notifications.map(n => {
                  const cfg = typeConfig[n.type] || typeConfig.INFO;
                  const Icon = cfg.icon;
                  return (
                    <li
                      key={n.id}
                      onClick={() => !n.isRead && handleMarkRead(n.id)}
                      className={`flex items-start gap-3 px-4 py-3 border-l-4 ${cfg.border} ${
                        n.isRead ? 'bg-white opacity-70' : `${cfg.bg} cursor-pointer hover:opacity-90`
                      } transition-all border-b border-gray-50 last:border-b-0`}
                    >
                      <div className={`mt-0.5 flex-shrink-0 ${cfg.text}`}>
                        <Icon size={16} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className={`text-sm font-semibold leading-tight ${n.isRead ? 'text-gray-600' : 'text-gray-900'}`}>
                            {n.title}
                          </p>
                          <button
                            onClick={e => handleDelete(n.id, e)}
                            className="flex-shrink-0 text-gray-300 hover:text-gray-500 mt-0.5"
                          >
                            <X size={12} />
                          </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{n.message}</p>
                        <div className="flex items-center justify-between mt-1.5">
                          <span className="text-[10px] text-gray-400">{timeAgo(n.createdAt)}</span>
                          {!n.isRead && (
                            <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="px-4 py-2 border-t border-gray-100 bg-gray-50 text-center">
              <span className="text-xs text-gray-400">
                {notifications.length} notification{notifications.length !== 1 ? 's' : ''} total
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
