import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { AppSidebar } from "@/components/app-sidebar";
import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import Dashboard from "@/pages/dashboard";
import UsersPage from "@/pages/users";
import ProxiesPage from "@/pages/proxies";
import AnalyticsPage from "@/pages/analytics";
import SecurityPage from "@/pages/security";
import LogsPage from "@/pages/logs";
import QRGeneratorPage from "@/pages/qr-generator";
import SettingsPage from "@/pages/settings";
import UserPanel from "@/pages/user-panel";
import NotFound from "@/pages/not-found";

function AdminRouter() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/users" component={UsersPage} />
      <Route path="/proxies" component={ProxiesPage} />
      <Route path="/analytics" component={AnalyticsPage} />
      <Route path="/security" component={SecurityPage} />
      <Route path="/logs" component={LogsPage} />
      <Route path="/qr-generator" component={QRGeneratorPage} />
      <Route path="/settings" component={SettingsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AdminLayout() {
  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3.5rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset className="flex flex-col flex-1">
          <header className="sticky top-0 z-50 flex h-14 items-center justify-between gap-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
            <div className="flex items-center gap-2">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
                <span>VLESS Proxy Manager</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <UserMenu />
            </div>
          </header>
          <main className="flex-1 overflow-auto p-6">
            <AdminRouter />
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

function AppContent() {
  const [location] = useLocation();

  // User panel routes don't use admin layout
  if (location.startsWith("/user/")) {
    return (
      <Switch>
        <Route path="/user/:uuid" component={UserPanel} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  // Admin dashboard with layout
  return <AdminLayout />;
}

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vless-theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AppContent />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
