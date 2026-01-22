import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface UploadingFile {
  id: string;
  file: File;
  name: string;
  progress: number;
  status: 'pending' | 'uploading' | 'complete' | 'error';
  error?: string;
}

interface UseFileUploadOptions {
  onComplete?: (files: UploadingFile[]) => void;
  onError?: (error: string) => void;
}

const getApiUrl = (): string => {
  const override = localStorage.getItem('api_url_override');
  if (override) return override;
  return import.meta.env.VITE_API_URL || 'http://localhost:8000';
};

export const useFileUpload = (options: UseFileUploadOptions = {}) => {
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const updateFileProgress = useCallback((id: string, updates: Partial<UploadingFile>) => {
    setUploadingFiles(prev => 
      prev.map(f => f.id === id ? { ...f, ...updates } : f)
    );
  }, []);

  const uploadFiles = useCallback(async (
    files: File[],
    folderPath: string,
    uploaderId: string
  ): Promise<boolean> => {
    if (files.length === 0) return false;

    // Get auth token
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token;

    // Initialize files with pending status
    const newUploadingFiles: UploadingFile[] = files.map((file, index) => ({
      id: `upload-${Date.now()}-${index}`,
      file,
      name: file.name,
      progress: 0,
      status: 'pending' as const,
    }));

    setUploadingFiles(prev => [...prev, ...newUploadingFiles]);
    setIsUploading(true);

    let successCount = 0;
    let errorCount = 0;

    // Upload files with progress tracking using XMLHttpRequest
    const uploadPromises = newUploadingFiles.map((uploadFile) => {
      return new Promise<void>((resolve) => {
        const formData = new FormData();
        formData.append('files[]', uploadFile.file);
        formData.append('folder_path', folderPath);
        formData.append('uploader_id', uploaderId);

        const xhr = new XMLHttpRequest();

        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const progress = Math.round((event.loaded / event.total) * 100);
            updateFileProgress(uploadFile.id, { progress, status: 'uploading' });
          }
        });

        xhr.addEventListener('load', () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            updateFileProgress(uploadFile.id, { progress: 100, status: 'complete' });
            successCount++;
          } else {
            updateFileProgress(uploadFile.id, { 
              status: 'error', 
              error: `Upload failed: ${xhr.status}` 
            });
            errorCount++;
          }
          resolve();
        });

        xhr.addEventListener('error', () => {
          updateFileProgress(uploadFile.id, { 
            status: 'error', 
            error: 'Network error' 
          });
          errorCount++;
          resolve();
        });

        xhr.open('POST', `${getApiUrl()}/api/upload`);
        
        if (token) {
          xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        }

        updateFileProgress(uploadFile.id, { status: 'uploading' });
        xhr.send(formData);
      });
    });

    await Promise.all(uploadPromises);
    setIsUploading(false);

    // Clean up completed uploads after delay
    setTimeout(() => {
      setUploadingFiles(prev => 
        prev.filter(f => f.status !== 'complete')
      );
    }, 3000);

    if (errorCount > 0) {
      options.onError?.(`${errorCount} file(s) failed to upload`);
    }

    if (successCount > 0) {
      options.onComplete?.(newUploadingFiles.filter(f => f.status === 'complete'));
      return true;
    }

    return false;
  }, [updateFileProgress, options]);

  const cancelUpload = useCallback((id: string) => {
    setUploadingFiles(prev => prev.filter(f => f.id !== id));
  }, []);

  const clearCompleted = useCallback(() => {
    setUploadingFiles(prev => prev.filter(f => f.status !== 'complete'));
  }, []);

  const clearAll = useCallback(() => {
    setUploadingFiles([]);
    setIsUploading(false);
  }, []);

  const totalProgress = uploadingFiles.length > 0
    ? uploadingFiles.reduce((acc, f) => acc + f.progress, 0) / uploadingFiles.length
    : 0;

  return {
    uploadingFiles,
    isUploading,
    totalProgress,
    uploadFiles,
    cancelUpload,
    clearCompleted,
    clearAll,
  };
};
