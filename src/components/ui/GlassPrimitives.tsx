import React, { Component, ReactNode } from 'react'
import { AlertTriangle, Box } from 'lucide-react'

interface ErrorBoundaryState {
  hasError: boolean
}

export class SceneErrorBoundary extends Component<
  { children: ReactNode; fallbackLabel?: string },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-2xl bg-slate-950/80 p-6 text-center text-slate-300">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-400">
            <Box className="h-6 w-6" />
          </div>
          <p className="text-sm font-medium text-white">
            {this.props.fallbackLabel ?? '3D Viewport Unavailable'}
          </p>
          <p className="max-w-xs text-xs text-slate-400">
            WebGL rendering could not initialize on this device. All controls remain fully interactive.
          </p>
        </div>
      )
    }
    return this.props.children
  }
}

export const StatusBadge: React.FC<{
  label: string
  tone?: 'cyan' | 'emerald' | 'amber' | 'rose' | 'slate'
  pulse?: boolean
}> = ({ label, tone = 'cyan', pulse = false }) => {
  const toneClasses: Record<string, { wrap: string; dot: string }> = {
    cyan: {
      wrap: 'bg-cyan-500/15 text-cyan-800 border-cyan-500/35 dark:text-cyan-300 dark:border-cyan-400/30',
      dot: 'bg-cyan-500 dark:bg-cyan-400',
    },
    emerald: {
      wrap: 'bg-emerald-500/15 text-emerald-800 border-emerald-500/35 dark:text-emerald-300 dark:border-emerald-400/30',
      dot: 'bg-emerald-500 dark:bg-emerald-400',
    },
    amber: {
      wrap: 'bg-amber-500/15 text-amber-800 border-amber-500/35 dark:text-amber-300 dark:border-amber-400/30',
      dot: 'bg-amber-500 dark:bg-amber-400',
    },
    rose: {
      wrap: 'bg-rose-500/15 text-rose-800 border-rose-500/40 dark:text-rose-300 dark:border-rose-400/35',
      dot: 'bg-rose-500 dark:bg-rose-400',
    },
    slate: {
      wrap: 'bg-slate-500/15 text-slate-700 border-slate-400/35 dark:text-slate-300 dark:border-slate-400/25',
      dot: 'bg-slate-500 dark:bg-slate-400',
    },
  }
  const styles = toneClasses[tone]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wider uppercase ${styles.wrap}`}
    >
      <span className="relative flex h-2 w-2 items-center justify-center">
        {pulse && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${styles.dot}`}
          />
        )}
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${styles.dot}`} />
      </span>
      {label}
    </span>
  )
}

export const AlertBanner: React.FC<{
  title: string
  description: string
  onAction?: () => void
  actionLabel?: string
}> = ({ title, description, onAction, actionLabel }) => (
  <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/12 px-4 py-3 text-rose-200 backdrop-blur-md">
    <div className="flex items-center gap-3">
      <AlertTriangle className="h-5 w-5 shrink-0 text-rose-400" />
      <div>
        <p className="text-xs font-bold tracking-wide uppercase text-rose-300">{title}</p>
        <p className="text-xs text-rose-100/80">{description}</p>
      </div>
    </div>
    {onAction && actionLabel && (
      <button
        onClick={onAction}
        className="shrink-0 rounded-xl border border-rose-400/50 bg-rose-500/25 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500/40"
      >
        {actionLabel}
      </button>
    )}
  </div>
)
