import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import ShinyText from '@/components/ShinyText';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center animate-fade-in">
      <div className="text-center animate-scale-in">
        <h1 className="mb-4 text-6xl font-heading font-semibold">
          <ShinyText
            text="404"
            speed={3}
            delay={0}
            color="rgba(255, 255, 255, 0.9)"
            shineColor="#ffffff"
            spread={120}
            direction="left"
            yoyo={false}
            pauseOnHover={false}
            className="text-6xl font-heading font-semibold"
          />
        </h1>
        <p className="mb-6 text-xl text-muted-foreground">
          <ShinyText
            text="Oops! Page not found"
            speed={3}
            delay={0.3}
            color="rgba(255, 255, 255, 0.7)"
            shineColor="#ffffff"
            spread={120}
            direction="left"
            yoyo={false}
            pauseOnHover={false}
            className="text-xl"
          />
        </p>
        <a 
          href="/" 
          className="inline-flex items-center gap-2 text-primary underline transition-all hover:text-primary/80 hover:scale-105"
        >
          <ShinyText
            text="Return to Home"
            speed={3}
            delay={0}
            color="rgba(255, 255, 255, 0.9)"
            shineColor="#ffffff"
            spread={120}
            direction="left"
            yoyo={false}
            pauseOnHover={false}
          />
        </a>
      </div>
    </div>
  );
};

export default NotFound;
