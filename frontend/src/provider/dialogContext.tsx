import { createContext, useContext, useState, useRef, type ReactNode } from 'react';
import { ConfirmDialog, type DialogVariant, type PromptConfig } from '@/components/common/ConfirmDialog';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: DialogVariant;
}

export interface AlertOptions {
  title: string;
  message: string;
  confirmText?: string;
  variant?: DialogVariant;
}

export interface PromptOptions {
  title: string;
  message: string;
  placeholder?: string;
  defaultValue?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: DialogVariant;
}

interface DialogContextValue {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  alert: (options: AlertOptions | string) => Promise<void>;
  prompt: (options: PromptOptions | string) => Promise<string | null>;
}

const DialogContext = createContext<DialogContextValue | undefined>(undefined);

export function DialogProvider({ children }: { children: ReactNode }) {
  const [dialogState, setDialogState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText: string;
    cancelText: string;
    variant: DialogVariant;
    isAlertOnly: boolean;
    promptConfig: PromptConfig | null;
  }>({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    variant: 'primary',
    isAlertOnly: false,
    promptConfig: null,
  });

  const resolverRef = useRef<((value: any) => void) | null>(null);

  const confirm = (options: ConfirmOptions): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
      setDialogState({
        isOpen: true,
        title: options.title,
        message: options.message,
        confirmText: options.confirmText || 'Confirm',
        cancelText: options.cancelText || 'Cancel',
        variant: options.variant || 'primary',
        isAlertOnly: false,
        promptConfig: null,
      });
    });
  };

  const alert = (options: AlertOptions | string): Promise<void> => {
    return new Promise<void>((resolve) => {
      resolverRef.current = () => resolve();
      const opts =
        typeof options === 'string'
          ? { title: 'Notification', message: options, variant: 'primary' as DialogVariant }
          : options;

      setDialogState({
        isOpen: true,
        title: opts.title || 'Notification',
        message: opts.message,
        confirmText: opts.confirmText || 'Acknowledge',
        cancelText: '',
        variant: opts.variant || 'primary',
        isAlertOnly: true,
        promptConfig: null,
      });
    });
  };

  const prompt = (options: PromptOptions | string): Promise<string | null> => {
    return new Promise<string | null>((resolve) => {
      resolverRef.current = resolve;
      const opts =
        typeof options === 'string'
          ? { title: 'Input Required', message: options, variant: 'primary' as DialogVariant }
          : options;

      setDialogState({
        isOpen: true,
        title: opts.title || 'Input Required',
        message: opts.message,
        confirmText: opts.confirmText || 'Submit',
        cancelText: opts.cancelText || 'Cancel',
        variant: opts.variant || 'primary',
        isAlertOnly: false,
        promptConfig: {
          placeholder: opts.placeholder || '',
          defaultValue: opts.defaultValue || '',
        },
      });
    });
  };

  const handleConfirm = (inputValue?: string) => {
    const isPrompt = !!dialogState.promptConfig;
    setDialogState((prev) => ({ ...prev, isOpen: false }));
    if (resolverRef.current) {
      if (isPrompt) {
        resolverRef.current(inputValue ?? '');
      } else {
        resolverRef.current(true);
      }
      resolverRef.current = null;
    }
  };

  const handleCancel = () => {
    const isPrompt = !!dialogState.promptConfig;
    setDialogState((prev) => ({ ...prev, isOpen: false }));
    if (resolverRef.current) {
      if (isPrompt) {
        resolverRef.current(null);
      } else {
        resolverRef.current(false);
      }
      resolverRef.current = null;
    }
  };

  return (
    <DialogContext.Provider value={{ confirm, alert, prompt }}>
      {children}
      <ConfirmDialog
        isOpen={dialogState.isOpen}
        title={dialogState.title}
        message={dialogState.message}
        confirmText={dialogState.confirmText}
        cancelText={dialogState.cancelText}
        variant={dialogState.variant}
        isAlertOnly={dialogState.isAlertOnly}
        promptConfig={dialogState.promptConfig}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    </DialogContext.Provider>
  );
}

export function useDialog(): DialogContextValue {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error('useDialog must be used within a DialogProvider');
  }
  return context;
}
