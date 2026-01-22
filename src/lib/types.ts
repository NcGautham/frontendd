// API Types for Campus Media Vault + Document Vault

// File and Folder types
export interface FileItem {
  id: string;
  filename: string;
  type: 'file' | 'folder';
  uploader_id: string;
  uploader_name?: string;
  size_bytes: number;
  created_at: string;
  path: string;
  thumbnail_url?: string;
}

export interface FolderInfo {
  path: string;
  description: string;
  items: FileItem[];
}

export interface UploadedFile {
  file_id: string;
  filename: string;
  folder_path: string;
  size_bytes: number;
  created_at: string;
  uploader_id: string;
}

export interface FolderCreateResponse {
  success: boolean;
  folder: {
    folder_path: string;
    description: string;
    created_at: string;
    created_by: string;
  };
}

// Face Search types
export interface FaceSearchResult {
  file_id: string;
  filename: string;
  folder_path: string;
  uploader_id: string;
  created_at: string;
  size_bytes: number;
  distance_score: number;
}

// Search types
export interface SearchResult {
  id: string;
  filename: string;
  folder_path: string;
  snippet: string;
  uploader_id: string;
  created_at: string;
  size_bytes: number;
}

// Report types
export interface CanvasPayload {
  version: string;
  pages: CanvasPage[];
}

export interface CanvasPage {
  width: number;
  height: number;
  elements: CanvasElement[];
}

export interface CanvasElement {
  id: string;
  type: 'text' | 'image' | 'rect' | 'line';
  x: number;
  y: number;
  width?: number;
  height?: number;
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  fill?: string;
  src?: string;
  stroke?: string;
  strokeWidth?: number;
}

export interface GenerateReportResponse {
  report_id: string;
  download_url: string;
  document_path: string;
  canvas_payload: CanvasPayload;
}

// Document types
export interface Document {
  document_id: string;
  filename: string;
  path: string;
  created_by: string;
  created_at: string;
  size_bytes: number;
}

export interface DocumentQuerySource {
  document_id: string;
  chunk_id: string;
  score: number;
  text_snippet: string;
}

export interface DocumentQueryResponse {
  answer: string;
  sources: DocumentQuerySource[];
}

// API Request types
export interface UploadRequest {
  files: File[];
  folder_path: string;
  uploader_id: string;
}

export interface CreateFolderRequest {
  folder_path: string;
  description: string;
  creator_id: string;
}

export interface GenerateReportRequest {
  selected_file_ids: string[];
  prompt: string;
  page_count: 1 | 2;
  author_id: string;
  save_to_documents: boolean;
}

export interface SaveDocumentRequest {
  report_id: string;
  destination_folder_path?: string;
}

export interface DocumentQueryRequest {
  document_ids: string[];
  question: string;
  user_id: string;
}

// Health check
export interface HealthResponse {
  status: 'ok' | 'error';
}

// Folder tree structure for UI
export interface FolderTreeNode {
  name: string;
  path: string;
  description?: string;
  children: FolderTreeNode[];
  isExpanded?: boolean;
}
