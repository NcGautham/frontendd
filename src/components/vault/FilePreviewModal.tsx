import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Download, 
  Trash2, 
  Move, 
  Save, 
  X,
  FileImage,
  Calendar,
  User,
  HardDrive,
  Folder
} from 'lucide-react';
import { downloadFile, getCurrentApiUrl } from '@/lib/api';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { saveAs } from 'file-saver';
import type { FileItem } from '@/lib/types';

interface FilePreviewModalProps {
  file: FileItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete?: (file: FileItem) => void;
  onMove?: (file: FileItem) => void;
  onSaveToDocuments?: (file: FileItem) => void;
}

export const FilePreviewModal: React.FC<FilePreviewModalProps> = ({
  file,
  open,
  onOpenChange,
  onDelete,
  onMove,
  onSaveToDocuments,
}) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      setPreviewError(false);
      return;
    }

    // Check file type inside useEffect to avoid stale closures
    const isImage = file.filename.match(/\.(jpg|jpeg|png|gif|webp|svg|bmp|tiff|tif|ico|heic|heif)$/i);
    const isVideo = file.filename.match(/\.(mp4|mov|webm|ogg|m4v|avi|mkv|flv|wmv|3gp|mpg|mpeg)$/i);

    let isActive = true;
    const loadPreview = async () => {
      if (!isImage && !isVideo) {
        setPreviewUrl(null);
        return;
      }

      setPreviewError(false);
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const token = session?.access_token;
        
        // Use thumbnail endpoint for images, preview for videos
        const endpoint = isImage 
          ? `${getCurrentApiUrl()}/api/file/${file.id}/thumbnail`
          : `${getCurrentApiUrl()}/api/file/${file.id}/preview`;
        
        const headers: HeadersInit = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        
        const response = await fetch(endpoint, { headers });
        
        if (!response.ok) {
          throw new Error(`Preview failed: ${response.status}`);
        }
        
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        
        if (isActive) {
          setPreviewUrl(objectUrl);
        } else {
          URL.revokeObjectURL(objectUrl);
        }
      } catch (error) {
        console.error('Preview load error:', error);
        if (isActive) {
          setPreviewUrl(null);
          setPreviewError(true);
        }
      }
    };

    loadPreview();

    return () => {
      isActive = false;
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [file?.id, file?.filename]);

  if (!file) return null;

  // Compute file type for render
  const isImage = file.filename.match(/\.(jpg|jpeg|png|gif|webp|svg|bmp|tiff|tif|ico|heic|heif)$/i);
  const isVideo = file.filename.match(/\.(mp4|mov|webm|ogg|m4v|avi|mkv|flv|wmv|3gp|mpg|mpeg)$/i);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleDownload = async () => {
    if (!file) return;
    setIsDownloading(true);
    try {
      const blob = await downloadFile(file.id);
      saveAs(blob, file.filename);
      toast({ title: 'Download started', description: `Downloading ${file.filename}` });
    } catch (error) {
      toast({ title: 'Download failed', description: 'Failed to download file.', variant: 'destructive' });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 pr-8">
            <FileImage className="h-5 w-5" />
            <span className="truncate">{file.filename}</span>
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 md:grid-cols-3">
          {/* Preview */}
          <div className="md:col-span-2">
            <div className="flex aspect-video items-center justify-center rounded-lg border bg-muted">
              {isImage && previewUrl ? (
                <img
                  src={previewUrl}
                  alt={file.filename}
                  className="h-full w-full rounded-lg object-contain"
                  onError={(e) => {
                    console.error('Image load error:', e);
                    setPreviewError(true);
                    setPreviewUrl(null);
                  }}
                />
              ) : null}
              {isVideo && previewUrl ? (
                <video
                  src={previewUrl}
                  controls
                  className="h-full w-full rounded-lg object-contain"
                  onError={(e) => {
                    console.error('Video load error:', e);
                    setPreviewError(true);
                    setPreviewUrl(null);
                  }}
                />
              ) : null}
              <div className={`text-center ${isImage || isVideo ? (previewUrl ? 'hidden' : '') : ''}`}>
                <FileImage className="mx-auto h-16 w-16 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">
                  {previewError ? 'Preview failed to load' : 'Preview not available'}
                </p>
              </div>
            </div>
          </div>

          {/* Metadata */}
          <div className="space-y-4">
            <div>
              <h4 className="mb-2 text-sm font-semibold">Details</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <HardDrive className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Size:</span>
                  <Badge variant="secondary">{formatFileSize(file.size_bytes)}</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Uploaded:</span>
                </div>
                <p className="pl-6 text-xs">{formatDate(file.created_at)}</p>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">By:</span>
                  <span>{file.uploader_name || file.uploader_id}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Folder className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Path:</span>
                </div>
                <p className="truncate pl-6 text-xs">{file.path}</p>
              </div>
            </div>

            <Separator />

            {/* Actions */}
            <div className="space-y-2">
              <h4 className="mb-2 text-sm font-semibold">Actions</h4>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full justify-start"
                onClick={handleDownload}
                disabled={isDownloading}
              >
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full justify-start"
                onClick={() => onMove?.(file)}
              >
                <Move className="mr-2 h-4 w-4" />
                Move to Folder
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full justify-start"
                onClick={() => onSaveToDocuments?.(file)}
              >
                <Save className="mr-2 h-4 w-4" />
                Save to Documents
              </Button>
              <Separator />
              <Button 
                variant="destructive" 
                size="sm" 
                className="w-full justify-start"
                onClick={() => onDelete?.(file)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
