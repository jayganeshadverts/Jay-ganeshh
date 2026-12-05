import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.warn("404: route not found:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-dvh flex flex-col bg-background text-foreground">
      <Navigation />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none flex items-center justify-center px-4 py-20">
        <div className="text-center max-w-md space-y-4">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">404</p>
          <h1 className="text-3xl font-bold text-foreground">Page not found</h1>
          <p className="text-muted-foreground">
            The page you are looking for does not exist or may have moved.
          </p>
          <Button asChild className="h-11 px-6 bg-primary text-primary-foreground">
            <Link to="/">Return to Home</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
