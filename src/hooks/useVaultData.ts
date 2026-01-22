import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  getFolder, 
  uploadFiles, 
  createFolder, 
  searchFiles, 
  deleteFile, 
  moveFile, 
  saveDocument 
} from '@/lib/api';
import { toast } from '@/hooks/use-toast';
import type { FileItem, FolderTreeNode, FolderInfo } from '@/lib/types';

export const useVaultData = (currentPath: string) => {
  const { user } = useAuth();
  const [files, setFiles] = useState<FileItem[]>([]);
  const [folderTree, setFolderTree] = useState<FolderTreeNode[]>([]);
  const [loading, setLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploaders, setUploaders] = useState<string[]>([]);

  const buildFolderTree = useCallback((items: FileItem[], existingTree: FolderTreeNode[]): FolderTreeNode[] => {
    const folders = items.filter(item => item.type === 'folder');
    const newNodes: FolderTreeNode[] = folders.map(folder => ({
      name: folder.filename,
      path: folder.path === '/' ? `/${folder.filename}` : `${folder.path}/${folder.filename}`,
      children: [],
    }));

    // Merge with existing tree
    const mergedTree = [...existingTree];
    newNodes.forEach(node => {
      const exists = mergedTree.some(existing => existing.path === node.path);
      if (!exists) {
        mergedTree.push(node);
      }
    });

    return mergedTree;
  }, []);

  const fetchFolder = useCallback(async (path: string) => {
    setLoading(true);
    try {
      const response: FolderInfo = await getFolder(path);
      setFiles(response.items);
      
      // Extract unique uploaders
      const uniqueUploaders = [...new Set(
        response.items
          .filter(item => item.uploader_name)
          .map(item => item.uploader_name as string)
      )];
      setUploaders(uniqueUploaders);

      // Update folder tree with any new folders
      setFolderTree(prev => buildFolderTree(response.items, prev));
    } catch (error) {
      console.error('Failed to fetch folder:', error);
      setFiles([]);
      setUploaders([]);
    } finally {
      setLoading(false);
    }
  }, [currentPath, buildFolderTree]);

  const handleUpload = useCallback(async (filesToUpload: File[]) => {
    if (!user) {
      toast({ title: 'Error', description: 'You must be logged in to upload files.', variant: 'destructive' });
      return;
    }

    setIsUploading(true);
    try {
      const response = await uploadFiles(filesToUpload, currentPath, user.id);
      toast({ 
        title: 'Upload complete', 
        description: `Successfully uploaded ${response.uploaded.length} files.` 
      });
      // Refresh folder contents
      await fetchFolder(currentPath);
    } catch (error) {
      console.error('Upload failed:', error);
      toast({ title: 'Upload failed', description: 'Failed to upload files. Please try again.', variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  }, [user, currentPath, fetchFolder]);

  const handleCreateFolder = useCallback(async (folderPath: string, description: string) => {
    if (!user) {
      toast({ title: 'Error', description: 'You must be logged in to create folders.', variant: 'destructive' });
      return false;
    }

    try {
      await createFolder({
        folder_path: folderPath,
        description,
        creator_id: user.id,
      });
      toast({ title: 'Folder created', description: `Created folder: ${folderPath}` });
      // Refresh folder contents
      await fetchFolder(currentPath);
      return true;
    } catch (error) {
      console.error('Failed to create folder:', error);
      toast({ title: 'Error', description: 'Failed to create folder.', variant: 'destructive' });
      return false;
    }
  }, [user, currentPath, fetchFolder]);

  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      fetchFolder(currentPath);
      return;
    }

    setLoading(true);
    try {
      const response = await searchFiles(query, currentPath);
      const searchResults: FileItem[] = response.results.map(result => ({
        id: result.id,
        filename: result.filename,
        type: 'file' as const,
        uploader_id: result.uploader_id,
        size_bytes: result.size_bytes,
        created_at: result.created_at,
        path: result.folder_path,
      }));
      setFiles(searchResults);
    } catch (error) {
      console.error('Search failed:', error);
      toast({ title: 'Search failed', description: 'Failed to search files.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [currentPath, fetchFolder]);

  const handleDeleteFile = useCallback(async (fileId: string): Promise<boolean> => {
    try {
      await deleteFile(fileId);
      toast({ title: 'File deleted', description: 'File has been deleted successfully.' });
      // Refresh folder contents
      await fetchFolder(currentPath);
      return true;
    } catch (error) {
      console.error('Delete failed:', error);
      toast({ title: 'Delete failed', description: 'Failed to delete file.', variant: 'destructive' });
      return false;
    }
  }, [currentPath, fetchFolder]);

  const handleMoveFile = useCallback(async (fileId: string, destinationPath: string): Promise<boolean> => {
    try {
      await moveFile(fileId, destinationPath);
      toast({ title: 'File moved', description: `File moved to ${destinationPath}` });
      // Refresh folder contents
      await fetchFolder(currentPath);
      return true;
    } catch (error) {
      console.error('Move failed:', error);
      toast({ title: 'Move failed', description: 'Failed to move file.', variant: 'destructive' });
      return false;
    }
  }, [currentPath, fetchFolder]);

  const handleSaveToDocuments = useCallback(async (fileId: string, destinationFolder?: string): Promise<boolean> => {
    try {
      await saveDocument({
        report_id: fileId,
        destination_folder_path: destinationFolder,
      });
      toast({ title: 'Saved to Documents', description: 'File saved to Document Vault.' });
      return true;
    } catch (error) {
      console.error('Save to documents failed:', error);
      toast({ title: 'Save failed', description: 'Failed to save to documents.', variant: 'destructive' });
      return false;
    }
  }, []);

  // Fetch initial folder on mount and path change
  useEffect(() => {
    fetchFolder(currentPath);
  }, [currentPath, fetchFolder]);

  return {
    files,
    folderTree,
    loading,
    isUploading,
    uploaders,
    setFolderTree,
    fetchFolder,
    handleUpload,
    handleCreateFolder,
    handleSearch,
    handleDeleteFile,
    handleMoveFile,
    handleSaveToDocuments,
  };
};
