import { useState, useEffect } from 'react';
import { ShieldCheck, Trash2, Upload, Loader2, FileText } from 'lucide-react';
import {
  PageHeader,
  Button,
  Badge,
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  Modal,
  Input,
  Select,
} from '@/components/common';
import { studentApi, type StudentDocumentItem } from '../api';
import { useDialog } from '@/provider/dialogContext';

export default function StudentDocuments() {
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState<StudentDocumentItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    documentName: '',
    documentType: 'PDF',
    filePath: '',
  });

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

  const handleOpenUpload = () => {
    setFormData({
      documentName: '',
      documentType: 'PDF',
      filePath: '',
    });
    setIsModalOpen(true);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const docName = formData.documentName.trim();
    if (!docName) return;

    const resolvedPath =
      formData.filePath.trim() ||
      `/uploads/documents/${encodeURIComponent(docName.toLowerCase().replace(/\s+/g, '_'))}.${formData.documentType.toLowerCase() === 'image' ? 'png' : 'pdf'}`;

    try {
      setUploading(true);
      await studentApi.uploadDocument({
        documentName: docName,
        documentType: formData.documentType,
        filePath: resolvedPath,
      });
      setIsModalOpen(false);
      await fetchDocuments();
    } catch (err: any) {
      console.error('Document upload failed:', err);
      await alertDialog({
        title: 'Upload Error',
        message: err?.message || 'Failed to register academic document.',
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

  const docTypeOptions = [
    { value: 'PDF', label: 'PDF Document' },
    { value: 'CERTIFICATE', label: 'Certificate' },
    { value: 'ID_CARD', label: 'Identity Card' },
    { value: 'IMAGE', label: 'Image Scan' },
    { value: 'OTHER', label: 'Other' },
  ];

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
            leftIcon={<Upload style={{ width: '13px', height: '13px', flexShrink: 0 }} />}
            onClick={handleOpenUpload}
          >
            Upload Document
          </Button>
        }
      />

      <Card>
        <CardHeader
          title="Document Vault"
          actions={<Badge variant="neutral">{documents.length} Files</Badge>}
        />

        <CardContent>
          {loading ? (
            <div
              className="text-zinc-500 text-xs"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '48px 16px',
                gap: '8px',
                boxSizing: 'border-box',
              }}
            >
              <Loader2 style={{ width: '16px', height: '16px', flexShrink: 0 }} className="animate-spin text-zinc-400" />
              <span>Loading documents...</span>
            </div>
          ) : documents.length === 0 ? (
            <div
              className="text-zinc-500 text-xs"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '48px 16px',
                gap: '8px',
                boxSizing: 'border-box',
              }}
            >
              <FileText style={{ width: '32px', height: '32px', flexShrink: 0 }} className="text-zinc-400 stroke-[1.5]" />
              <span>No student documents uploaded</span>
            </div>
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
                <Card key={doc.id} className="hover:border-black dark:hover:border-white hover:-translate-y-0.5 transition-all">
                  <CardContent style={{ flex: 1, gap: '8px', padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', minWidth: 0 }}>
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
                    <div style={{ minWidth: 0, overflow: 'hidden' }}>
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-white leading-snug truncate" title={doc.documentName}>
                        {doc.documentName}
                      </h4>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
                      <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 truncate" style={{ minWidth: 0 }}>
                        {doc.filePath || 'Repository'}
                      </span>
                      <span className="text-[10px] font-mono text-zinc-400" style={{ flexShrink: 0 }}>
                        {doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : '—'}
                      </span>
                    </div>
                  </CardContent>

                  <CardFooter style={{ justifyContent: 'flex-end', padding: '10px 16px' }}>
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

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Upload Academic Document"
        maxWidth="480px"
        footer={
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" form="student-doc-form" variant="primary" size="md" disabled={uploading}>
              {uploading ? 'Uploading...' : 'Register Document'}
            </Button>
          </div>
        }
      >
        <form
          id="student-doc-form"
          onSubmit={handleUploadSubmit}
          style={{ width: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px', boxSizing: 'border-box' }}
        >
          <Input
            label="Document Title"
            required
            placeholder="e.g. Fellowship Award Letter"
            value={formData.documentName}
            onChange={(e) => setFormData({ ...formData, documentName: e.target.value })}
          />
          <Select
            label="Document Type"
            fullWidth
            value={formData.documentType}
            onChange={(val) => setFormData({ ...formData, documentType: val })}
            options={docTypeOptions}
          />
          <Input
            label="File Path (optional)"
            placeholder="/uploads/documents/file.pdf"
            value={formData.filePath}
            onChange={(e) => setFormData({ ...formData, filePath: e.target.value })}
          />
        </form>
      </Modal>
    </>
  );
}
