import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Database, FileText, Shield, Zap } from 'lucide-react';

const Landing: React.FC = () => {
  const { signInWithGoogle, user, loading } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (user && !loading) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error('Failed to sign in:', error);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Database className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">Campus Media Vault</span>
          </div>
          <Button onClick={handleSignIn} disabled={loading}>
            {loading ? 'Loading...' : 'Sign in with Google'}
          </Button>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="container mx-auto px-4 py-24 text-center">
          <h1 className="mb-6 text-5xl font-bold tracking-tight">
            Your Campus Media & Documents,
            <br />
            <span className="text-primary">Organized & Searchable</span>
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-xl text-muted-foreground">
            Store, search, and generate reports from your campus media files. 
            Find faces instantly, query documents with AI, and create professional reports in seconds.
          </p>
          <Button size="lg" onClick={handleSignIn} disabled={loading}>
            Get Started with Google
          </Button>
        </section>

        {/* Features */}
        <section className="border-t bg-muted/30 py-24">
          <div className="container mx-auto px-4">
            <h2 className="mb-12 text-center text-3xl font-bold">Two Powerful Vaults</h2>
            <div className="grid gap-8 md:grid-cols-2">
              <Card className="border-2">
                <CardHeader>
                  <Database className="mb-2 h-10 w-10 text-primary" />
                  <CardTitle>Data Vault</CardTitle>
                  <CardDescription>
                    Store and organize all your campus media files
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-muted-foreground">
                    <li>• Folder organization with descriptions</li>
                    <li>• Face recognition search</li>
                    <li>• Bulk upload with drag & drop</li>
                    <li>• AI-powered report generation</li>
                    <li>• Export to PDF, DOCX, or TXT</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-2">
                <CardHeader>
                  <FileText className="mb-2 h-10 w-10 text-primary" />
                  <CardTitle>Document Vault</CardTitle>
                  <CardDescription>
                    Store documents and query them with AI
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-muted-foreground">
                    <li>• Secure document storage</li>
                    <li>• AI-powered Q&A chat</li>
                    <li>• Source citation with snippets</li>
                    <li>• Full-text search</li>
                    <li>• Download and preview</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* More Features */}
        <section className="py-24">
          <div className="container mx-auto px-4">
            <div className="grid gap-8 md:grid-cols-3">
              <div className="text-center">
                <Shield className="mx-auto mb-4 h-12 w-12 text-primary" />
                <h3 className="mb-2 text-xl font-semibold">Secure Storage</h3>
                <p className="text-muted-foreground">
                  Your files are stored securely on dedicated infrastructure
                </p>
              </div>
              <div className="text-center">
                <Zap className="mx-auto mb-4 h-12 w-12 text-primary" />
                <h3 className="mb-2 text-xl font-semibold">Fast Search</h3>
                <p className="text-muted-foreground">
                  Find files instantly with face recognition and text search
                </p>
              </div>
              <div className="text-center">
                <FileText className="mx-auto mb-4 h-12 w-12 text-primary" />
                <h3 className="mb-2 text-xl font-semibold">AI Reports</h3>
                <p className="text-muted-foreground">
                  Generate professional reports with AI assistance
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Campus Media Vault. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
