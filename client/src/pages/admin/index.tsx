import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  Mail, Settings, Users, Globe, FileText, LogOut,
  BookOpen, Layout, Megaphone, MessageSquare, Home,
  MailCheck, Database, Gauge, Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarProvider, SidebarTrigger, SidebarHeader, SidebarFooter,
} from "@/components/ui/sidebar";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth-context";
import { ThemeToggle } from "@/components/theme-toggle";

import SettingsSection from "./sections/SettingsSection";
import UsersSection from "./sections/UsersSection";
import DomainsSection from "./sections/DomainsSection";
import BlogSection from "./sections/BlogSection";
import PagesSection from "./sections/PagesSection";
import AdsSection from "./sections/AdsSection";
import SiteSection from "./sections/SiteSection";
import ContactsSection from "./sections/ContactsSection";
import HomepageSection from "./sections/HomepageSection";
import LandingPagesSection from "./sections/LandingPagesSection";
import FaqPageSection from "./sections/FaqPageSection";
import EmailTemplatesSection from "./sections/EmailTemplatesSection";
import LogsSection from "./sections/LogsSection";
import StorageSection from "./sections/StorageSection";
import DomainLimitsSection from "./sections/DomainLimitsSection";
import DomainInstructionsSection from "./sections/DomainInstructionsSection";

const adminMenuItems = [
  { id: "settings", title: "Settings", icon: Settings },
  { id: "users", title: "Users", icon: Users },
  { id: "domains", title: "Domains", icon: Globe },
  { id: "blog", title: "Blog", icon: BookOpen },
  { id: "pages", title: "Pages", icon: Layout },
  { id: "landing-pages", title: "Landing Pages", icon: Home },
  { id: "faq-page", title: "FAQ Page", icon: FileText },
  { id: "ads", title: "Ads", icon: Megaphone },
  { id: "site", title: "Site", icon: Globe },
  { id: "contacts", title: "Contacts", icon: MessageSquare },
  { id: "homepage", title: "Homepage", icon: Home },
  { id: "emails", title: "Email Templates", icon: MailCheck },
  { id: "logs", title: "Logs", icon: FileText },
  { id: "storage", title: "Storage", icon: Database },
  { id: "domain-limits", title: "Limits", icon: Gauge },
  { id: "domain-instructions", title: "Instructions", icon: Info },
];

export default function AdminPage() {
  const [, setLocation] = useLocation();
  const { user, logout, isAdmin, isAuthenticated } = useAuth();
  const [activeSection, setActiveSection] = useState("settings");

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  const sidebarStyle = {
    "--sidebar-width": "15rem",
    "--sidebar-width-icon": "3rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={sidebarStyle}>
      <div className="flex min-h-screen w-full">
        <Sidebar>
          <SidebarHeader className="p-4 border-b border-sidebar-border">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Mail className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-bold">TempMail</span>
            </Link>
            <Badge variant="secondary" className="mt-2 w-fit">Admin Panel</Badge>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Management</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {adminMenuItems.map((item) => (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        onClick={() => setActiveSection(item.id)}
                        isActive={activeSection === item.id}
                        data-testid={`admin-nav-${item.id}`}
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="p-4 border-t border-sidebar-border">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <span>{user?.username}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="w-full"
              data-testid="button-admin-logout"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </SidebarFooter>
        </Sidebar>

        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-50 h-14 border-b border-border bg-background flex items-center justify-between gap-4 px-4">
            <div className="flex items-center gap-2">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <h1 className="text-lg font-semibold">
                {adminMenuItems.find((item) => item.id === activeSection)?.title || "Admin"}
              </h1>
            </div>
            <ThemeToggle />
          </header>

          <main className="flex-1 overflow-auto p-4 md:p-6">
            <Tabs value={activeSection} onValueChange={setActiveSection} className="space-y-6">
              <TabsContent value="settings" className="space-y-6 mt-0">
                <SettingsSection />
              </TabsContent>
              <TabsContent value="users" className="space-y-6 mt-0">
                <UsersSection currentUserId={user?._id || ""} onLoginAs={(token) => {
                  localStorage.setItem("authToken", token);
                  setLocation("/dashboard");
                }} />
              </TabsContent>
              <TabsContent value="domains" className="space-y-6 mt-0">
                <DomainsSection />
              </TabsContent>
              <TabsContent value="blog" className="space-y-6 mt-0">
                <BlogSection />
              </TabsContent>
              <TabsContent value="pages" className="space-y-6 mt-0">
                <PagesSection />
              </TabsContent>
              <TabsContent value="landing-pages" className="space-y-6 mt-0">
                <LandingPagesSection />
              </TabsContent>
              <TabsContent value="ads" className="space-y-6 mt-0">
                <AdsSection />
              </TabsContent>
              <TabsContent value="site" className="space-y-6 mt-0">
                <SiteSection />
              </TabsContent>
              <TabsContent value="contacts" className="space-y-6 mt-0">
                <ContactsSection />
              </TabsContent>
              <TabsContent value="homepage" className="space-y-6 mt-0">
                <HomepageSection />
              </TabsContent>
              <TabsContent value="emails" className="space-y-6 mt-0">
                <EmailTemplatesSection />
              </TabsContent>
              <TabsContent value="logs" className="space-y-6 mt-0">
                <LogsSection />
              </TabsContent>
              <TabsContent value="storage" className="space-y-6 mt-0">
                <StorageSection />
              </TabsContent>
              <TabsContent value="domain-limits" className="space-y-6 mt-0">
                <DomainLimitsSection />
              </TabsContent>
              <TabsContent value="domain-instructions" className="space-y-6 mt-0">
                <DomainInstructionsSection />
              </TabsContent>
              <TabsContent value="faq-page" className="space-y-6 mt-0">
                <FaqPageSection />
              </TabsContent>
            </Tabs>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
