import { useState, useCallback } from 'react';
import type { FileItem, FolderTreeNode } from '@/lib/types';

interface VaultState {
  currentPath: string;
  selectedFiles: Set<string>;
  viewMode: 'grid' | 'list';
  folderTree: FolderTreeNode[];
  files: FileItem[];
  loading: boolean;
  searchQuery: string;
  dateFilter: { start?: Date; end?: Date };
  uploaderFilter: string | null;
}

export const useVaultState = () => {
  const [state, setState] = useState<VaultState>({
    currentPath: '/',
    selectedFiles: new Set(),
    viewMode: 'grid',
    folderTree: [],
    files: [],
    loading: false,
    searchQuery: '',
    dateFilter: {},
    uploaderFilter: null,
  });

  const setCurrentPath = useCallback((path: string) => {
    setState(prev => ({ ...prev, currentPath: path, selectedFiles: new Set() }));
  }, []);

  const toggleFileSelection = useCallback((fileId: string) => {
    setState(prev => {
      const newSelected = new Set(prev.selectedFiles);
      if (newSelected.has(fileId)) {
        newSelected.delete(fileId);
      } else {
        newSelected.add(fileId);
      }
      return { ...prev, selectedFiles: newSelected };
    });
  }, []);

  const selectAllFiles = useCallback(() => {
    setState(prev => {
      const fileIds = prev.files.filter(f => f.type === 'file').map(f => f.id);
      return { ...prev, selectedFiles: new Set(fileIds) };
    });
  }, []);

  const clearSelection = useCallback(() => {
    setState(prev => ({ ...prev, selectedFiles: new Set() }));
  }, []);

  const setViewMode = useCallback((mode: 'grid' | 'list') => {
    setState(prev => ({ ...prev, viewMode: mode }));
  }, []);

  const setFiles = useCallback((files: FileItem[]) => {
    setState(prev => ({ ...prev, files }));
  }, []);

  const setFolderTree = useCallback((folderTree: FolderTreeNode[]) => {
    setState(prev => ({ ...prev, folderTree }));
  }, []);

  const setLoading = useCallback((loading: boolean) => {
    setState(prev => ({ ...prev, loading }));
  }, []);

  const setSearchQuery = useCallback((searchQuery: string) => {
    setState(prev => ({ ...prev, searchQuery }));
  }, []);

  const setDateFilter = useCallback((dateFilter: { start?: Date; end?: Date }) => {
    setState(prev => ({ ...prev, dateFilter }));
  }, []);

  const setUploaderFilter = useCallback((uploaderFilter: string | null) => {
    setState(prev => ({ ...prev, uploaderFilter }));
  }, []);

  return {
    ...state,
    setCurrentPath,
    toggleFileSelection,
    selectAllFiles,
    clearSelection,
    setViewMode,
    setFiles,
    setFolderTree,
    setLoading,
    setSearchQuery,
    setDateFilter,
    setUploaderFilter,
  };
};
