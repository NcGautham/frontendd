import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import type { FolderTreeNode, FileItem } from '@/lib/types';
import { Folder, FolderOpen, ChevronRight, Plus } from 'lucide-react';

interface DroppableFolderItemProps {
  node: FolderTreeNode;
  currentPath: string;
  onSelectFolder: (path: string) => void;
  onCreateFolder: (parentPath: string) => void;
  onDropFile: (file: FileItem, destinationPath: string) => void;
  level: number;
  isRoot?: boolean;
}

export const DroppableFolderItem: React.FC<DroppableFolderItemProps> = ({
  node,
  currentPath,
  onSelectFolder,
  onCreateFolder,
  onDropFile,
  level,
  isRoot = false,
}) => {
  const [isOpen, setIsOpen] = useState(level < 2);
  const [isDragOver, setIsDragOver] = useState(false);
  
  const hasChildren = node.children && node.children.length > 0;
  const isSelected = currentPath === node.path;
  const isActive = currentPath.startsWith(node.path) && node.path !== '/';

  const handleSelect = () => {
    onSelectFolder(node.path);
  };

  const handleCreateSubfolder = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCreateFolder(node.path);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    try {
      const fileData = e.dataTransfer.getData('application/json');
      if (fileData) {
        const file: FileItem = JSON.parse(fileData);
        onDropFile(file, node.path);
      }
    } catch (error) {
      console.error('Failed to parse dropped file data:', error);
    }
  };

  if (isRoot) {
    return (
      <div>
        <button
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleSelect}
          className={cn(
            'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent',
            isSelected && 'bg-accent font-medium',
            isDragOver && 'bg-primary/20 ring-2 ring-primary'
          )}
        >
          <FolderOpen className="h-4 w-4 text-primary" />
          <span>All Files</span>
        </button>
        {node.children.map((child) => (
          <DroppableFolderItem
            key={child.path}
            node={child}
            currentPath={currentPath}
            onSelectFolder={onSelectFolder}
            onCreateFolder={onCreateFolder}
            onDropFile={onDropFile}
            level={level + 1}
          />
        ))}
      </div>
    );
  }

  return (
    <div style={{ marginLeft: level * 8 }}>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            'group flex items-center gap-1 rounded-md transition-all',
            (isSelected || isActive) && 'bg-accent/50',
            isDragOver && 'bg-primary/20 ring-2 ring-primary'
          )}
        >
          <CollapsibleTrigger asChild>
            <button
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded transition-colors hover:bg-accent',
                !hasChildren && 'invisible'
              )}
              onClick={(e) => e.stopPropagation()}
            >
              <ChevronRight
                className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-90')}
              />
            </button>
          </CollapsibleTrigger>

          <button
            onClick={handleSelect}
            className={cn(
              'flex flex-1 items-center gap-2 py-1.5 pr-2 text-left text-sm',
              isSelected && 'font-medium'
            )}
          >
            {isOpen || isDragOver ? (
              <FolderOpen className={cn("h-4 w-4", isDragOver ? "text-primary" : "text-primary")} />
            ) : (
              <Folder className="h-4 w-4 text-muted-foreground" />
            )}
            <span className="truncate">{node.name}</span>
          </button>

          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
            onClick={handleCreateSubfolder}
            title="Create subfolder"
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>

        {hasChildren && (
          <CollapsibleContent>
            {node.children.map((child) => (
              <DroppableFolderItem
                key={child.path}
                node={child}
                currentPath={currentPath}
                onSelectFolder={onSelectFolder}
                onCreateFolder={onCreateFolder}
                onDropFile={onDropFile}
                level={level + 1}
              />
            ))}
          </CollapsibleContent>
        )}
      </Collapsible>
    </div>
  );
};
