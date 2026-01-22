import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FolderInput, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FolderTreeNode } from '@/lib/types';
import { DroppableFolderItem } from './DroppableFolderItem';

interface BulkMoveModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedCount: number;
  folders: FolderTreeNode[];
  currentPath: string;
  onConfirm: (destinationPath: string) => Promise<void>;
}

export const BulkMoveModal: React.FC<BulkMoveModalProps> = ({
  open,
  onOpenChange,
  selectedCount,
  folders,
  currentPath,
  onConfirm,
}) => {
  const [selectedPath, setSelectedPath] = useState('/');
  const [isMoving, setIsMoving] = useState(false);

  const handleConfirm = async () => {
    if (selectedPath === currentPath) return;
    
    setIsMoving(true);
    try {
      await onConfirm(selectedPath);
      onOpenChange(false);
    } finally {
      setIsMoving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FolderInput className="h-5 w-5 text-primary" />
            Move {selectedCount} file{selectedCount > 1 ? 's' : ''}
          </DialogTitle>
          <DialogDescription>
            Select the destination folder for the selected files.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-64 rounded-md border p-2">
          <DroppableFolderItem
            node={{ name: 'Root', path: '/', children: folders }}
            currentPath={selectedPath}
            onSelectFolder={setSelectedPath}
            onCreateFolder={() => {}}
            onDropFile={() => {}}
            level={0}
            isRoot
          />
        </ScrollArea>

        <div className="rounded-md bg-muted p-2 text-sm">
          <span className="text-muted-foreground">Moving to: </span>
          <span className="font-medium">{selectedPath === '/' ? 'Root' : selectedPath}</span>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isMoving}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isMoving || selectedPath === currentPath}
          >
            {isMoving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Move Files
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
