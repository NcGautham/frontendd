import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import ShinyText from '@/components/ShinyText';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/contexts/AuthContext';
import { Database, Settings, LogOut, Home } from 'lucide-react';

interface AppHeaderProps {
  title?: string;
  showBackToDashboard?: boolean;
}

export const AppHeader: React.FC<AppHeaderProps> = ({ 
  title = 'Campus Media Vault',
  showBackToDashboard = true 
}) => {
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
    <header className="sticky top-0 z-50 transition-all">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between rounded-2xl backdrop-blur-md px-6 py-3 animate-slide-down"
          style={{
            background: 'rgba(0, 0, 0, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <div className="flex items-center gap-4">
            {showBackToDashboard && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => navigate('/dashboard')}
                className="font-heading font-medium transition-all hover:scale-105 rounded-lg"
              >
                <Home className="mr-2 h-4 w-4" />
                Dashboard
              </Button>
            )}
            <div className="flex items-center gap-3">
              <div 
                className="flex items-center justify-center w-9 h-9 rounded-xl"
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
                text={title}
                speed={3}
                delay={0}
                color="rgba(255, 255, 255, 0.9)"
                shineColor="#ffffff"
                spread={120}
                direction="left"
                yoyo={false}
                pauseOnHover={false}
                className="text-lg font-heading font-medium tracking-tight"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate('/settings')}
              className="transition-all hover:scale-110 rounded-lg"
            >
              <Settings className="h-4 w-4" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="relative h-8 w-8 rounded-full transition-all hover:scale-110"
                >
                  <Avatar className="h-8 w-8 border-2 transition-all" style={{ borderColor: 'rgba(255, 255, 255, 0.2)' }}>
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
  );
};
