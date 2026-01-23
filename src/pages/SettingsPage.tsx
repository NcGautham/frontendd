import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from '@/hooks/use-toast';
import { setApiUrlOverride, getCurrentApiUrl } from '@/lib/api';
import ShinyText from '@/components/ShinyText';
import { Database, ArrowLeft, Save, RotateCcw } from 'lucide-react';

const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [apiUrl, setApiUrl] = useState(getCurrentApiUrl());
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveApiUrl = () => {
    setIsSaving(true);
    try {
      if (apiUrl && apiUrl !== import.meta.env.VITE_API_URL) {
        setApiUrlOverride(apiUrl);
      } else {
        setApiUrlOverride(null);
      }
      toast({
        title: 'Settings saved',
        description: 'API URL has been updated.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save settings.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetApiUrl = () => {
    setApiUrlOverride(null);
    setApiUrl(import.meta.env.VITE_API_URL || 'http://localhost:8000');
    toast({
      title: 'API URL reset',
      description: 'Using default API URL.',
    });
  };

  const userInitials = user?.user_metadata?.full_name
    ?.split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase() || user?.email?.[0].toUpperCase() || 'U';

  return (
    <div className="min-h-screen animate-fade-in">
      {/* Header */}
      <header className="sticky top-0 z-50 transition-all">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between rounded-2xl backdrop-blur-md px-6 py-3 animate-slide-down"
            style={{
              background: 'rgba(0, 0, 0, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => navigate('/dashboard')}
                className="font-heading font-medium transition-all hover:scale-105 rounded-lg"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <div 
                className="flex items-center justify-center w-10 h-10 rounded-xl"
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <Database 
                  className="h-5 w-5 transition-transform hover:scale-110"
                  style={{
                    stroke: 'rgba(255, 255, 255, 0.8)',
                  }}
                />
              </div>
              <ShinyText
                text="Settings"
                speed={3}
                delay={0}
                color="rgba(255, 255, 255, 0.9)"
                shineColor="#ffffff"
                spread={120}
                direction="left"
                yoyo={false}
                pauseOnHover={false}
                className="text-xl font-heading font-medium tracking-tight"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12 animate-fade-in">
        <div className="w-full max-w-2xl mx-auto space-y-6">
          {/* Account Info */}
          <Card className="border-border/50 transition-all hover:shadow-lg animate-scale-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-heading font-medium">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={user?.user_metadata?.avatar_url} alt={user?.email || ''} />
                  <AvatarFallback className="text-xs">{userInitials}</AvatarFallback>
                </Avatar>
                <ShinyText
                  text="Account Information"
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
              <CardDescription>Your profile details from Google</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16 ring-2 ring-border transition-all hover:ring-primary/50 hover:scale-105">
                  <AvatarImage src={user?.user_metadata?.avatar_url} alt={user?.email || ''} />
                  <AvatarFallback className="text-lg">{userInitials}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-lg font-semibold">
                    {user?.user_metadata?.full_name || 'User'}
                  </h3>
                  <p className="text-muted-foreground">{user?.email}</p>
                  <p className="text-sm text-muted-foreground font-mono">
                    User ID: {user?.id?.slice(0, 8)}...
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* API Configuration */}
          <Card className="border-border/50 transition-all hover:shadow-lg animate-scale-in animation-delay-100">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-heading font-medium">
                <Database 
                  className="h-5 w-5"
                  style={{
                    background: 'linear-gradient(135deg, #5227FF 0%, #FF9FFC 50%, #B19EEF 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                />
                API Configuration
              </CardTitle>
              <CardDescription>
                Configure the backend API URL for testing or development
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="api-url">API Base URL</Label>
                <Input
                  id="api-url"
                  type="url"
                  placeholder="https://api.example.com"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  className="transition-all focus:ring-2 focus:ring-primary/50"
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(10px)',
                  }}
                />
                <p className="text-xs text-muted-foreground">
                  Default: {import.meta.env.VITE_API_URL || 'http://localhost:8000'}
                </p>
              </div>

              <div className="flex gap-2">
                <Button 
                  onClick={handleSaveApiUrl} 
                  disabled={isSaving}
                  className="transition-all hover:scale-105 hover:shadow-lg hover:shadow-primary/20"
                >
                  <Save className="mr-2 h-4 w-4" />
                  Save API URL
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleResetApiUrl}
                  className="transition-all hover:scale-105"
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Reset to Default
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Environment Info */}
          <Card className="border-border/50 transition-all hover:shadow-lg animate-scale-in animation-delay-200">
            <CardHeader>
              <CardTitle className="font-heading font-medium">
                <ShinyText
                  text="Environment"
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
              <CardDescription>Current environment configuration</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center p-2 rounded-md transition-colors">
                  <span className="text-muted-foreground">Current API URL:</span>
                  <span className="font-mono text-foreground">{getCurrentApiUrl()}</span>
                </div>
                <div className="flex justify-between items-center p-2 rounded-md transition-colors">
                  <span className="text-muted-foreground">Environment:</span>
                  <span className="font-mono text-foreground">{import.meta.env.MODE}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default SettingsPage;
