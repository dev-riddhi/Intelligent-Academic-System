import React, { useEffect } from 'react';
import {
  AlertTriangle,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import { Button } from './Button';

export type DialogVariant = 'danger' | 'warning' | 'primary' | 'info' | 'success';

export interface PromptConfig {
  placeholder?: string;
  defaultValue?: string;
}

export interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: DialogVariant;
  isAlertOnly?: boolean;
  promptConfig?: PromptConfig | null;
  onConfirm: (promptValue?: string) => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'primary',
  isAlertOnly = false,
  promptConfig = null,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const [inputValue, setInputValue] = React.useState('');

  useEffect(() => {
    if (isOpen) {
      setInputValue(promptConfig?.defaultValue || '');
    }
  }, [isOpen, promptConfig]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onCancel();
      } else if (event.key === 'Enter' && !promptConfig) {
        onConfirm();
      }
    }
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onConfirm, onCancel, promptConfig]);

  if (!isOpen) return null;

  // Icon & Theme Mapping
  const iconConfig = {
    danger: {
      icon: AlertTriangle,
      iconClass: 'text-red-600 dark:text-red-400',
      bgClass: 'bg-red-100 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50',
      confirmVariant: 'primary' as const,
      confirmButtonClass: 'bg-red-600 hover:bg-red-700 text-white dark:bg-red-600 dark:hover:bg-red-700',
    },
    warning: {
      icon: AlertCircle,
      iconClass: 'text-amber-600 dark:text-amber-400',
      bgClass: 'bg-amber-100 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50',
      confirmVariant: 'primary' as const,
      confirmButtonClass: 'bg-amber-600 hover:bg-amber-700 text-white dark:bg-amber-600 dark:hover:bg-amber-700',
    },
    success: {
      icon: CheckCircle2,
      iconClass: 'text-emerald-600 dark:text-emerald-400',
      bgClass: 'bg-emerald-100 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50',
      confirmVariant: 'primary' as const,
      confirmButtonClass: 'bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-emerald-600 dark:hover:bg-emerald-700',
    },
    info: {
      icon: HelpCircle,
      iconClass: 'text-sky-600 dark:text-sky-400',
      bgClass: 'bg-sky-100 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900/50',
      confirmVariant: 'primary' as const,
      confirmButtonClass: 'bg-black hover:bg-zinc-800 text-white dark:bg-white dark:text-black dark:hover:bg-zinc-200',
    },
    primary: {
      icon: HelpCircle,
      iconClass: 'text-zinc-900 dark:text-white',
      bgClass: 'bg-zinc-100 dark:bg-white/10 border border-zinc-200 dark:border-white/15',
      confirmVariant: 'primary' as const,
      confirmButtonClass: 'bg-black hover:bg-zinc-800 text-white dark:bg-white dark:text-black dark:hover:bg-zinc-200',
    },
  }[variant];

  const IconComponent = iconConfig.icon;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        boxSizing: 'border-box',
      }}
      className="bg-black/60 backdrop-blur-xs animate-in fade-in-0 duration-150"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '460px',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
        }}
        className="academic-surface rounded-xl shadow-2xl border border-zinc-200 dark:border-white/15 bg-white dark:bg-zinc-950 animate-in zoom-in-95 duration-150 overflow-hidden"
      >
        {/* Header with Icon, Title, and Close */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '14px',
            padding: '20px 24px 14px',
            boxSizing: 'border-box',
            width: '100%',
          }}
        >
          {/* Icon Badge */}
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '9999px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxSizing: 'border-box',
            }}
            className={iconConfig.bgClass}
          >
            <IconComponent style={{ width: '20px', height: '20px' }} className={iconConfig.iconClass} />
          </div>

          {/* Title & Message */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              minWidth: 0,
              flex: 1,
              boxSizing: 'border-box',
            }}
          >
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white font-sans tracking-tight">
              {title}
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 font-sans leading-relaxed">
              {message}
            </p>
          </div>

          {/* Dismiss Button */}
          <button
            type="button"
            onClick={onCancel}
            style={{
              width: '26px',
              height: '26px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '4px',
              cursor: 'pointer',
              flexShrink: 0,
            }}
            className="text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 dark:hover:text-white dark:hover:bg-white/10 transition-colors"
            title="Close dialog"
          >
            <X style={{ width: '15px', height: '15px' }} />
          </button>
        </div>

        {/* Optional Prompt Input Field */}
        {promptConfig && (
          <div
            style={{
              padding: '0 24px 16px 78px',
              width: '100%',
              boxSizing: 'border-box',
            }}
          >
            <input
              type="text"
              autoFocus
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onConfirm(inputValue);
                }
              }}
              placeholder={promptConfig.placeholder || ''}
              className="academic-field-control w-full text-xs font-mono rounded border border-zinc-300 dark:border-white/15 bg-zinc-50 dark:bg-black px-3 text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              style={{
                height: '36px',
                width: '100%',
                boxSizing: 'border-box',
              }}
            />
          </div>
        )}

        {/* Action Controls Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '8px',
            padding: '14px 24px',
            borderTop: '1px solid var(--academic-border-subtle)',
            boxSizing: 'border-box',
          }}
          className="bg-zinc-50/50 dark:bg-white/[0.02]"
        >
          {!isAlertOnly && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onCancel}
              style={{ height: '34px', padding: '0 14px' }}
            >
              {cancelText}
            </Button>
          )}
          <button
            type="button"
            onClick={() => onConfirm(promptConfig ? inputValue : undefined)}
            className={`rounded font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center ${iconConfig.confirmButtonClass}`}
            style={{
              height: '34px',
              padding: '0 16px',
              boxSizing: 'border-box',
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
