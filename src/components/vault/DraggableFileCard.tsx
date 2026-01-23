import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { FileImage, Eye, Folder, GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getCurrentApiUrl } from '@/lib/api';
import { supabase } from '@/integrations/supabase/client';
import type { FileItem } from '@/lib/types';

interface DraggableFileCardProps {
  file: FileItem;
  isSelected: boolean;
  viewMode: 'grid' | 'list';
  onToggleSelection: () => void;
  onFileClick: () => void;
  onFolderClick: () => void;
  onDragStart: (e: React.DragEvent, file: FileItem) => void;
  onDragEnd: (e: React.DragEvent) => void;
}

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const DraggableFileCard: React.FC<DraggableFileCardProps> = ({
  file,
  isSelected,
  viewMode,
  onToggleSelection,
  onFileClick,
  onFolderClick,
  onDragStart,
  onDragEnd,
}) => {
  const handleClick = () => {
    if (file.type === 'folder') {
      onFolderClick();
    } else {
      onFileClick();
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    if (file.type === 'file') {
      onDragStart(e, file);
    }
  };

  if (viewMode === 'list') {
    return (
      <div
        draggable={file.type === 'file'}
        onDragStart={handleDragStart}
        onDragEnd={onDragEnd}
        className={cn(
          "grid grid-cols-[auto_auto_1fr_120px_120px_100px] gap-4 border-b px-4 py-2 hover:bg-muted/30 cursor-pointer items-center transition-colors",
          isSelected && "bg-primary/10",
          file.type === 'file' && "cursor-grab active:cursor-grabbing"
        )}
        onClick={handleClick}
      >
        {file.type === 'file' && (
          <GripVertical className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100" />
        )}
        {file.type === 'folder' && <div className="w-4" />}
        
        <Checkbox
          checked={isSelected}
          onCheckedChange={onToggleSelection}
          onClick={(e) => e.stopPropagation()}
        />
        <div className="flex items-center gap-2 truncate">
          {file.type === 'folder' ? (
            <Folder className="h-4 w-4 text-primary" />
          ) : (
            <FileImage className="h-4 w-4 text-muted-foreground" />
          )}
          <span className="truncate">{file.filename}</span>
        </div>
        <div className="truncate text-sm text-muted-foreground">{file.uploader_name || '-'}</div>
        <div className="text-sm text-muted-foreground">{formatDate(file.created_at)}</div>
        <div className="text-sm text-muted-foreground">
          {file.type === 'file' ? formatFileSize(file.size_bytes) : '-'}
        </div>
      </div>
    );
  }

  const [thumbnailSrc, setThumbnailSrc] = useState<string | null>(null);
  const [thumbnailError, setThumbnailError] = useState(false);

  useEffect(() => {
    let isActive = true;
    const loadThumbnail = async () => {
      // Check if file is an image or video
      const isImage = file.filename.match(/\.(jpg|jpeg|png|gif|webp|svg|bmp|tiff|tif|ico|heic|heif)$/i);
      const isVideo = file.filename.match(/\.(mp4|mov|webm|ogg|m4v|avi|mkv|flv|wmv|3gp|mpg|mpeg)$/i);
      
      // If no thumbnail_url but file is image/video, try to use thumbnail endpoint
      const thumbnailUrl = file.thumbnail_url 
        ? (file.thumbnail_url.startsWith('http') 
            ? file.thumbnail_url 
            : `${getCurrentApiUrl()}${file.thumbnail_url.startsWith('/') ? '' : '/'}${file.thumbnail_url}`)
        : (isImage || isVideo) 
          ? `${getCurrentApiUrl()}/api/file/${file.id}/thumbnail`
          : null;
      
      if (!thumbnailUrl) {
        setThumbnailSrc(null);
        return;
      }

      // Load thumbnail with authentication
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const token = session?.access_token;
        const headers: HeadersInit = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        
        const response = await fetch(thumbnailUrl, { headers });
        if (response.ok) {
          const blob = await response.blob();
          const objectUrl = URL.createObjectURL(blob);
          if (isActive) {
            setThumbnailSrc(objectUrl);
            setThumbnailError(false);
          } else {
            URL.revokeObjectURL(objectUrl);
          }
        } else {
          if (isActive) {
            setThumbnailError(true);
            setThumbnailSrc(null);
          }
        }
      } catch (error) {
        console.error('Thumbnail load error:', error);
        if (isActive) {
          setThumbnailError(true);
          setThumbnailSrc(null);
        }
      }
    };

    loadThumbnail();

    return () => {
      isActive = false;
      if (thumbnailSrc && thumbnailSrc.startsWith('blob:')) {
        URL.revokeObjectURL(thumbnailSrc);
      }
    };
  }, [file.thumbnail_url, file.id, file.filename]);

  return (
    <Card
      draggable={file.type === 'file'}
      onDragStart={handleDragStart}
      onDragEnd={onDragEnd}
      className={cn(
        "group relative transition-all hover:shadow-md",
        isSelected && "ring-2 ring-primary",
        file.type === 'file' && "cursor-grab active:cursor-grabbing"
      )}
    >
      <div className="absolute left-2 top-2 z-10">
        <Checkbox
          checked={isSelected}
          onCheckedChange={onToggleSelection}
          onClick={(e) => e.stopPropagation()}
        />
      </div>

      {file.type === 'file' && (
        <div className="absolute right-2 top-2 z-10 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <Button
            variant="secondary"
            size="icon"
            className="h-7 w-7"
            onClick={(e) => {
              e.stopPropagation();
              onFileClick();
            }}
          >
            <Eye className="h-4 w-4" />
          </Button>
        </div>
      )}

      <div className="p-3 cursor-pointer" onClick={handleClick}>
        <div className="mb-2 flex aspect-square items-center justify-center rounded bg-muted">
          {file.type === 'folder' ? (
            <Folder className="h-12 w-12 text-primary" />
          ) : thumbnailSrc && !thumbnailError ? (
            <img
              src={thumbnailSrc}
              alt={file.filename}
              className="h-full w-full object-cover rounded"
              loading="lazy"
              onError={() => {
                setThumbnailError(true);
                if (thumbnailSrc && thumbnailSrc.startsWith('blob:')) {
                  URL.revokeObjectURL(thumbnailSrc);
                }
                setThumbnailSrc(null);
              }}
            />
          ) : (
            <FileImage className="h-12 w-12 text-muted-foreground" />
          )}
        </div>
        <p className="truncate text-sm font-medium">{file.filename}</p>
        <p className="text-xs text-muted-foreground">
          {file.type === 'file' ? formatFileSize(file.size_bytes) : 'Folder'}
        </p>
        {file.uploader_name && (
          <p className="truncate text-xs text-muted-foreground">{file.uploader_name}</p>
        )}
      </div>
    </Card>
  );
};
