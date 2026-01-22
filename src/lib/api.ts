/**
 * API Client for Campus Media Vault + Document Vault
 * 
 * All API calls are centralized here. The client uses VITE_API_URL as the base URL
 * and attaches the Supabase access token for authentication.
 * 
 * See INTEGRATION.md for the complete API contract.
 */

import { supabase } from '@/integrations/supabase/client';
import type {
  FolderInfo,
  UploadedFile,
  FolderCreateResponse,
  FaceSearchResult,
  SearchResult,
  GenerateReportResponse,
  Document,
  DocumentQueryResponse,
  HealthResponse,
  CreateFolderRequest,
  GenerateReportRequest,
  SaveDocumentRequest,
  DocumentQueryRequest,
} from './types';

// Get API URL from environment or localStorage override
const getApiUrl = (): string => {
  const override = localStorage.getItem('api_url_override');
  if (override) return override;
  return import.meta.env.VITE_API_URL || 'http://localhost:8000';
};

// Get current access token from Supabase session
const getAccessToken = async (): Promise<string | null> => {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token || null;
};

// Create headers with authorization
const createHeaders = async (includeContentType = true): Promise<HeadersInit> => {
  const token = await getAccessToken();
  const headers: HeadersInit = {};
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  if (includeContentType) {
    headers['Content-Type'] = 'application/json';
  }
  
  return headers;
};

// Generic fetch wrapper with error handling
const apiFetch = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const url = `${getApiUrl()}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: options.headers,
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`API Error (${response.status}): ${error}`);
  }
  
  return response.json();
};

// ============================================
// API ENDPOINTS
// ============================================

/**
 * 1) POST /api/upload
 * Upload files to a folder
 */
export const uploadFiles = async (
  files: File[],
  folderPath: string,
  uploaderId: string
): Promise<{ uploaded: UploadedFile[] }> => {
  const formData = new FormData();
  
  files.forEach((file) => {
    formData.append('files[]', file);
  });
  formData.append('folder_path', folderPath);
  formData.append('uploader_id', uploaderId);
  
  const token = await getAccessToken();
  const headers: HeadersInit = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return apiFetch('/api/upload', {
    method: 'POST',
    headers,
    body: formData,
  });
};

/**
 * 2) GET /api/folder?path=<path>
 * Get folder contents
 */
export const getFolder = async (path: string): Promise<FolderInfo> => {
  const headers = await createHeaders();
  return apiFetch(`/api/folder?path=${encodeURIComponent(path)}`, {
    method: 'GET',
    headers,
  });
};

/**
 * 3) POST /api/create-folder
 * Create a new folder
 */
export const createFolder = async (
  request: CreateFolderRequest
): Promise<FolderCreateResponse> => {
  const headers = await createHeaders();
  return apiFetch('/api/create-folder', {
    method: 'POST',
    headers,
    body: JSON.stringify(request),
  });
};

/**
 * 4) POST /api/face-search
 * Search for faces in uploaded images
 */
export const faceSearch = async (
  image: File
): Promise<{ results: FaceSearchResult[] }> => {
  const formData = new FormData();
  formData.append('image', image);
  
  const token = await getAccessToken();
  const headers: HeadersInit = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return apiFetch('/api/face-search', {
    method: 'POST',
    headers,
    body: formData,
  });
};

/**
 * 5) GET /api/search?query=&folder=
 * Search files by query
 */
export const searchFiles = async (
  query: string,
  folder?: string
): Promise<{ results: SearchResult[] }> => {
  const headers = await createHeaders();
  const params = new URLSearchParams({ query });
  if (folder) params.append('folder', folder);
  
  return apiFetch(`/api/search?${params.toString()}`, {
    method: 'GET',
    headers,
  });
};

/**
 * 6) POST /api/generate-report
 * Generate a report from selected files
 */
export const generateReport = async (
  request: GenerateReportRequest
): Promise<GenerateReportResponse> => {
  const headers = await createHeaders();
  return apiFetch('/api/generate-report', {
    method: 'POST',
    headers,
    body: JSON.stringify(request),
  });
};

/**
 * 7) POST /api/save-document
 * Save a generated report to the document vault
 */
export const saveDocument = async (
  request: SaveDocumentRequest
): Promise<{ document_id: string; path: string; created_at: string }> => {
  const headers = await createHeaders();
  return apiFetch('/api/save-document', {
    method: 'POST',
    headers,
    body: JSON.stringify(request),
  });
};

/**
 * 8) GET /api/documents
 * List all documents in the document vault
 */
export const getDocuments = async (): Promise<Document[]> => {
  const headers = await createHeaders();
  return apiFetch('/api/documents', {
    method: 'GET',
    headers,
  });
};

/**
 * 9) POST /api/documents/query
 * Query documents with a question (RAG)
 */
export const queryDocuments = async (
  request: DocumentQueryRequest
): Promise<DocumentQueryResponse> => {
  const headers = await createHeaders();
  return apiFetch('/api/documents/query', {
    method: 'POST',
    headers,
    body: JSON.stringify(request),
  });
};

/**
 * 10) GET /api/file/:id/download
 * Download a file
 */
export const downloadFile = async (fileId: string): Promise<Blob> => {
  const token = await getAccessToken();
  const headers: HeadersInit = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const url = `${getApiUrl()}/api/file/${fileId}/download`;
  const response = await fetch(url, { headers });
  
  if (!response.ok) {
    throw new Error(`Download failed: ${response.status}`);
  }
  
  return response.blob();
};

/**
 * 11) GET /api/health
 * Health check endpoint
 */
export const healthCheck = async (): Promise<HealthResponse> => {
  return apiFetch('/api/health', {
    method: 'GET',
  });
};

/**
 * 12) DELETE /api/file/:id
 * Delete a file
 */
export const deleteFile = async (fileId: string): Promise<{ success: boolean }> => {
  const headers = await createHeaders();
  return apiFetch(`/api/file/${fileId}`, {
    method: 'DELETE',
    headers,
  });
};

/**
 * 13) POST /api/file/:id/move
 * Move a file to a different folder
 */
export const moveFile = async (
  fileId: string,
  destinationPath: string
): Promise<{ success: boolean; new_path: string }> => {
  const headers = await createHeaders();
  return apiFetch(`/api/file/${fileId}/move`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ destination_path: destinationPath }),
  });
};

// Utility: Set API URL override (for Settings page)
export const setApiUrlOverride = (url: string | null): void => {
  if (url) {
    localStorage.setItem('api_url_override', url);
  } else {
    localStorage.removeItem('api_url_override');
  }
};

// Utility: Get current API URL
export const getCurrentApiUrl = (): string => getApiUrl();
