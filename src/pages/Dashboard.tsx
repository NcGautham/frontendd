import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import SpotlightCard from '@/components/SpotlightCard';
import ShinyText from '@/components/ShinyText';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Database, FileText, Settings, LogOut, FolderOpen, Files } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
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
                text="Campus Media Vault"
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

            <div className="flex items-center gap-3">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => navigate('/settings')}
                className="font-heading font-medium transition-all hover:scale-105 rounded-lg"
              >
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className="relative h-10 w-10 rounded-full transition-all hover:scale-110"
                  >
                    <Avatar className="h-10 w-10 border-2 transition-all" style={{ borderColor: 'rgba(255, 255, 255, 0.2)' }}>
                      <AvatarImage src={user?.user_metadata?.avatar_url} alt={user?.email || ''} />
                      <AvatarFallback>{userInitials}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 animate-scale-in" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-heading font-medium leading-none">
                        {user?.user_metadata?.full_name || 'User'}
                      </p>
                      <p className="text-xs font-sans leading-none text-muted-foreground">
                        {user?.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/settings')} className="font-heading font-medium transition-colors">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="font-heading font-medium transition-colors">
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12 animate-fade-in">
        <div className="w-full max-w-5xl mx-auto">
          <div className="mb-12 text-center animate-slide-up">
            <h1 className="text-4xl md:text-5xl font-heading font-medium mb-3 inline-flex items-baseline flex-wrap justify-center gap-2">
              <ShinyText
                text="Welcome back,"
                speed={3}
                delay={0}
                color="rgba(255, 255, 255, 0.9)"
                shineColor="#ffffff"
                spread={120}
                direction="left"
                yoyo={false}
                pauseOnHover={false}
                className="text-4xl md:text-5xl font-heading font-medium"
              />
              <ShinyText
                text={user?.user_metadata?.full_name?.split(' ')[0] || 'User'}
                speed={3}
                delay={0}
                color="rgba(255, 255, 255, 0.9)"
                shineColor="#ffffff"
                spread={120}
                direction="left"
                yoyo={false}
                pauseOnHover={false}
                className="text-4xl md:text-5xl font-heading font-medium"
              />
              <ShinyText
                text="!"
                speed={3}
                delay={0}
                color="rgba(255, 255, 255, 0.9)"
                shineColor="#ffffff"
                spread={120}
                direction="left"
                yoyo={false}
                pauseOnHover={false}
                className="text-4xl md:text-5xl font-heading font-medium"
              />
            </h1>
            <p className="text-lg text-muted-foreground">Select a vault to get started</p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto">
          {/* Data Vault Card */}
          <SpotlightCard
            className="cursor-pointer hover:-translate-y-1 animate-scale-in group"
            onClick={() => navigate('/vault')}
          >
            <div className="pb-4">
              <div className="flex items-center gap-4 mb-4">
                <div 
                  className="rounded-lg p-3 transition-all group-hover:scale-110 border flex items-center justify-center"
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <FolderOpen 
                    className="h-8 w-8 transition-transform group-hover:rotate-3"
                    style={{
                      stroke: 'rgba(255, 255, 255, 0.8)',
                    }}
                  />
                </div>
                <div>
                  <h3 className="text-2xl font-heading font-medium mb-1">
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
                      className="text-2xl font-heading font-medium"
                    />
                  </h3>
                  <p className="text-sm text-muted-foreground">Manage your media files</p>
                </div>
              </div>
            </div>
            <div>
              <div className="space-y-3 text-sm text-muted-foreground mb-4">
                <div className="flex items-center gap-2 transition-colors hover:text-foreground">
                  <Database className="h-4 w-4" />
                  <span>Organize files in folders</span>
                </div>
                <div className="flex items-center gap-2 transition-colors hover:text-foreground">
                  <Files className="h-4 w-4" />
                  <span>Bulk upload with drag & drop</span>
                </div>
                <div className="flex items-center gap-2 transition-colors hover:text-foreground">
                  <FileText className="h-4 w-4" />
                  <span>Generate AI-powered reports</span>
                </div>
              </div>
              <Button 
                className="mt-6 w-full transition-all hover:scale-105 hover:shadow-lg relative overflow-hidden group/btn border font-heading font-medium"
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderColor: 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(10px)',
                  color: 'rgba(255, 255, 255, 0.9)',
                }}
              >
                <span className="relative z-10">
                  <ShinyText
                    text="Open Data Vault"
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
            </div>
          </SpotlightCard>

          {/* Document Vault Card */}
          <SpotlightCard
            className="cursor-pointer hover:-translate-y-1 animate-scale-in animation-delay-100 group"
            onClick={() => navigate('/documents')}
          >
            <div className="pb-4">
              <div className="flex items-center gap-4 mb-4">
                <div 
                  className="rounded-lg p-3 transition-all group-hover:scale-110 border flex items-center justify-center"
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <FileText 
                    className="h-8 w-8 transition-transform group-hover:rotate-3"
                    style={{
                      stroke: 'rgba(255, 255, 255, 0.8)',
                    }}
                  />
                </div>
                <div>
                  <h3 className="text-2xl font-heading font-medium mb-1">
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
                      className="text-2xl font-heading font-medium"
                    />
                  </h3>
                  <p className="text-sm text-muted-foreground">Store and query documents</p>
                </div>
              </div>
            </div>
            <div>
              <div className="space-y-3 text-sm text-muted-foreground mb-4">
                <div className="flex items-center gap-2 transition-colors hover:text-foreground">
                  <FileText className="h-4 w-4" />
                  <span>Secure document storage</span>
                </div>
                <div className="flex items-center gap-2 transition-colors hover:text-foreground">
                  <Database className="h-4 w-4" />
                  <span>AI-powered Q&A chat</span>
                </div>
                <div className="flex items-center gap-2 transition-colors hover:text-foreground">
                  <Files className="h-4 w-4" />
                  <span>Source citations with snippets</span>
                </div>
              </div>
              <Button 
                className="mt-6 w-full transition-all hover:scale-105 hover:shadow-lg relative overflow-hidden group/btn border font-heading font-medium"
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderColor: 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(10px)',
                  color: 'rgba(255, 255, 255, 0.9)',
                }}
              >
                <span className="relative z-10">
                  <ShinyText
                    text="Open Document Vault"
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
            </div>
          </SpotlightCard>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
