import { Switch, Route, Router as WouterRouter } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BloomBoxProvider } from "@/contexts/BloomBoxContext";
import NotFound from "@/pages/not-found";
import Layout from "@/components/Layout";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import Skills from "@/pages/Skills";
import SkillDetail from "@/pages/SkillDetail";
import Sessions from "@/pages/Sessions";
import Profile from "@/pages/Profile";
import FlipClock from "@/pages/FlipClock";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route>
        <Layout>
          <Switch>
            <Route path="/dashboard"    component={Dashboard} />
            <Route path="/skills"       component={Skills} />
            <Route path="/skills/:id"   component={SkillDetail} />
            <Route path="/sessions"     component={Sessions} />
            <Route path="/timer"        component={FlipClock} />
            <Route path="/profile"      component={Profile} />
            <Route component={NotFound} />
          </Switch>
        </Layout>
      </Route>
    </Switch>
  );
}

export default function App() {
  return (
    <BloomBoxProvider>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </BloomBoxProvider>
  );
}
