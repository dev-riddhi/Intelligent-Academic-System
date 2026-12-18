import { Download } from 'lucide-react';
import { request } from '@/api/client';
import { useDialog } from '@/provider/dialogContext';

export function NoteDownload({ id, fileName, portal }: {
  id: string; fileName: string; portal: 'admin' | 'employee' | 'student';
}) {
  const { alert } = useDialog();
  const download = async () => {
    try {
      const file = await request<Blob>(`/${portal}/notes/${id}/file`);
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch {
      await alert({ title: 'Download failed', message: 'The file is unavailable or you no longer have access.', variant: 'danger' });
    }
  };
  return (
    <button type="button" onClick={download} title={fileName}
      className="inline-flex max-w-full items-center gap-1 text-xs underline underline-offset-2">
      <Download size={14} className="shrink-0" /><span className="truncate">{fileName}</span>
    </button>
  );
}
