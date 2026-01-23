import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import type { FolderTreeNode, FileItem } from '@/lib/types';
import { DroppableFolderItem } from './DroppableFolderItem';
import { Plus } from 'lucide-react';

interface FolderTreeProps {
  folders: FolderTreeNode[];
  currentPath: string;
  onSelectFolder: (path: string) => void;
  onCreateFolder: (parentPath: string) => void;
  onDropFile?: (file: FileItem, destinationPath: string) => void;
}

export const FolderTree: React.FC<FolderTreeProps> = ({
  folders,
  currentPath,
  onSelectFolder,
  onCreateFolder,
  onDropFile,
}) => {
  const handleDropFile = useCallback((file: FileItem, destinationPath: string) => {
    onDropFile?.(file, destinationPath);
  }, [onDropFile]);

  return (
    <div className="flex h-full flex-col border-r"
      style={{
        borderColor: 'rgba(255, 255, 255, 0.1)',
      }}
    >
      <div 
        className="flex items-center justify-between border-b p-3"
        style={{
          background: 'rgba(255, 255, 255, 0.05)',
          borderColor: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <h3 className="font-semibold" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Folders</h3>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 transition-all hover:scale-110"
          onClick={() => onCreateFolder('/')}
          title="Create folder at root"
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: 'rgba(255, 255, 255, 0.9)',
          }}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2">
          <DroppableFolderItem
            node={{ name: 'Root', path: '/', children: folders }}
            currentPath={currentPath}
            onSelectFolder={onSelectFolder}
            onCreateFolder={onCreateFolder}
            onDropFile={handleDropFile}
            level={0}
            isRoot
          />
        </div>
      </ScrollArea>
    </div>
  );
};
