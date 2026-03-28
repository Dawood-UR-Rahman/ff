import { Suspense, lazy } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/auth-context";
import { EmailProvider } from "@/lib/email-context";
import Home from "@/pages/home";
import Blog from "@/pages/blog";
import FAQ from "@/pages/faq";
import TemporaryEmail from "@/pages/temporary-email";
import DisposableEmail from "@/pages/disposable-email";
import AnonymousEmail from "@/pages/anonymous-email";
import PrivateEmail from "@/pages/private-email";
import NotFound from "@/pages/not-found";

// Lazy load form-heavy pages (zod, react-hook-form, Radix) - reduces initial bundle ~78KB
const Login = lazy(() => import("@/pages/login"));
const Register = lazy(() => import("@/pages/register"));
const ForgotPassword = lazy(() => import("@/pages/forgot-password"));
const ResetPassword = lazy(() => import("@/pages/reset-password"));
const Contact = lazy(() => import("@/pages/contact"));
const Privacy = lazy(() => import("@/pages/privacy"));
const Terms = lazy(() => import("@/pages/terms"));
const About = lazy(() => import("@/pages/about"));
const BlogPost = lazy(() => import("@/pages/blog-post"));
const Dashboard = lazy(() => import("@/pages/dashboard"));
const Admin = lazy(() => import("@/pages/admin"));

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center" aria-label="Loading">
      <div className="animate-pulse text-muted-foreground">Loading...</div>
    </div>
  );
}

function Router() {
  return (
    <Suspense fallback={<PageLoader />}>
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/temporary-email" component={TemporaryEmail} />
      <Route path="/disposable-email" component={DisposableEmail} />
      <Route path="/anonymous-email" component={AnonymousEmail} />
      <Route path="/private-email" component={PrivateEmail} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/reset-password" component={ResetPassword} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/admin" component={Admin} />
      <Route path="/blog" component={Blog} />
      <Route path="/blog/:slug" component={BlogPost} />
      <Route path="/contact" component={Contact} />
      <Route path="/about" component={About} />
      <Route path="/faq" component={FAQ} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />
      <Route component={NotFound} />
    </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <EmailProvider>
            <Toaster />
            <Router />
          </EmailProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;


