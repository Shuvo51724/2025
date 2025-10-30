import { useState } from "react";
import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth, UserRole } from "@/contexts/AuthContext";
import { ChatProvider, useChat } from "@/contexts/ChatContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageCircle } from "lucide-react";
import { ChatBox } from "@/components/ChatBox";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import ChatBoxPage from "@/pages/chat-box";
import VoiceArtist from "@/pages/voice-artist";
import Attendance from "@/pages/attendance";
import WorkFlow from "@/pages/work-flow";
import VideoUploadTime from "@/pages/video-upload-time";
import EmployeeData from "@/pages/employee-data";
import JelaReporterData from "@/pages/jela-reporter-data";
import Rankings from "@/pages/rankings";
import Admin from "@/pages/admin";
import ComplaintBox from "@/pages/complaint-box";
import RequisitionSheet from "@/pages/requisition-sheet";
import ExpenseSheet from "@/pages/expense-sheet";

function ProtectedRoute({ 
  component: Component, 
  requiredRole 
}: { 
  component: React.ComponentType;
  requiredRole?: UserRole;
}) {
  const { isAuthenticated, userRole } = useAuth();

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  if (requiredRole && userRole !== requiredRole) {
    return <Redirect to="/" />;
  }

  return <Component />;
}

function FloatingChatButton() {
  const { settings, messages, isConnected } = useChat();
  const { isAuthenticated, user } = useAuth();
  const [isChatOpen, setIsChatOpen] = useState(false);

  if (!isAuthenticated || !settings.enabled) {
    return null;
  }

  const unreadCount = user
    ? messages.filter(msg => msg.userId !== user.userId && !msg.readBy.includes(user.userId)).length
    : 0;

  return (
    <>
      <Button
        onClick={() => setIsChatOpen(!isChatOpen)}
        className="fixed bottom-4 right-4 z-40 h-14 w-14 rounded-full shadow-lg"
        size="icon"
      >
        <MessageCircle className="h-6 w-6" />
        {unreadCount > 0 && (
          <Badge
            variant="destructive"
            className="absolute -top-1 -right-1 h-6 w-6 rounded-full p-0 flex items-center justify-center"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </Badge>
        )}
      </Button>
      <ChatBox isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </>
  );
}

function Router() {
  return (
    <>
      <Switch>
        <Route path="/login" component={Login} />
        <Route path="/">
          {() => <ProtectedRoute component={Dashboard} />}
        </Route>
        <Route path="/chat-box">
          {() => <ProtectedRoute component={ChatBoxPage} />}
        </Route>
        <Route path="/voice-artist">
          {() => <ProtectedRoute component={VoiceArtist} />}
        </Route>
        <Route path="/attendance">
          {() => <ProtectedRoute component={Attendance} />}
        </Route>
        <Route path="/work-flow">
          {() => <ProtectedRoute component={WorkFlow} />}
        </Route>
        <Route path="/video-upload-time">
          {() => <ProtectedRoute component={VideoUploadTime} />}
        </Route>
        <Route path="/employee-data">
          {() => <ProtectedRoute component={EmployeeData} requiredRole="admin" />}
        </Route>
        <Route path="/jela-reporter-data">
          {() => <ProtectedRoute component={JelaReporterData} requiredRole="admin" />}
        </Route>
        <Route path="/rankings">
          {() => <ProtectedRoute component={Rankings} requiredRole="admin" />}
        </Route>
        <Route path="/admin">
          {() => <ProtectedRoute component={Admin} requiredRole="admin" />}
        </Route>
        <Route path="/complaint-box">
          {() => <ProtectedRoute component={ComplaintBox} />}
        </Route>
        <Route path="/requisition-sheet">
          {() => <ProtectedRoute component={RequisitionSheet} requiredRole="admin" />}
        </Route>
        <Route path="/expense-sheet">
          {() => <ProtectedRoute component={ExpenseSheet} requiredRole="admin" />}
        </Route>
      </Switch>
      <FloatingChatButton />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <ChatProvider>
            <Router />
          </ChatProvider>
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
