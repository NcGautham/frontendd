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
import ShinyText from '@/components/ShinyText';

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
    <div className="min-h-screen animate-fade-in">
      <AppHeader title="Document Vault" />
      
      <main className="container mx-auto px-4 py-8 animate-fade-in">
        <div className="max-w-6xl mx-auto">
        <div className="mb-6 flex items-center gap-4 animate-slide-up">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors" />
            <Input
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 transition-all focus:ring-2 focus:ring-primary/50"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                borderColor: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(10px)',
              }}
            />
          </div>
        </div>

        <Card className="border-border/50 transition-all hover:shadow-lg animate-scale-in">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading font-medium">
              <FileText 
                className="h-5 w-5"
                style={{
                  background: 'linear-gradient(135deg, #5227FF 0%, #FF9FFC 50%, #B19EEF 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              />
              <ShinyText
                text="Documents"
                speed={3}
                delay={0}
                color="rgba(255, 255, 255, 0.9)"
                shineColor="#ffffff"
                spread={120}
                direction="left"
                yoyo={false}
                pauseOnHover={false}
              />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-border/50">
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
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading documents...
                      </div>
                    </TableCell>
                  </TableRow>
                )}
                {filteredDocs.map((doc, index) => (
                  <TableRow 
                    key={doc.document_id}
                    className="border-border/50 transition-all hover:bg-accent/50 animate-slide-up"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <TableCell className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
                      {doc.filename}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{doc.path}</TableCell>
                    <TableCell>{doc.created_by}</TableCell>
                    <TableCell>{formatDate(doc.created_at)}</TableCell>
                    <TableCell>{formatFileSize(doc.size_bytes)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleDownload(doc)}
                          className="transition-all hover:scale-110 hover:bg-accent"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleAskQuestion(doc)}
                          className="transition-all hover:scale-110 hover:bg-accent"
                        >
                          <MessageSquare className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {!documentsLoading && filteredDocs.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-8">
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
          <DialogContent className="max-w-lg animate-scale-in">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 font-heading font-medium">
                <MessageSquare 
                  className="h-5 w-5"
                  style={{
                    background: 'linear-gradient(135deg, #5227FF 0%, #FF9FFC 50%, #B19EEF 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                />
                Ask about: {selectedDoc?.filename}
              </DialogTitle>
            </DialogHeader>
            <ScrollArea className="h-64 rounded p-3"
              style={{
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              {chatMessages.map((msg, i) => (
                <div key={i} className={`mb-3 animate-fade-in ${msg.role === 'user' ? 'text-right' : ''}`}>
                  <div 
                    className={`inline-block rounded-lg px-3 py-2 text-sm transition-all ${
                      msg.role === 'user' 
                        ? 'shadow-lg' 
                        : ''
                    }`}
                    style={msg.role === 'user' ? {
                      background: 'rgba(255, 255, 255, 0.1)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      backdropFilter: 'blur(10px)',
                    } : {
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                    }}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex items-center gap-2 text-muted-foreground animate-pulse-slow">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Thinking...
                </div>
              )}
            </ScrollArea>
            <div className="flex gap-2">
              <Input 
                value={chatInput} 
                onChange={(e) => setChatInput(e.target.value)} 
                placeholder="Ask a question..." 
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                className="transition-all focus:ring-2 focus:ring-primary/50"
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderColor: 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(10px)',
                }}
              />
              <Button 
                onClick={handleSendMessage} 
                disabled={isLoading}
                className="transition-all hover:scale-105 hover:shadow-lg hover:shadow-primary/20"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
};

export default DocumentsPage;
