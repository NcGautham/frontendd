import React, { useState, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { FileImage, Folder } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FileItem } from '@/lib/types';
import { DraggableFileCard } from './DraggableFileCard';
import { DropZoneOverlay } from './DropZoneOverlay';

interface FileGridProps {
  files: FileItem[];
  viewMode: 'grid' | 'list';
  selectedFiles: Set<string>;
  onToggleSelection: (fileId: string) => void;
  onFileClick: (file: FileItem) => void;
  onFolderClick: (path: string) => void;
  onDropToFolder?: (file: FileItem, folderPath: string) => void;
  loading?: boolean;
}

export const FileGrid: React.FC<FileGridProps> = ({
  files,
  viewMode,
  selectedFiles,
  onToggleSelection,
  onFileClick,
  onFolderClick,
  onDropToFolder,
  loading = false,
}) => {
  const [draggedFile, setDraggedFile] = useState<FileItem | null>(null);
  const [dropTargetFolder, setDropTargetFolder] = useState<string | null>(null);

  const handleDragStart = useCallback((e: React.DragEvent, file: FileItem) => {
    setDraggedFile(file);
    e.dataTransfer.setData('application/json', JSON.stringify(file));
    e.dataTransfer.effectAllowed = 'move';
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedFile(null);
    setDropTargetFolder(null);
  }, []);

  const handleFolderDragOver = useCallback((e: React.DragEvent, folderPath: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (draggedFile) {
      setDropTargetFolder(folderPath);
    }
  }, [draggedFile]);

  const handleFolderDragLeave = useCallback(() => {
    setDropTargetFolder(null);
  }, []);

  const handleFolderDrop = useCallback((e: React.DragEvent, folder: FileItem) => {
    e.preventDefault();
    e.stopPropagation();
    setDropTargetFolder(null);

    if (draggedFile && onDropToFolder) {
      const destinationPath = folder.path === '/' 
        ? `/${folder.filename}` 
        : `${folder.path}/${folder.filename}`;
      onDropToFolder(draggedFile, destinationPath);
    }
  }, [draggedFile, onDropToFolder]);

  if (loading) {
    return (
      <div className="flex-1 overflow-auto p-4">
        <div className={viewMode === 'grid' 
          ? 'grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5' 
          : 'space-y-2'
        }>
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="p-3">
                <div className="mb-2 aspect-square rounded bg-muted" />
                <div className="h-4 w-3/4 rounded bg-muted" />
                <div className="mt-1 h-3 w-1/2 rounded bg-muted" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <div className="text-center">
          <FileImage className="mx-auto h-12 w-12 text-muted-foreground" />
          <p className="mt-2 text-lg font-medium text-muted-foreground">No files found</p>
          <p className="text-sm text-muted-foreground">Upload files or navigate to a different folder</p>
        </div>
      </div>
    );
  }

  if (viewMode === 'list') {
    return (
      <div className="flex-1 overflow-auto p-4">
        <div className="rounded-md border">
          <div className="grid grid-cols-[auto_auto_1fr_120px_120px_100px] gap-4 border-b bg-muted/50 px-4 py-2 text-sm font-medium text-muted-foreground">
            <div className="w-4" />
            <div className="w-6" />
            <div>Name</div>
            <div>Uploader</div>
            <div>Date</div>
            <div>Size</div>
          </div>
          {files.map((file) => {
            const isDropTarget = file.type === 'folder' && 
              dropTargetFolder === (file.path === '/' ? `/${file.filename}` : `${file.path}/${file.filename}`);

            return (
              <div
                key={file.id}
                onDragOver={(e) => file.type === 'folder' && handleFolderDragOver(e, 
                  file.path === '/' ? `/${file.filename}` : `${file.path}/${file.filename}`
                )}
                onDragLeave={handleFolderDragLeave}
                onDrop={(e) => file.type === 'folder' && handleFolderDrop(e, file)}
                className={cn(
                  "group transition-colors",
                  isDropTarget && "bg-primary/20"
                )}
              >
                <DraggableFileCard
                  file={file}
                  isSelected={selectedFiles.has(file.id)}
                  viewMode="list"
                  onToggleSelection={() => onToggleSelection(file.id)}
                  onFileClick={() => onFileClick(file)}
                  onFolderClick={() => onFolderClick(file.path + '/' + file.filename)}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto p-4">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {files.map((file) => {
          const folderPath = file.path === '/' ? `/${file.filename}` : `${file.path}/${file.filename}`;
          const isDropTarget = file.type === 'folder' && dropTargetFolder === folderPath;

          return (
            <div
              key={file.id}
              onDragOver={(e) => file.type === 'folder' && handleFolderDragOver(e, folderPath)}
              onDragLeave={handleFolderDragLeave}
              onDrop={(e) => file.type === 'folder' && handleFolderDrop(e, file)}
              className={cn(
                "rounded-lg transition-all",
                isDropTarget && "ring-2 ring-primary bg-primary/10"
              )}
            >
              <DraggableFileCard
                file={file}
                isSelected={selectedFiles.has(file.id)}
                viewMode="grid"
                onToggleSelection={() => onToggleSelection(file.id)}
                onFileClick={() => onFileClick(file)}
                onFolderClick={() => onFolderClick(folderPath)}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
