import React, { useState, useMemo, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { AppHeader } from '@/components/layout/AppHeader';
import { FolderTree } from '@/components/vault/FolderTree';
import { VaultToolbar } from '@/components/vault/VaultToolbar';
import { CanvasEditor } from '@/components/vault/CanvasEditor';
import { FaceSearchModal } from '@/components/vault/FaceSearchModal';
import { FilePreviewModal } from '@/components/vault/FilePreviewModal';
import { MoveFileModal } from '@/components/vault/MoveFileModal';
import { DeleteConfirmModal } from '@/components/vault/DeleteConfirmModal';
import { FileGrid } from '@/components/vault/FileGrid';
import { UploadProgressPanel } from '@/components/vault/UploadProgressPanel';
import { BulkActionsBar } from '@/components/vault/BulkActionsBar';
import { BulkDeleteModal } from '@/components/vault/BulkDeleteModal';
import { BulkMoveModal } from '@/components/vault/BulkMoveModal';
import { DropZoneOverlay } from '@/components/vault/DropZoneOverlay';
import { useVaultState } from '@/hooks/useVaultState';
import { useVaultData } from '@/hooks/useVaultData';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useAuth } from '@/contexts/AuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { generateReport, downloadFile } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { FileItem, CanvasPayload, FaceSearchResult } from '@/lib/types';

