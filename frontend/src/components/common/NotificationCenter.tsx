import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotifications, type NotificationItem } from '../../context/NotificationContext';

function ToastCard({ notification, onClose }: { notification: NotificationItem; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      className="mb-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">{notification.title}</p>
          <p className="mt-1 text-sm text-slate-600">{notification.message}</p>
        </div>
        <button type="button" onClick={onClose} className="text-sm font-semibold text-slate-500 hover:text-slate-800">
          ×
        </button>
      </div>
    </motion.div>
  );
}

export default function NotificationCenter() {
  const { notifications, isDrawerOpen, closeDrawer, clearAll, removeNotification } = useNotifications();
  const [visibleToasts, setVisibleToasts] = useState<NotificationItem[]>([]);

  useEffect(() => {
    if (notifications.length === 0) {
      setVisibleToasts([]);
      return;
    }

    const latest = notifications[0];
    setVisibleToasts((current) => {
      if (current.some((item) => item.id === latest.id)) {
        return current;
      }
      return [latest, ...current].slice(0, 3);
    });
  }, [notifications]);

  const dismissToast = (id: string) => {
    setVisibleToasts((current) => current.filter((item) => item.id !== id));
    removeNotification(id);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => (isDrawerOpen ? closeDrawer() : window.dispatchEvent(new CustomEvent('open-notifications')))}
        className="fixed bottom-4 right-4 z-40 rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-slate-700"
      >
        Notifications
      </button>

      <div className="fixed right-4 top-20 z-50 w-[min(92vw,22rem)]">
        <AnimatePresence>
          {visibleToasts.map((notification) => (
            <ToastCard key={notification.id} notification={notification} onClose={() => dismissToast(notification.id)} />
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {isDrawerOpen ? (
          <motion.aside
            initial={{ x: 320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 320, opacity: 0 }}
            className="fixed right-0 top-0 z-50 flex h-full w-[min(92vw,24rem)] flex-col border-l border-slate-200 bg-white/95 shadow-2xl backdrop-blur"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-600">Inbox</p>
                <h3 className="text-lg font-semibold text-slate-900">Notifications</h3>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={clearAll} className="text-sm font-semibold text-slate-500 hover:text-slate-800">
                  Clear all
                </button>
                <button type="button" onClick={closeDrawer} className="text-sm font-semibold text-slate-500 hover:text-slate-800">
                  Close
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              {notifications.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
                  No new notifications right now.
                </div>
              ) : (
                <div className="space-y-3">
                  {notifications.map((notification) => (
                    <div key={notification.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{notification.title}</p>
                          <p className="mt-1 text-sm text-slate-600">{notification.message}</p>
                        </div>
                        <button type="button" onClick={() => removeNotification(notification.id)} className="text-sm font-semibold text-slate-500 hover:text-slate-800">
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.aside>
        ) : null}
      </AnimatePresence>
    </>
  );
}
