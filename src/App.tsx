import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AdminLayout } from "./components/layout/AdminLayout";
import { Dashboard } from "./pages/Dashboard";
import { UserManagement } from "./pages/UserManagement";
import { CallManagement } from "./pages/CallManagement";
import { FileUpload } from "./pages/FileUpload";
import { Clients } from "./pages/Clients";
import { Analytics } from "./pages/Analytics";
import { LoginPage } from "./components/auth/LoginPage";
import { BankThemeProvider, useBankTheme } from "./contexts/BankThemeContext";
import NotFound from "./pages/NotFound";
import Rescheduled from "./pages/Rescheduled";

const queryClient = new QueryClient();

const AppContent = () => {
  const { isAuthenticated } = useBankTheme();

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <AdminLayout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/users" element={<UserManagement />} />
        <Route path="/calls" element={<CallManagement />} />
        <Route path="/file-upload" element={<FileUpload />} />
        <Route path="/clients" element={<Clients />} />
        <Route path="/rescheduled-calls" element={<Rescheduled />} />
        <Route path="/analytics" element={<Analytics />} />
        {/* <Route
          path="/payment-gateway"
          element={
            <div className="p-6">
              <h1 className="text-2xl font-bold">Payment Gateway</h1>
              <p className="text-muted-foreground">
                Integration with PG systems
              </p>
            </div>
          }
        />
        <Route
          path="/reports"
          element={
            <div className="p-6">
              <h1 className="text-2xl font-bold">Reports</h1>
              <p className="text-muted-foreground">
                Generate and view collection reports
              </p>
            </div>
          }
        />
        <Route
          path="/settings"
          element={
            <div className="p-6">
              <h1 className="text-2xl font-bold">Settings</h1>
              <p className="text-muted-foreground">Configure system settings</p>
            </div>
          }
        /> */}
        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AdminLayout>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <BankThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <AppContent />
        </TooltipProvider>
      </BankThemeProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
