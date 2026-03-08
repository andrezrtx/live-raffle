import { Switch, Route, Link, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Settings, Home as HomeIcon } from "lucide-react";
import NotFound from "@/pages/not-found";

import Home from "@/pages/home";
import AdminDashboard from "@/pages/admin";

function NavBar() {
  const [location] = useLocation();
  
  return (
    <nav className="fixed top-0 w-full z-50 bg-background/50 backdrop-blur-lg border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="font-display font-black text-xl tracking-wider text-white hover:text-primary transition-colors flex items-center gap-2" data-testid="link-home">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
             <span className="text-white text-sm">SG</span>
          </div>
          SORTEO
        </Link>
        <div className="flex items-center gap-4">
          <Link 
            href="/" 
            className={`p-2 rounded-lg transition-colors ${location === '/' ? 'text-primary bg-primary/10' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
            title="Vista en vivo"
            data-testid="link-live"
          >
            <HomeIcon className="w-5 h-5" />
          </Link>
          <Link 
            href="/admin" 
            className={`p-2 rounded-lg transition-colors ${location === '/admin' ? 'text-primary bg-primary/10' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
            title="Panel de admin"
            data-testid="link-admin"
          >
            <Settings className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </nav>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/admin" component={AdminDashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <NavBar />
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