const VaultPage: React.FC = () => {
  const { user } = useAuth();
  const vaultState = useVaultState();
  const { 
    files: apiFiles, 
    folderTree: apiFolderTree, 
    loading, 
    uploaders,
    handleCreateFolder,
    handleSearch,
    handleDeleteFile,
    handleMoveFile,
    handleSaveToDocuments,
    fetchFolder,
  } = useVaultData(vaultState.currentPath);

  // File upload with progress
  const { 
    uploadingFiles, 
    isUploading, 
    uploadFiles: uploadWithProgress,
    clearAll: clearUploadProgress,
  } = useFileUpload({
    onComplete: () => {
      fetchFolder(vaultState.currentPath);
      toast({ title: 'Upload complete', description: 'All files uploaded successfully.' });
    },
    onError: (error) => {
      toast({ title: 'Upload error', description: error, variant: 'destructive' });
    },
  });

  // Modal states
  const [createFolderOpen, setCreateFolderOpen] = useState(false);
  const [createFolderParent, setCreateFolderParent] = useState('/');
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderDesc, setNewFolderDesc] = useState('');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportPrompt, setReportPrompt] = useState('');
  const [reportPages, setReportPages] = useState<1 | 2>(1);
  const [isGenerating, setIsGenerating] = useState(false);

  // File action modal states
  const [faceSearchOpen, setFaceSearchOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [moveFile, setMoveFile] = useState<FileItem | null>(null);
  const [deleteFile, setDeleteFileState] = useState<FileItem | null>(null);

  // Bulk action modals
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [bulkMoveOpen, setBulkMoveOpen] = useState(false);

  // Canvas state
  const [canvasPayload, setCanvasPayload] = useState<CanvasPayload | null>(null);

  // Dropzone for main content area
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (user) {
      uploadWithProgress(acceptedFiles, vaultState.currentPath, user.id);
    }
  }, [user, vaultState.currentPath, uploadWithProgress]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    noClick: true,
    noKeyboard: true,
  });

  // Apply filters to files
  const filteredFiles = useMemo(() => {
    let result = apiFiles;

    if (vaultState.searchQuery) {
      const query = vaultState.searchQuery.toLowerCase();
      result = result.filter(f => 
        f.filename.toLowerCase().includes(query)
      );
    }

    if (vaultState.dateFilter.start) {
      const startDate = vaultState.dateFilter.start;
      result = result.filter(f => new Date(f.created_at) >= startDate);
    }
    if (vaultState.dateFilter.end) {
      const endDate = vaultState.dateFilter.end;
      result = result.filter(f => new Date(f.created_at) <= endDate);
    }

    if (vaultState.uploaderFilter) {
      result = result.filter(f => f.uploader_name === vaultState.uploaderFilter);
    }

    return result;
  }, [apiFiles, vaultState.searchQuery, vaultState.dateFilter, vaultState.uploaderFilter]);

  const openCreateFolderModal = (parentPath: string) => {
    setCreateFolderParent(parentPath);
    setCreateFolderOpen(true);
  };

  const handleSubmitFolder = async () => {
    if (!newFolderName.trim()) return;
    
    const folderPath = createFolderParent === '/' 
      ? `/${newFolderName}` 
      : `${createFolderParent}/${newFolderName}`;
    
    const success = await handleCreateFolder(folderPath, newFolderDesc);
    if (success) {
      setCreateFolderOpen(false);
      setNewFolderName('');
      setNewFolderDesc('');
    }
  };

  const handleGenerateReport = () => setReportModalOpen(true);

  const handleSubmitReport = async () => {
    if (!user) return;

    setIsGenerating(true);
    try {
      const response = await generateReport({
        selected_file_ids: Array.from(vaultState.selectedFiles),
        prompt: reportPrompt,
        page_count: reportPages,
        author_id: user.id,
        save_to_documents: false,
      });

      if (response.canvas_payload) {
        setCanvasPayload(response.canvas_payload);
      }

      setReportModalOpen(false);
      setReportPrompt('');
      toast({ title: 'Report generated', description: 'Your report is ready in the canvas editor.' });
    } catch (error) {
      toast({ title: 'Generation failed', description: 'Failed to generate report.', variant: 'destructive' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFaceSearchResult = (result: FaceSearchResult) => {
    vaultState.setCurrentPath(result.folder_path);
    setFaceSearchOpen(false);
    toast({ title: 'Navigated to file', description: `Showing folder: ${result.folder_path}` });
  };

  const handleFileClick = (file: FileItem) => {
    setPreviewFile(file);
  };

  const handleFolderClick = (path: string) => {
    vaultState.setCurrentPath(path);
  };

  const handleMoveFileAction = async (file: FileItem, destinationPath: string) => {
    await handleMoveFile(file.id, destinationPath);
    setMoveFile(null);
  };

  const handleDeleteFileAction = async (file: FileItem) => {
    await handleDeleteFile(file.id);
    setDeleteFileState(null);
    setPreviewFile(null);
  };

  const handleSaveToDocumentsAction = async (file: FileItem) => {
    await handleSaveToDocuments(file.id);
    setPreviewFile(null);
  };

  const handleSearchWithDebounce = (query: string) => {
    vaultState.setSearchQuery(query);
    if (query.length >= 3) {
      handleSearch(query);
    }
  };

  // Drag and drop file to folder
  const handleDropFileToFolder = async (file: FileItem, destinationPath: string) => {
    const success = await handleMoveFile(file.id, destinationPath);
    if (success) {
      toast({ title: 'File moved', description: `${file.filename} moved to ${destinationPath}` });
    }
  };

  // Bulk actions
  const handleBulkDelete = async () => {
    const selectedIds = Array.from(vaultState.selectedFiles);
    let successCount = 0;
    
    for (const fileId of selectedIds) {
      const success = await handleDeleteFile(fileId);
      if (success) successCount++;
    }
    
    vaultState.clearSelection();
    toast({ 
      title: 'Files deleted', 
      description: `Deleted ${successCount} of ${selectedIds.length} files.` 
    });
  };

  const handleBulkMove = async (destinationPath: string) => {
    const selectedIds = Array.from(vaultState.selectedFiles);
    let successCount = 0;
    
    for (const fileId of selectedIds) {
      const success = await handleMoveFile(fileId, destinationPath);
      if (success) successCount++;
    }
    
    vaultState.clearSelection();
    toast({ 
      title: 'Files moved', 
      description: `Moved ${successCount} of ${selectedIds.length} files to ${destinationPath}.` 
    });
  };

  const handleBulkDownload = async () => {
    const selectedIds = Array.from(vaultState.selectedFiles);
    const selectedFileItems = apiFiles.filter(f => selectedIds.includes(f.id));
    
    toast({ title: 'Downloading...', description: `Starting download of ${selectedFileItems.length} files.` });
    
    for (const file of selectedFileItems) {
      try {
        const blob = await downloadFile(file.id);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error(`Failed to download ${file.filename}:`, error);
      }
    }
  };

  const handleUpload = (files: File[]) => {
    if (user) {
      uploadWithProgress(files, vaultState.currentPath, user.id);
    }
  };

  return (
    <div className="flex flex-col h-screen animate-fade-in overflow-hidden">
      <AppHeader title="Data Vault" />

      <div className="flex flex-1 overflow-hidden relative min-h-0" {...getRootProps()}>
        <input {...getInputProps()} />
        
        {/* Drop zone overlay */}
        <DropZoneOverlay isActive={isDragActive} />

        {/* Folder Tree */}
        <div className="w-64 flex-shrink-0 border-r h-full flex flex-col overflow-hidden"
          style={{
            borderColor: 'rgba(255, 255, 255, 0.1)',
          }}
        >
          <FolderTree
            folders={apiFolderTree}
            currentPath={vaultState.currentPath}
            onSelectFolder={vaultState.setCurrentPath}
            onCreateFolder={openCreateFolderModal}
            onDropFile={handleDropFileToFolder}
          />
        </div>

        {/* Main Content */}
        <div className="flex flex-1 flex-col overflow-hidden min-w-0">
          <VaultToolbar
            onUpload={handleUpload}
            onCreateFolder={() => openCreateFolderModal(vaultState.currentPath)}
            onSearch={handleSearchWithDebounce}
            onFaceSearch={() => setFaceSearchOpen(true)}
            searchQuery={vaultState.searchQuery}
            viewMode={vaultState.viewMode}
            onViewModeChange={vaultState.setViewMode}
            dateFilter={vaultState.dateFilter}
            onDateFilterChange={vaultState.setDateFilter}
            uploaderFilter={vaultState.uploaderFilter}
            onUploaderFilterChange={vaultState.setUploaderFilter}
            uploaders={uploaders}
            selectedCount={vaultState.selectedFiles.size}
            onGenerateReport={handleGenerateReport}
            isUploading={isUploading}
          />

          {/* Bulk Actions Bar */}
          <BulkActionsBar
            selectedCount={vaultState.selectedFiles.size}
            onSelectAll={vaultState.selectAllFiles}
            onClearSelection={vaultState.clearSelection}
            onBulkDelete={() => setBulkDeleteOpen(true)}
            onBulkMove={() => setBulkMoveOpen(true)}
            onBulkDownload={handleBulkDownload}
          />

          {/* File Grid/List */}
          <FileGrid
            files={filteredFiles}
            viewMode={vaultState.viewMode}
            selectedFiles={vaultState.selectedFiles}
            onToggleSelection={vaultState.toggleFileSelection}
            onFileClick={handleFileClick}
            onFolderClick={handleFolderClick}
            onDropToFolder={handleDropFileToFolder}
            loading={loading}
          />
        </div>

        {/* Canvas Editor Panel */}
        <div className="w-80 flex-shrink-0 border-l h-full flex flex-col overflow-hidden"
          style={{
            borderColor: 'rgba(255, 255, 255, 0.1)',
          }}
        >
          <div className="p-4 h-full overflow-auto">
            <CanvasEditor canvasPayload={canvasPayload} />
          </div>
        </div>
      </div>

      {/* Upload Progress Panel */}
      <UploadProgressPanel
        files={uploadingFiles}
        isVisible={uploadingFiles.length > 0}
        onClear={() => {}}
        onClearAll={clearUploadProgress}
      />

      {/* Create Folder Dialog */}
      <Dialog open={createFolderOpen} onOpenChange={setCreateFolderOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-heading font-medium">Create New Folder</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Parent</Label>
              <Input value={createFolderParent} disabled />
            </div>
            <div>
              <Label>Name</Label>
              <Input
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Folder name"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={newFolderDesc}
                onChange={(e) => setNewFolderDesc(e.target.value)}
                placeholder="Optional description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSubmitFolder}>Create Folder</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Report Modal */}
      <Dialog open={reportModalOpen} onOpenChange={setReportModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-heading font-medium">Generate Report</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {vaultState.selectedFiles.size} files selected
            </p>
            <div>
              <Label>Prompt</Label>
              <Textarea
                value={reportPrompt}
                onChange={(e) => setReportPrompt(e.target.value)}
                placeholder="Describe the report you want..."
              />
            </div>
            <div>
              <Label>Pages</Label>
              <div className="flex gap-2">
                <Button
                  variant={reportPages === 1 ? 'default' : 'outline'}
                  onClick={() => setReportPages(1)}
                >
                  1 Page
                </Button>
                <Button
                  variant={reportPages === 2 ? 'default' : 'outline'}
                  onClick={() => setReportPages(2)}
                >
                  2 Pages
                </Button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSubmitReport} disabled={isGenerating}>
              {isGenerating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Generate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Face Search Modal */}
      <FaceSearchModal
        open={faceSearchOpen}
        onOpenChange={setFaceSearchOpen}
        onResultClick={handleFaceSearchResult}
      />

      {/* File Preview Modal */}
      <FilePreviewModal
        file={previewFile}
        open={!!previewFile}
        onOpenChange={(open) => !open && setPreviewFile(null)}
        onDelete={(file) => setDeleteFileState(file)}
        onMove={(file) => {
          setPreviewFile(null);
          setMoveFile(file);
        }}
        onSaveToDocuments={handleSaveToDocumentsAction}
      />

      {/* Move File Modal */}
      <MoveFileModal
        file={moveFile}
        open={!!moveFile}
        onOpenChange={(open) => !open && setMoveFile(null)}
        folders={apiFolderTree}
        onMove={handleMoveFileAction}
      />

      {/* Delete Confirm Modal */}
      <DeleteConfirmModal
        file={deleteFile}
        open={!!deleteFile}
        onOpenChange={(open) => !open && setDeleteFileState(null)}
        onConfirm={handleDeleteFileAction}
      />

      {/* Bulk Delete Modal */}
      <BulkDeleteModal
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        selectedCount={vaultState.selectedFiles.size}
        onConfirm={handleBulkDelete}
      />

      {/* Bulk Move Modal */}
      <BulkMoveModal
        open={bulkMoveOpen}
        onOpenChange={setBulkMoveOpen}
        selectedCount={vaultState.selectedFiles.size}
        folders={apiFolderTree}
        currentPath={vaultState.currentPath}
        onConfirm={handleBulkMove}
      />
    </div>
  );
};

export default VaultPage;
