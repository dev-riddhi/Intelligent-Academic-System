import { useState, type FormEvent } from 'react';
import { FormField, FormGrid, FormStack, Input, Modal, ModalFooter, Notice } from '@/components/common';
import { adminApi } from './api';

interface Props {
  onClose: () => void;
  onCreated: (email: string) => void;
}

export function AddAdminPanel({ onClose, onCreated }: Props) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const close = () => { if (!saving) onClose(); };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = new FormData(event.currentTarget);
    const field = (name: string) => String(form.get(name) ?? '');
    const password = field('password');
    if (password !== field('confirmPassword')) return setError('Passwords do not match.');
    if (password.trim().length < 12 || new TextEncoder().encode(password).length > 72) {
      return setError('Use at least 12 characters and at most 72 bytes for the password.');
    }
    const firstName = field('firstName').trim();
    const lastName = field('lastName').trim();
    const userName = field('userName').trim();
    if (!firstName || !lastName || userName.length < 3) {
      return setError('Enter both names and a username of at least three characters.');
    }
    setSaving(true);
    setError('');
    try {
      const { data } = await adminApi.createAdmin({
        firstName, lastName, userName, email: field('email').trim(), password,
      });
      onCreated(data.email);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create administrator.');
      setSaving(false);
    }
  }

  return (
    <Modal isOpen title="Add administrator" onClose={close}
      description="This account will have full access to all administrative features, including users and permissions."
      footer={<ModalFooter formId="add-admin" submitLabel="Create administrator" isSubmitting={saving} onCancel={close} />}>
      <form id="add-admin" onSubmit={submit}>
        <fieldset disabled={saving}>
          <FormStack>
            <FormGrid>
              <FormField label="First name" htmlFor="admin-first" required>
                <Input id="admin-first" name="firstName" required maxLength={100} />
              </FormField>
              <FormField label="Last name" htmlFor="admin-last" required>
                <Input id="admin-last" name="lastName" required maxLength={100} />
              </FormField>
            </FormGrid>
            <FormField label="Username" htmlFor="admin-username" required>
              <Input id="admin-username" name="userName" autoComplete="off" required minLength={3} maxLength={50} />
            </FormField>
            <FormField label="Email" htmlFor="admin-email" required>
              <Input id="admin-email" name="email" type="email" required maxLength={255} />
            </FormField>
            <FormField label="Password" htmlFor="admin-password" required helperText="Use at least 12 characters.">
              <Input id="admin-password" name="password" type="password" required minLength={12}
                maxLength={72} autoComplete="new-password" showPasswordToggle />
            </FormField>
            <FormField label="Confirm password" htmlFor="admin-confirm" required>
              <Input id="admin-confirm" name="confirmPassword" type="password" required
                autoComplete="new-password" showPasswordToggle />
            </FormField>
            {error && <Notice variant="error">{error}</Notice>}
          </FormStack>
        </fieldset>
      </form>
    </Modal>
  );
}
