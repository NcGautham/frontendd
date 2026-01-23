import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Database, FileText, Shield, Zap } from 'lucide-react';
import ShinyText from '@/components/ShinyText';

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
    <div className="min-h-screen animate-fade-in">
      {/* Hero Section */}
      <header className="sticky top-0 z-50 transition-all"
        style={{
          background: 'transparent',
        }}
      >
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Database 
              className="h-6 w-6 transition-transform hover:scale-110"
              style={{
                background: 'linear-gradient(135deg, #5227FF 0%, #FF9FFC 50%, #B19EEF 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            />
            <ShinyText
              text="Campus Media Vault"
              speed={1.9}
              delay={0}
              color="rgba(255, 255, 255, 0.9)"
              shineColor="#ffffff"
              spread={80}
              direction="left"
              yoyo={false}
              pauseOnHover={false}
              className="text-xl font-heading font-semibold"
            />
          </div>
          <Button 
            onClick={handleSignIn} 
            disabled={loading}
            className="transition-all hover:scale-105 hover:shadow-lg hover:shadow-primary/20"
          >
            {loading ? 'Loading...' : 'Sign in with Google'}
          </Button>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="container mx-auto px-4 py-24 text-center animate-fade-in">
          <h1 className="mb-6 text-5xl font-heading font-semibold tracking-tight animate-slide-up">
            <ShinyText
              text="Your Campus Media & Documents,"
              speed={3}
              delay={0}
              color="rgba(255, 255, 255, 0.9)"
              shineColor="#ffffff"
              spread={120}
              direction="left"
              yoyo={false}
              pauseOnHover={false}
              className="text-5xl font-heading font-semibold"
            />
            <br />
            <ShinyText
              text="Organized & Searchable"
              speed={3}
              delay={0.5}
              color="rgba(255, 255, 255, 0.9)"
              shineColor="#ffffff"
              spread={120}
              direction="left"
              yoyo={false}
              pauseOnHover={false}
              className="text-5xl font-heading font-semibold"
            />
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-xl text-muted-foreground animate-slide-up animation-delay-100">
            Store, search, and generate reports from your campus media files. 
            Find faces instantly, query documents with AI, and create professional reports in seconds.
          </p>
          <Button 
            size="lg" 
            onClick={handleSignIn} 
            disabled={loading}
            className="transition-all hover:scale-105 hover:shadow-lg border relative overflow-hidden font-heading font-medium"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              borderColor: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(10px)',
              color: 'rgba(255, 255, 255, 0.9)',
            }}
          >
            <span className="relative z-10">
              <ShinyText
                text="Get Started with Google"
                speed={3}
                delay={0}
                color="rgba(255, 255, 255, 0.9)"
                shineColor="#ffffff"
                spread={120}
                direction="left"
                yoyo={false}
                pauseOnHover={false}
              />
            </span>
          </Button>
        </section>

        {/* Features */}
        <section className="border-t border-border/50 py-24">
          <div className="container mx-auto px-4">
            <h2 className="mb-12 text-center text-3xl font-heading font-semibold animate-fade-in">
              <ShinyText
                text="Two Powerful Vaults"
                speed={3}
                delay={0}
                color="rgba(255, 255, 255, 0.9)"
                shineColor="#ffffff"
                spread={120}
                direction="left"
                yoyo={false}
                pauseOnHover={false}
                className="text-3xl font-heading font-semibold"
              />
            </h2>
            <div className="grid gap-8 md:grid-cols-2">
              <Card className="border-2 border-border/50 transition-all hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1 animate-scale-in">
                <CardHeader>
                  <Database 
                    className="mb-2 h-10 w-10 transition-transform hover:scale-110"
                    style={{
                      background: 'linear-gradient(135deg, #5227FF 0%, #FF9FFC 50%, #B19EEF 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}
                  />
                  <CardTitle className="font-heading font-medium">
                    <ShinyText
                      text="Data Vault"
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
                  <CardDescription>
                    Store and organize all your campus media files
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-muted-foreground">
                    <li className="transition-colors hover:text-foreground">• Folder organization with descriptions</li>
                    <li className="transition-colors hover:text-foreground">• Face recognition search</li>
                    <li className="transition-colors hover:text-foreground">• Bulk upload with drag & drop</li>
                    <li className="transition-colors hover:text-foreground">• AI-powered report generation</li>
                    <li className="transition-colors hover:text-foreground">• Export to PDF, DOCX, or TXT</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-2 border-border/50 transition-all hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1 animate-scale-in animation-delay-100">
                <CardHeader>
                  <FileText 
                    className="mb-2 h-10 w-10 transition-transform hover:scale-110"
                    style={{
                      background: 'linear-gradient(135deg, #5227FF 0%, #FF9FFC 50%, #B19EEF 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}
                  />
                  <CardTitle className="font-heading font-medium">
                    <ShinyText
                      text="Document Vault"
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
                  <CardDescription>
                    Store documents and query them with AI
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-muted-foreground">
                    <li className="transition-colors hover:text-foreground">• Secure document storage</li>
                    <li className="transition-colors hover:text-foreground">• AI-powered Q&A chat</li>
                    <li className="transition-colors hover:text-foreground">• Source citation with snippets</li>
                    <li className="transition-colors hover:text-foreground">• Full-text search</li>
                    <li className="transition-colors hover:text-foreground">• Download and preview</li>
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
              <div className="text-center transition-all hover:scale-105 animate-fade-in">
                <div 
                  className="inline-flex rounded-full p-4 mb-4 transition-all border"
                  style={{
                    background: 'linear-gradient(135deg, rgba(82, 39, 255, 0.1) 0%, rgba(255, 159, 252, 0.15) 50%, rgba(177, 158, 239, 0.1) 100%)',
                    borderColor: 'rgba(82, 39, 255, 0.2)',
                  }}
                >
                  <Shield 
                    className="h-12 w-12"
                    style={{
                      background: 'linear-gradient(135deg, #5227FF 0%, #FF9FFC 50%, #B19EEF 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}
                  />
                </div>
                <h3 className="mb-2 text-xl font-heading font-medium">Secure Storage</h3>
                <p className="text-muted-foreground">
                  Your files are stored securely on dedicated infrastructure
                </p>
              </div>
              <div className="text-center transition-all hover:scale-105 animate-fade-in animation-delay-100">
                <div 
                  className="inline-flex rounded-full p-4 mb-4 transition-all border"
                  style={{
                    background: 'linear-gradient(135deg, rgba(82, 39, 255, 0.1) 0%, rgba(255, 159, 252, 0.15) 50%, rgba(177, 158, 239, 0.1) 100%)',
                    borderColor: 'rgba(82, 39, 255, 0.2)',
                  }}
                >
                  <Zap 
                    className="h-12 w-12"
                    style={{
                      background: 'linear-gradient(135deg, #5227FF 0%, #FF9FFC 50%, #B19EEF 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}
                  />
                </div>
                <h3 className="mb-2 text-xl font-heading font-medium">Fast Search</h3>
                <p className="text-muted-foreground">
                  Find files instantly with face recognition and text search
                </p>
              </div>
              <div className="text-center transition-all hover:scale-105 animate-fade-in animation-delay-200">
                <div 
                  className="inline-flex rounded-full p-4 mb-4 transition-all border"
                  style={{
                    background: 'linear-gradient(135deg, rgba(82, 39, 255, 0.1) 0%, rgba(255, 159, 252, 0.15) 50%, rgba(177, 158, 239, 0.1) 100%)',
                    borderColor: 'rgba(82, 39, 255, 0.2)',
                  }}
                >
                  <FileText 
                    className="h-12 w-12"
                    style={{
                      background: 'linear-gradient(135deg, #5227FF 0%, #FF9FFC 50%, #B19EEF 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}
                  />
                </div>
                <h3 className="mb-2 text-xl font-heading font-medium">AI Reports</h3>
                <p className="text-muted-foreground">
                  Generate professional reports with AI assistance
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/50 py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Campus Media Vault. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
