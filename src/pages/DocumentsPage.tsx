import React, { useEffect, useMemo, useState } from 'react';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from '@/hooks/use-toast';
import { FileText, Download, MessageSquare, Search, Send, Loader2 } from 'lucide-react';
import type { Document } from '@/lib/types';
import { downloadFile, getDocuments, queryDocuments } from '@/lib/api';
import { saveAs } from 'file-saver';
import { useAuth } from '@/contexts/AuthContext';

const DocumentsPage: React.FC = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString();

  const handleAskQuestion = (doc: Document) => {
    setSelectedDoc(doc);
    setChatMessages([]);
    setChatOpen(true);
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    if (!selectedDoc) return;
    if (!user) {
      toast({ title: 'Not signed in', description: 'Please sign in to query documents.', variant: 'destructive' });
      return;
    }
    const userMessage = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await queryDocuments({
        document_ids: [selectedDoc.document_id],
        question: userMessage,
        user_id: user.id,
      });
      const sourcesText = response.sources
        .map((source) => `• ${source.text_snippet}`)
        .join('\n');
      const assistantMessage = sourcesText
        ? `${response.answer}\n\nSources:\n${sourcesText}`
        : response.answer;
      setChatMessages(prev => [...prev, { role: 'assistant', content: assistantMessage }]);
    } catch (error) {
      toast({ title: 'Query failed', description: 'Unable to query documents right now.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const filteredDocs = useMemo(() => {
    return documents.filter(d =>
      d.filename.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [documents, searchQuery]);

  const handleDownload = async (doc: Document) => {
    try {
      const blob = await downloadFile(doc.document_id);
      saveAs(blob, doc.filename);
      toast({ title: 'Download started', description: `Downloading ${doc.filename}` });
    } catch (error) {
      toast({ title: 'Download failed', description: 'Failed to download document.', variant: 'destructive' });
    }
  };

  useEffect(() => {
    const loadDocuments = async () => {
      setDocumentsLoading(true);
      try {
        const data = await getDocuments();
        setDocuments(data);
      } catch (error) {
        toast({ title: 'Failed to load documents', description: 'Unable to fetch documents.', variant: 'destructive' });
      } finally {
        setDocumentsLoading(false);
      }
    };
    loadDocuments();
  }, []);

  return (
    <div className="flex h-screen flex-col">
      <AppHeader title="Document Vault" />
      
      <div className="flex-1 overflow-auto p-6">
        <div className="mb-6 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <Card>
          <CardHeader><CardTitle>Documents</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Path</TableHead>
                  <TableHead>Created By</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documentsLoading && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-sm text-muted-foreground">
                      Loading documents...
                    </TableCell>
                  </TableRow>
                )}
                {filteredDocs.map((doc) => (
                  <TableRow key={doc.document_id}>
                    <TableCell className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      {doc.filename}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{doc.path}</TableCell>
                    <TableCell>{doc.created_by}</TableCell>
                    <TableCell>{formatDate(doc.created_at)}</TableCell>
                    <TableCell>{formatFileSize(doc.size_bytes)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => handleDownload(doc)}>
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleAskQuestion(doc)}>
                        <MessageSquare className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {!documentsLoading && filteredDocs.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-sm text-muted-foreground">
                      No documents found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Chat Dialog */}
      <Dialog open={chatOpen} onOpenChange={setChatOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Ask about: {selectedDoc?.filename}</DialogTitle></DialogHeader>
          <ScrollArea className="h-64 rounded border p-3">
            {chatMessages.map((msg, i) => (
              <div key={i} className={`mb-3 ${msg.role === 'user' ? 'text-right' : ''}`}>
                <div className={`inline-block rounded-lg px-3 py-2 text-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && <div className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Thinking...</div>}
          </ScrollArea>
          <div className="flex gap-2">
            <Input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Ask a question..." onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()} />
            <Button onClick={handleSendMessage} disabled={isLoading}><Send className="h-4 w-4" /></Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DocumentsPage;
