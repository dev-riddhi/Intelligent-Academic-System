import { useState, useEffect } from 'react';
import { ShieldCheck, Trash2, Upload, FileText } from 'lucide-react';
import {
  PageHeader,
  Button,
  Badge,
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  LoadingState,
  EmptyState,
} from '@/components/common';
import { studentApi, type StudentDocumentItem } from './api';
import { useDialog } from '@/provider/dialogContext';

export default function StudentDocuments() {
  const { alert: alertDialog, prompt: promptDialog, confirm: confirmDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState<StudentDocumentItem[]>([]);
  const [uploading, setUploading] = useState(false);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const res = await studentApi.getDocuments();
      if (res.data) {
        setDocuments(res.data);
      }
    } catch (err) {
      console.error('Failed to load student documents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleUpload = async () => {
    const docName = await promptDialog({
      title: 'Upload Academic Document',
      message: 'Enter the document title or identifier to register:',
      placeholder: 'Document title',
      confirmText: 'Upload',
      variant: 'primary',
    });
    if (!docName || !docName.trim()) return;

    try {
      setUploading(true);
      await studentApi.uploadDocument({
        documentName: docName.trim(),
        documentType: 'PDF',
        filePath: `/uploads/documents/${encodeURIComponent(docName.trim())}.pdf`,
      });
      await fetchDocuments();
    } catch (err) {
      console.error('Document upload failed:', err);
      await alertDialog({
        title: 'Upload Error',
        message: 'Failed to register academic document.',
        variant: 'danger',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (doc: StudentDocumentItem) => {
    const confirmed = await confirmDialog({
      title: 'Delete Document',
      message: `Delete ${doc.documentName}?`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
    });
    if (!confirmed) return;

    try {
      await studentApi.deleteDocument(doc.id);
      await fetchDocuments();
    } catch (err: any) {
      await alertDialog({
        title: 'Delete Error',
        message: err?.message || 'Failed to delete document.',
        variant: 'danger',
      });
    }
  };

  return (
    <>
      <PageHeader
        title="Documents"
        badge={`${documents.length} Files`}
        badgeVariant="emerald"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Upload style={{ width: '13px', height: '13px' }} />}
            onClick={handleUpload}
            disabled={uploading}
          >
            {uploading ? 'Uploading...' : 'Upload Document'}
          </Button>
        }
      />

      <Card>
        <CardHeader
          title="Records"
          actions={<Badge variant="neutral">{documents.length} Files</Badge>}
        />

        <CardContent>
          {loading ? (
            <LoadingState message="Loading documents..." />
          ) : documents.length === 0 ? (
            <EmptyState title="No student documents uploaded" icon={<FileText size={32} className="text-zinc-400" />} />
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(min(260px, 100%), 1fr))',
                gap: '16px',
                minWidth: 0,
                boxSizing: 'border-box',
                width: '100%',
              }}
            >
              {documents.map((doc) => (
                <Card key={doc.id} className="transition-colors" style={{ justifyContent: 'space-between' }}>
                  <CardContent style={{ gap: '8px', overflow: 'hidden' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', minWidth: 0 }}>
                      <Badge variant="neutral" size="sm">
                        {doc.documentType || 'PDF'}
                      </Badge>
                      <Badge
                        variant={doc.verificationStatus?.includes('VERIFIED') ? 'success' : 'neutral'}
                        size="sm"
                        icon={<ShieldCheck style={{ width: '11px', height: '11px', flexShrink: 0 }} />}
                      >
                        {doc.verificationStatus ? doc.verificationStatus.replace(/_/g, ' ') : 'Verified'}
                      </Badge>
                    </div>
                    <h4 className="text-xs font-bold text-zinc-900 dark:text-white leading-snug truncate" title={doc.documentName}>
                      {doc.documentName}
                    </h4>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
                      <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 truncate" style={{ minWidth: 0 }}>
                        {doc.filePath || 'Repository'}
                      </span>
                      <span className="text-[10px] font-mono text-zinc-400" style={{ flexShrink: 0 }}>
                        {doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : '—'}
                      </span>
                    </div>
                  </CardContent>
                  <CardFooter style={{ justifyContent: 'flex-end' }}>
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<Trash2 style={{ width: '12px', height: '12px', flexShrink: 0 }} />}
                      onClick={() => handleDelete(doc)}
                      className="text-zinc-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
                    >
                      Delete
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
