import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import TicketsListPage from "@/pages/TicketsListPage";
import TicketDetailPage from "@/pages/TicketDetailPage";
import MockPreviewPage from "@/pages/MockPreviewPage";
import SettingsPage from "@/pages/SettingsPage";
import DocumentationPage from "@/pages/DocumentationPage";

function Router() {
  return (
    <Switch>
      <Route path="/" component={TicketsListPage} />
      <Route path="/tickets/:id" component={TicketDetailPage} />
      <Route path="/mocks/:id" component={MockPreviewPage} />
      <Route path="/settings" component={SettingsPage} />
      <Route path="/documentation" component={DocumentationPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
