import React from 'react';
import { Upload, FolderInput } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DropZoneOverlayProps {
  isActive: boolean;
  isDragOverFolder?: boolean;
  folderName?: string;
}

export const DropZoneOverlay: React.FC<DropZoneOverlayProps> = ({
  isActive,
  isDragOverFolder = false,
  folderName,
}) => {
  if (!isActive) return null;

  return (
    <div
      className={cn(
        "absolute inset-0 z-50 flex items-center justify-center backdrop-blur-sm transition-all",
        isDragOverFolder
          ? "bg-primary/20"
          : "bg-background/80"
      )}
    >
      <div className="rounded-xl bg-background/95 p-8 shadow-2xl border-2 border-dashed border-primary text-center">
        {isDragOverFolder ? (
          <>
            <FolderInput className="mx-auto h-12 w-12 text-primary mb-3" />
            <p className="text-lg font-semibold">Move to {folderName}</p>
            <p className="text-sm text-muted-foreground">Release to move files here</p>
          </>
        ) : (
          <>
            <Upload className="mx-auto h-12 w-12 text-primary mb-3" />
            <p className="text-lg font-semibold">Drop files to upload</p>
            <p className="text-sm text-muted-foreground">Files will be uploaded to the current folder</p>
          </>
        )}
      </div>
    </div>
  );
};
