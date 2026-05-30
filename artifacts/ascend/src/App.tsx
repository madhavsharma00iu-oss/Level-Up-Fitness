import { Switch, Route, Router as WouterRouter, Redirect, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { LoadingScreen } from "@/components/LoadingScreen";
import { useEffect, useState } from "react";
import { getUserProfile } from "@/lib/db";

// Pages
import AuthPage from "@/pages/AuthPage";
import OnboardingPage from "@/pages/OnboardingPage";
import AwakeningPage from "@/pages/AwakeningPage";
import DashboardPage from "@/pages/DashboardPage";
import QuestPage from "@/pages/QuestPage";
import ProgressPage from "@/pages/ProgressPage";
import NutritionPage from "@/pages/NutritionPage";
import ProfilePage from "@/pages/ProfilePage";
import UpgradePage from "@/pages/UpgradePage";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function ProtectedRouter() {
  const { user, loading } = useAuth();
  const [location, setLocation] = useLocation();
  const [onboardingChecked, setOnboardingChecked] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  useEffect(() => {
    if (!user) { setOnboardingChecked(true); return; }
    getUserProfile(user.id)
      .then((p) => { setNeedsOnboarding(!p?.onboarding_complete); })
      .catch(() => setNeedsOnboarding(true))
      .finally(() => setOnboardingChecked(true));
  }, [user]);

  if (loading || !onboardingChecked) return <LoadingScreen />;

  const publicPaths = ["/auth"];
  const isPublic = publicPaths.some(p => location.startsWith(p));

  if (!user && !isPublic) return <Redirect to="/auth" />;
  if (user && needsOnboarding && location !== "/onboarding" && location !== "/awakening") {
    return <Redirect to="/onboarding" />;
  }
  if (user && isPublic) return <Redirect to="/" />;

  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <Route path="/onboarding" component={OnboardingPage} />
      <Route path="/awakening" component={AwakeningPage} />
      <Route path="/" component={DashboardPage} />
      <Route path="/quest" component={QuestPage} />
      <Route path="/progress" component={ProgressPage} />
      <Route path="/nutrition" component={NutritionPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route path="/upgrade" component={UpgradePage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <ProtectedRouter />
          </WouterRouter>
        </AuthProvider>
        <Toaster
          theme="dark"
          toastOptions={{
            style: { background: "#12121a", border: "1px solid rgba(0,212,255,0.2)", color: "#fff" }
          }}
        />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
