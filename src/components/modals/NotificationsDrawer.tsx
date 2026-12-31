import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, Bell, CheckCircle2, Info, ShieldAlert, X } from 'lucide-react'
import { NotificationItem } from '../../types/system'

interface NotificationsDrawerProps {
  open: boolean
  onClose: () => void
  items: NotificationItem[]
  onMarkAllRead: () => void
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  open,
  onClose,
  items,
  onMarkAllRead,
}) => {
  const iconFor = (kind: NotificationItem['kind']) => {
    switch (kind) {
      case 'success':
        return <CheckCircle2 className="h-4 w-4 text-emerald-400" />
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-amber-400" />
      case 'alert':
        return <ShieldAlert className="h-4 w-4 text-rose-400" />
      default:
        return <Info className="h-4 w-4 text-sky-400" />
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong flex h-full w-full max-w-sm flex-col border-l border-[var(--border-subtle)] p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Bell className="h-5 w-5 text-cyan-400" />
                <h2 className="font-display text-base font-bold">System Telemetry Feed</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close notifications"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-chip)] text-[var(--text-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onMarkAllRead}
              className="mb-4 self-start text-xs font-semibold text-cyan-400 hover:underline"
            >
              Mark all as read
            </button>

            <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
              {items.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-2xl border p-3.5 transition ${
                    n.read
                      ? 'border-[var(--border-subtle)] bg-[var(--bg-chip)]/60 opacity-80'
                      : 'border-cyan-400/35 bg-cyan-500/10'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 shrink-0">{iconFor(n.kind)}</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold">{n.title}</p>
                        <span className="font-mono text-[10px] text-[var(--text-muted)]">
                          {n.time}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">{n.detail}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
