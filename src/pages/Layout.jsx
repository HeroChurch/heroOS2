

import React, { useState, useEffect, useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { User } from "@/api/entities";
import { Client } from "@/api/entities";
import { BibleReadingPlan } from "@/api/entities";
import { Event } from "@/api/entities";
import { BioLinkPage } from "@/api/entities";
import IntegratedChatbot from "../components/support/IntegratedChatbot";
import SupportChatbot from "../components/support/SupportChatbot"; // Added SupportChatbot import
import ChatbotContext, { ChatbotProvider } from '../components/support/ChatbotContext';
import {
  LayoutDashboard,
  Calendar,
  Users,
  Settings,
  Palette,
  BarChart2,
  Mail,
  Shield,
  ClipboardCheck,
  ClipboardList,
  FileText,
  QrCode,
  CreditCard,
  Edit,
  LogOut,
  Smartphone,
  Ticket,
  Database,
  Megaphone,
  HeartHandshake,
  Wifi,
  UserPlus,
  CalendarClock,
  MessageCircle,
  Plane,
  Hash,
  BookUser,
  ClipboardPen,
  BookOpen,
  Route,
  Church,
  Heart,
  Zap,
  LifeBuoy,
  DollarSign,
  Sun,
  Moon,
  AtSign,
  Link as LinkIcon,
  Bot,
  Image,
  Video,
  File,
  Gift,
  Scan,
  Nfc,
  Handshake,
  ChevronsLeft,
  ChevronsRight,
  Star,
  Building,
  MessageSquare as MessageSquareIcon,
  Twitch,
  Youtube,
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
  Plus,
  Bell,
  UserCircle,
  Menu,
  X,
  Contact,
  Home,
  HelpingHand,
  PersonStanding,
  CheckSquare,
  Globe,
  Sparkles,
  Group,
  StepForward,
  Tv,
  Radio,
  Briefcase,
  MapPin,
  ClipboardSignature,
  Atom,
  Presentation,
  Wallet,
  Link2,
  Send, // Added Send icon
  Layers, // Added for Connect
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
  SidebarFooter
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";

const HeroOSLogo = () => (
    <img 
        src="/src/assets/heroos-logo.png" 
        alt="HeroOS Logo" 
        className="w-10 h-10 object-contain"
        onError={(e) => {
            // Fallback to SVG if image fails to load
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'block';
        }}
    />
);

const HeroOSLogoFallback = () => (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" style={{display: 'none'}}>
        <defs>
            <linearGradient id="logoGradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill="url(#logoGradient)" />
        <path d="M12 12V28H16V21H24V28H28V12H12Z" fill="white" />
    </svg>
);

// Custom TikTok Icon to match lucide-react style
const TiktokIcon = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M21 7.5a4.5 4.5 0 0 1-4.5 4.5H12v6.5a2.5 2.5 0 0 0 5 0V16" />
    <path d="M12 7.5a4.5 4.5 0 0 1-4.5 4.5H3" />
  </svg>
);


const socialIcons = {
    facebook: Facebook,
    instagram: Instagram,
    twitter: Twitter,
    youtube: Youtube,
    linkedin: Linkedin,
    tiktok: TiktokIcon,
    twitch: Twitch,
};


const churchNavigationItems = [
// Core
{ title: "Dashboard", url: createPageUrl("Dashboard"), icon: LayoutDashboard, section: "core" },
{ title: "AI Studio", url: createPageUrl("AIStudio"), icon: Bot, section: "core" },
{ title: "AI Assistant", url: createPageUrl("AIAssistant"), icon: Sparkles, section: "core" },
{ title: "AI Content Generator", url: createPageUrl("AIContentGenerator"), icon: Atom, section: "core" },
{ title: "Automations", url: createPageUrl("Automations"), icon: Zap, section: "core" },

// People
{ title: "Team Management", url: createPageUrl("TeamManagement"), icon: Users, section: "people" },
{ title: "Members Database", url: createPageUrl("Members"), icon: BookUser, section: "people" },
{ title: "Volunteer Management", url: createPageUrl("VolunteerInterest"), icon: HeartHandshake, section: "people" },
{ title: "User Permissions", url: createPageUrl("UserManagement"), icon: Shield, section: "people" },

// Ministry & Discipleship
{ title: "Next Steps Tracker", url: createPageUrl("NextStepsTracker"), icon: Route, section: "ministry" },
{ title: "Bible Reading Plans", url: createPageUrl("BibleReadingTracker"), icon: BookOpen, section: "ministry" },
{ title: "Prayer Requests", url: createPageUrl("PrayerRequests"), icon: Heart, section: "ministry" },
{ title: "Small Groups", url: createPageUrl("SmallGroups"), icon: UserPlus, section: "ministry" },
{ title: "Baptism Management", url: createPageUrl("Baptism"), icon: Church, section: "ministry" },
{ title: "Ministries", url: createPageUrl("Ministries"), icon: Users, section: "ministry" },
{ title: "Flows", url: createPageUrl("Flows"), icon: ClipboardList, section: "ministry" },

// Visitors
{ title: "Visitor Directory", url: createPageUrl("Visits"), icon: Calendar, section: "visitors" },
{ title: "Check-in Station", url: createPageUrl("CheckIn"), icon: ClipboardCheck, section: "visitors" },
{ title: "Kids Check-in", url: createPageUrl("KidsCheckInManagement"), icon: Users, section: "visitors" },

// Events & Camps
{ title: "Events & Registration", url: createPageUrl("Events"), icon: Ticket, section: "events" },
{ title: "Camps & Missions", url: createPageUrl("CampsAndMissions"), icon: Plane, section: "events" },
{ title: "Camp & Mission Registrations", url: createPageUrl("CampRegistrations"), icon: ClipboardList, section: "events" },

// Communications
{ title: "Visitor Communication", url: createPageUrl("Communications"), icon: Mail, section: "communications" },
{ title: "Follow-up Campaigns", url: createPageUrl("FollowUp"), icon: Mail, section: "communications" },
{ title: "Bulk SMS / MMS", url: createPageUrl("BulkSMS"), icon: MessageCircle, section: "communications" },
{ title: "Single Send", url: createPageUrl("SingleCommunication"), icon: Send, section: "communications" },
{ title: "Email Settings", url: createPageUrl("EmailSettings"), icon: AtSign, section: "communications" },
{ title: "HeroText Settings", url: createPageUrl("SMSCampaigns"), icon: Settings, section: "communications" },
{ title: "Social Media Manager", url: createPageUrl("SocialMediaScheduler"), icon: Hash, section: "communications" },

// Online Presence
{ title: "Plan Your Visit", url: createPageUrl("PlanYourVisit"), icon: Route, section: "online" },
{ title: "Digital Connection Card", url: createPageUrl("ConnectionCard"), icon: QrCode, section: "online" },
{ title: "Link In Bio and NFC Pages", url: createPageUrl("BioLinkPages"), icon: LinkIcon, section: "online" },
{ title: "Physical Tags (NFC)", url: createPageUrl("PhysicalTags"), icon: Nfc, section: "online" },
{ title: "AR Marketing", url: createPageUrl("ARExperiences"), icon: Scan, section: "online" },
{ title: "Announcement Bar", url: createPageUrl("AnnouncementBar"), icon: Megaphone, section: "online" },
{ title: "Guest WiFi Splash Page", url: createPageUrl("WiFiSplashConfig"), icon: Wifi, section: "online" },
{ title: "Live Stream Tools", url: createPageUrl("LiveStreamTools"), icon: Video, section: "online" },
{ title: "Reputation Management", url: createPageUrl("Reputation"), icon: Star, section: "online" },
{ title: "Connection Button", url: createPageUrl("ConnectionButtonSettings"), icon: MessageSquareIcon, section: "online" },
{ title: "HeroChat", url: createPageUrl("ChatbotSettings"), icon: Bot, section: "online" },
{ title: "Chatbot Training", url: createPageUrl("ChatbotTraining"), icon: Presentation, section: "online" },
{ title: "Chatbot Analytics", url: createPageUrl("ChatbotAnalytics"), icon: BarChart2, section: "online" },
{ title: "Info Cards", url: createPageUrl("InfoCards"), icon: FileText, section: "online" },
{ title: "Church Calendar", url: createPageUrl("ChurchCalendar"), icon: Calendar, section: "online" },

// Services
{ title: "Service Planning", url: createPageUrl("ServicePlanning"), icon: ClipboardPen, section: "services" },
{ title: "Leadership Scheduling", url: createPageUrl("PastorScheduling"), icon: CalendarClock, section: "services" },

// Media
{ title: "Media Library", url: createPageUrl("MediaLibrary"), icon: Image, section: "media" },

// Engagement
{ title: "Polls & Quizzes", url: createPageUrl("PollsQuizzes"), icon: CheckSquare, section: "engagement" },
{ title: "Surveys", url: createPageUrl("Surveys"), icon: ClipboardCheck, section: "engagement" },

// Giving
{ title: "Giving & Donations", url: createPageUrl("Giving"), icon: DollarSign, section: "giving" },
{ title: "Pledge Management", url: createPageUrl("PledgeManagement"), icon: Wallet, section: "giving" },
{ title: "Giving Campaigns", url: createPageUrl("GivingCampaigns"), icon: Megaphone, section: "giving" },
{ title: "Sponsorship & Partnership Proposal", url: createPageUrl("SponsorshipProposal"), icon: Handshake, section: "giving" },

// Analytics & Reports
{ title: "Analytics", url: createPageUrl("Analytics"), icon: BarChart2, section: "analytics" },
{ title: "Attendance Tracker", url: createPageUrl("Attendance"), icon: Users, section: "analytics" },
{ title: "Website Analyzer", url: createPageUrl("WebsiteAnalyzer"), icon: BarChart2, section: "analytics" },

// Platform Admin
{ title: "Platform Admin", url: createPageUrl("PlatformAdmin"), icon: Shield, section: "admin", adminOnly: true },
{ title: "Clients", url: createPageUrl("Clients"), icon: Database, section: "admin", adminOnly: true },
{ title: "Admin", url: createPageUrl("Admin"), icon: Shield, section: "admin", adminOnly: true },

// Settings
{ title: "Church Branding", url: createPageUrl("ChurchBranding"), icon: Palette, section: "settings" },
{ title: "Campuses", url: createPageUrl("Campuses"), icon: Building, section: "settings" },
{ title: "Agent Settings", url: createPageUrl("AgentSettings"), icon: Settings, section: "settings" },
{ title: "Email Templates", url: createPageUrl("Templates"), icon: Mail, section: "settings" },
{ title: "Integrations", url: createPageUrl("Integrations"), icon: Zap, section: "settings" },
{ title: "Payment Settings", url: createPageUrl("PaymentSettings"), icon: CreditCard, section: "settings" },
{ title: "Billing & Subscription", url: createPageUrl("BillingSubscription"), icon: CreditCard, section: "settings" },
{ title: "Connect Demo", url: createPageUrl("ConnectDashboard"), icon: Layers, section: "settings", adminOnly: true },
];

const adminNavigationItems = [];


const publicPages = [
  'KidsCheckIn',
  'PublicCheckIn',
  'PublicConnectionCard',
  'PublicEventRegistration',
  'PublicPrayerRequestForm',
  'PublicPrayerWall',
  'WiFiSplash',
  'PublicSmallGroupFinder',
  'PublicBaptismSignUp',
  'PublicMeetingScheduler',
  'CampRegistrationDemo',
  'PublicVolunteerInterest',
  'PublicNextStepsPathway',
  'PublicGiving',
  'PublicGivingEmbed',
  'TextToGiveRegister',
  'TextToGiveSuccess',
  'TextToGiveCancel',
  'PublicBioLink',
  'PublicFlow',
  'Landing',
  'Widget',
  'ConnectionButtonWidget',
  'KioskDisplay',
  'NFCConnectionCard',
  'GHL_IntegrationPage',
  'StaffMobile',
  'PublicARViewer',
  'PublicBibleReadingPlan',
  'Onboarding',
  'PublicPlanYourVisit', // FIX: Add PublicPlanYourVisit to the list
  'ChatbotHost',
  'HeroTextSales',
  'HeroTextOnboarding',
  'PublicLiveStream',
  'PublicCalendar',
  'ConnectionCardScanner',
  'SetupWizard',
  'PublicPledgeForm',
  'PublicGivingCampaignPage',
  'Storefront',
  'Success',
  'Cancel'
];

const AppContext = React.createContext(null);

export const useAppContext = () => useContext(AppContext);


export default function Layout({ children, currentPageName }) {
  const [user, setUser] = useState(null);
  const [client, setClient] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const location = useLocation();

  const isPublicPage = publicPages.includes(currentPageName);

  useEffect(() => {
    // This script injection is for a GLOBAL third-party chatbot. 
    // The widget-specific one will be handled by the widget page itself.
    // Kept for backward compatibility or other use cases if a client has it set.
    if (currentPageName === 'ConnectionButtonWidget') {
      // Ensure any previously injected global script is removed if we navigate to this page
      const existingScript = document.getElementById('third-party-chatbot-script');
      if (existingScript) {
        existingScript.remove();
      }
      return; // Do not inject the global script for this specific page
    }

    if (client && client.third_party_chatbot_script) {
        const scriptId = 'third-party-chatbot-script';
        
        // Prevent re-injection
        if (document.getElementById(scriptId)) {
            return;
        }

        const scriptContent = client.third_party_chatbot_script;
        
        // Use DOMParser to safely parse the script string
        const parser = new DOMParser();
        const doc = parser.parseFromString(scriptContent, 'text/html');
        const scriptNode = doc.querySelector('script'); // Find the first script tag

        if (scriptNode) {
             const newScriptTag = document.createElement('script');
             newScriptTag.id = scriptId;
             
             // Copy attributes from the parsed script
             for (const attr of scriptNode.attributes) {
                 newScriptTag.setAttribute(attr.name, attr.value);
             }
             
             // Copy inner content for inline scripts
             if (scriptNode.innerHTML) {
                 newScriptTag.innerHTML = scriptNode.innerHTML;
             }

             document.body.appendChild(newScriptTag);

             return () => {
                 const existingScript = document.getElementById(scriptId);
                 if (existingScript) {
                     // Using .remove() is safer as it doesn't throw an error if the node is already detached.
                     existingScript.remove();
                 }
             };
        }
    }
  }, [client, currentPageName]);

  useEffect(() => {
    // This effect orchestrates the entire initial data loading sequence for the app.
    // It runs whenever the user navigates to a new page (location.pathname changes).
    
    const handleCustomDomain = async (currentHostname) => {
      const hostname = currentHostname; // Use the passed hostname
      const knownAppDomains = ['localhost', '127.0.0.1'];
      const baseDomain = 'heroos.hero.church'; 

      if (knownAppDomains.includes(hostname) || hostname.endsWith(`.${baseDomain}`) || hostname === baseDomain) {
        return false; // Not a custom domain, proceed with normal loading
      }

      try {
        const [matchingPlans, matchingBioLinks, matchingEvents] = await Promise.all([
          BibleReadingPlan.filter({ custom_domain: hostname }),
          BioLinkPage.filter({ custom_domain: hostname }),
          Event.filter({ custom_domain: hostname })
        ]);

        if (matchingPlans.length > 0) {
          window.location.href = createPageUrl(`PublicBibleReadingPlan?id=${matchingPlans[0].id}`);
          return true;
        }

        if (matchingBioLinks.length > 0) {
          window.location.href = createPageUrl(`PublicBioLink?slug=${matchingBioLinks[0].slug}`);
          return true;
        }

        if (matchingEvents.length > 0) {
          window.location.href = createPageUrl(`PublicEventRegistration?id=${matchingEvents[0].id}`);
          return true;
        }

      } catch (error) {
        console.error("Custom domain check failed:", error);
      }
      return false;
    };
    
    const initialize = async () => {
        setIsLoading(true);
        try {
            // Create demo user and client data without authentication
            const demoUser = {
                id: 'demo-user',
                name: 'Demo User',
                email: 'demo@church.com',
                client_id: 'demo-client',
                sidebar_collapsed: false
            };
            
            const demoClient = {
                id: 'demo-client',
                name: 'Demo Church',
                setup_completed: true,
                church_name: 'Demo Church Community',
                branding: {
                    logo_url: null
                }
            };
            
            setUser(demoUser);
            setClient(demoClient);
            setSidebarCollapsed(false);
            
            // Handle custom domain logic for public pages
            if (isPublicPage) {
                await handleCustomDomain(window.location.hostname);
            }
        } catch (e) {
            console.error('Layout initialization error:', e);
            // Set demo data on error
            setUser({
                id: 'demo-user',
                name: 'Demo User',
                email: 'demo@church.com',
                client_id: 'demo-client',
                sidebar_collapsed: false
            });
            setClient({
                id: 'demo-client',
                name: 'Demo Church',
                setup_completed: true
            });
        } finally {
            setIsLoading(false);
        }
    };

    initialize();
    
  }, [location.pathname, isPublicPage, currentPageName]);

  // Show a loading spinner while the initial checks (custom domain, user/client fetch) are in progress
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // If it's a public page and loading is complete, render only the children and chatbot.
  // Sidebar and other private UI elements are skipped.
  if (isPublicPage) {
    return (
      <ChatbotProvider client={null}>
        <div className="bg-slate-50 min-h-screen">
          {children}
          {currentPageName !== 'ConnectionButtonWidget' && currentPageName !== 'PublicPlanYourVisit' && <IntegratedChatbot isPublicPage={true} />}
        </div>
        <Toaster />
      </ChatbotProvider>
    );
  }

  // From this point, we know it's a private page and loading is complete.
  // If `user` is still null, it implies an an unexpected state (should have redirected earlier if auth failed,
  // or user data is still being processed after a potential redirect).
  // This serves as a fallback to prevent rendering private UI without a user.
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const handleLogout = async () => {
    await User.logout();
    window.location.href = '/'; // Redirect to home page after logout
  };

  const handleToggleSidebar = async () => {
    const newCollapsedState = !isSidebarCollapsed;
    setSidebarCollapsed(newCollapsedState);
    try {
        await User.updateMyUserData({ sidebar_collapsed: newCollapsedState });
    } catch (e) {
        console.error("Failed to save sidebar preference:", e);
    }
  };

  const getVisibleNavItems = () => {
    if (!user) return [];

    let filteredItems = churchNavigationItems;

    // Filter out admin-only items if the user is not an admin
    if (user.role !== 'admin') {
      filteredItems = filteredItems.filter((item) => !item.adminOnly);
    }
    
    // Filter based on client settings if available
    if (client && client.enabled_tools && client.enabled_tools.length > 0) {
      const coreTools = ["Dashboard", "AI Studio", "Automations", "AI Assistant", "AI Content Generator"]; // Include new AI tools
      filteredItems = filteredItems.filter(item => coreTools.includes(item.title) || client.enabled_tools.includes(item.title));
    }


    // Apply client-specific visibility rules
    filteredItems = filteredItems.filter((item) => {
      // "Billing & Subscription" is only shown if client data is available
      if (item.title === "Billing & Subscription") {
        return client !== null;
      }
      return true; // Keep other items by default
    });

    return filteredItems;
  };

  const visibleNavItems = getVisibleNavItems();

  // Determine the active section for sidebar accordion
  const activeItem = visibleNavItems.find((item) => location.pathname.startsWith(item.url));
  const activeSectionKey = activeItem ? activeItem.section : 'core';

  // Define sidebar sections and their labels
  const navSections = [
  { key: 'people', label: 'People' },
  { key: 'ministry', label: 'Ministry & Discipleship' },
  { key: 'visitors', label: 'Visitors & Check-in' },
  { key: 'events', label: 'Events & Camps' },
  { key: 'communications', label: 'Communications' },
  { key: 'online', label: 'Online Presence' },
  { key: 'media', label: 'Media' },
  { key: 'engagement', label: 'Engagement' },
  { key: 'services', label: 'Services' },
  { key: 'giving', label: 'Giving' },
  { key: 'analytics', label: 'Analytics & Reports' },
  { key: 'settings', label: 'Church Settings' },
  { key: 'admin', label: 'Platform Admin' }];


  return (
    <SidebarProvider>
      <ChatbotProvider client={client}>
      <AppContext.Provider value={{ user, client, isSidebarCollapsed, setSidebarCollapsed }}>
      <div className="min-h-screen flex w-full bg-white">
        <Sidebar className={`border-r bg-white transition-all duration-300 ${isSidebarCollapsed ? 'w-20' : 'w-72'}`}>
          <SidebarHeader className="p-4 border-b">
              {/* HeroOS Logo above everything */}
              <div className="flex items-center justify-center mb-3">
                <HeroOSLogo />
                <HeroOSLogoFallback />
              </div>
              
              {/* Navigation title below logo */}
              <div className="flex items-center gap-3">
                {!isSidebarCollapsed && (
                  <div className="text-center w-full">
                    <h2 className="font-bold text-lg text-gray-900">heroOS</h2>
                    {client && <p className="text-xs text-gray-500">{client.name}</p>}
                  </div>
                )}
              </div>
          </SidebarHeader>

          <SidebarContent className="p-2 flex-1">
            <SidebarMenu>
                {/* Top-level, non-collapsible items (e.e., Dashboard, AI Studio, Automations) */}
                {visibleNavItems
                    .filter((item) => item.section === 'core')
                    .map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton asChild className={`w-full justify-start text-sm font-medium ${location.pathname.startsWith(item.url) ? 'font-semibold text-blue-800 bg-blue-50' : 'hover:bg-blue-50'} ${isSidebarCollapsed ? 'justify-center' : ''}`}>
                        <Link to={item.url} className="flex items-center gap-3 px-3 py-2 text-gray-700">
                            <item.icon className="w-5 h-5" />
                            {!isSidebarCollapsed && <span>{item.title}</span>}
                        </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    ))}

                {/* Separator between core items and accordion sections */}
                <div className="my-2 border-t border-gray-200 -mx-2"></div>

              {/* Accordion for collapsible navigation sections */}
              <Accordion type="single" collapsible className="w-full" defaultValue={activeSectionKey === 'core' ? null : activeSectionKey}>
                {navSections.map((section) => {
                  const sectionItems = visibleNavItems.filter((item) => item.section === section.key);
                  // Only render accordion item if there are visible items in the section
                  if (sectionItems.length === 0) return null;

                  // FIX: Assign icon to a capitalized variable for JSX
                  const SectionIcon = sectionItems[0].icon;

                  return (
                    <AccordionItem value={section.key} key={section.key} className="border-none">
                      <AccordionTrigger className={`text-xs font-semibold text-gray-500 uppercase tracking-wider hover:no-underline hover:bg-gray-50 rounded-md px-3 py-2 ${isSidebarCollapsed ? 'justify-center' : ''}`}>
                        {isSidebarCollapsed ? <SectionIcon className="w-5 h-5"/> : section.label}
                      </AccordionTrigger>
                      <AccordionContent className="pt-1">
                          {sectionItems.map((item) =>
                        <SidebarMenuItem key={item.title}>
                              <SidebarMenuButton asChild className={`w-full justify-start text-sm font-medium ${location.pathname.startsWith(item.url) ? 'font-semibold text-blue-800 bg-blue-50' : 'hover:bg-blue-50'} ${isSidebarCollapsed ? 'justify-center' : ''}`}>
                                <Link to={item.url} className="flex items-center gap-3 px-3 py-2 text-gray-700">
                                  <item.icon className="w-5 h-5" />
                                  {!isSidebarCollapsed && <span className="flex-grow">{item.title}</span>}
                                   {!isSidebarCollapsed && item.comingSoon && <Badge variant="outline">Soon</Badge>}
                                </Link>
                              </SidebarMenuButton>
                            </SidebarMenuItem>
                        )}
                        </AccordionContent>
                    </AccordionItem>);

                })}
              </Accordion>
            </SidebarMenu>
          </SidebarContent>

          <SidebarFooter className="p-4 border-t">
              <SidebarMenu className="mb-4">
                <SidebarMenuItem>
                    <SidebarMenuButton asChild className={`w-full justify-start text-sm font-medium hover:bg-blue-50 ${isSidebarCollapsed ? 'justify-center' : ''}`}>
                    <Link to={createPageUrl('HelpCenter')} className="flex items-center gap-3 px-3 py-2 text-gray-700">
                        <LifeBuoy className="w-5 h-5" />
                        {!isSidebarCollapsed && <span>Help Center</span>}
                    </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                    <SidebarMenuButton asChild className={`w-full justify-start text-sm font-medium hover:bg-blue-50 ${isSidebarCollapsed ? 'justify-center' : ''}`}>
                    <Link to={createPageUrl('Feedback')} className="flex items-center gap-3 px-3 py-2 text-gray-700">
                        <MessageSquareIcon className="w-5 h-5" />
                        {!isSidebarCollapsed && <span>Give Feedback</span>}
                    </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
              {/* Display user's name and email */}
              {!isSidebarCollapsed && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-900 truncate">{user.full_name}</p>
                  <p className="text-xs text-gray-500 truncate">{user.email}</p>
                </div>
              )}
              {/* Sign Out and Collapse button */}
              <div className={`flex items-center ${isSidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
                <Button variant="ghost" onClick={handleLogout} className={`flex-1 justify-start gap-3 p-3 text-gray-600 hover:bg-gray-100 ${isSidebarCollapsed ? 'hidden' : ''}`}>
                    <LogOut className="w-5 h-5" />
                    <span>Sign Out</span>
                </Button>
                 <Button variant="ghost" onClick={handleToggleSidebar} size="icon" className="text-gray-600">
                    {isSidebarCollapsed ? <ChevronsRight className="w-5 h-5" /> : <ChevronsLeft className="w-5 h-5" />}
                </Button>
              </div>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col">
          {/* Header for mobile view, includes sidebar trigger and current page name */}
          <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b px-6 py-3 flex items-center justify-between md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0">
                {/* Re-render the sidebar content inside the sheet for mobile */}
                <Sidebar className="w-full border-r-0">
                  <SidebarHeader className="p-4 border-b">
                    <div className="flex items-center justify-center mb-3">
                      <HeroOSLogo />
                      <HeroOSLogoFallback />
                    </div>
                    <div className="text-center w-full">
                      <h2 className="font-bold text-lg text-gray-900">heroOS</h2>
                      {client && <p className="text-xs text-gray-500">{client.name}</p>}
                    </div>
                  </SidebarHeader>
                  <SidebarContent className="p-2 flex-1">
                    <SidebarMenu>
                      {/* Core items for mobile */}
                      {visibleNavItems
                          .filter((item) => item.section === 'core')
                          .map((item) => (
                          <SidebarMenuItem key={item.title}>
                              <SidebarMenuButton asChild className="w-full justify-start text-sm font-medium">
                                <Link to={item.url} className="flex items-center gap-3 px-3 py-2 text-gray-700">
                                    <item.icon className="w-5 h-5" />
                                    <span>{item.title}</span>
                                </Link>
                              </SidebarMenuButton>
                          </SidebarMenuItem>
                          ))}
                      <div className="my-2 border-t border-gray-200 -mx-2"></div>
                      <Accordion type="single" collapsible className="w-full" defaultValue={activeSectionKey === 'core' ? null : activeSectionKey}>
                        {navSections.map((section) => {
                          const sectionItems = visibleNavItems.filter((item) => item.section === section.key);
                          if (sectionItems.length === 0) return null;
                          const SectionIcon = sectionItems[0].icon;
                          return (
                            <AccordionItem value={section.key} key={section.key} className="border-none">
                              <AccordionTrigger className="text-xs font-semibold text-gray-500 uppercase tracking-wider hover:no-underline hover:bg-gray-50 rounded-md px-3 py-2">
                                {section.label}
                              </AccordionTrigger>
                              <AccordionContent className="pt-1">
                                {sectionItems.map((item) =>
                                  <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton asChild className="w-full justify-start text-sm font-medium">
                                      <Link to={item.url} className="flex items-center gap-3 px-3 py-2 text-gray-700">
                                        <item.icon className="w-5 h-5" />
                                        <span className="flex-grow">{item.title}</span>
                                        {item.comingSoon && <Badge variant="outline">Soon</Badge>}
                                      </Link>
                                    </SidebarMenuButton>
                                  </SidebarMenuItem>
                                )}
                              </AccordionContent>
                            </AccordionItem>
                          );
                        })}
                      </Accordion>
                    </SidebarMenu>
                  </SidebarContent>
                  <SidebarFooter className="p-4 border-t">
                    <SidebarMenu className="mb-4">
                      <SidebarMenuItem>
                        <SidebarMenuButton asChild className="w-full justify-start text-sm font-medium hover:bg-blue-50">
                          <Link to={createPageUrl('HelpCenter')} className="flex items-center gap-3 px-3 py-2 text-gray-700">
                            <LifeBuoy className="w-5 h-5" />
                            <span>Help Center</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                        <SidebarMenuButton asChild className="w-full justify-start text-sm font-medium hover:bg-blue-50">
                          <Link to={createPageUrl('Feedback')} className="flex items-center gap-3 px-3 py-2 text-gray-700">
                            <MessageSquareIcon className="w-5 h-5" />
                            <span>Give Feedback</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    </SidebarMenu>
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-900 truncate">{user.full_name}</p>
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
                    </div>
                    <Button variant="ghost" onClick={handleLogout} className="w-full justify-start gap-3 p-3 text-gray-600 hover:bg-gray-100">
                      <LogOut className="w-5 h-5" />
                      <span>Sign Out</span>
                    </Button>
                  </SidebarFooter>
                </Sidebar>
              </SheetContent>
            </Sheet>
            <h1 className="text-lg font-bold text-gray-900">{currentPageName || 'heroOS'}</h1>
            {/* User dropdown for mobile header - Placeholder, can be implemented with DropdownMenu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <UserCircle className="h-6 w-6" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{user.full_name}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>Log out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>
          {/* Main content area */}
          <div
            className={`flex-1 overflow-auto p-6 bg-slate-50`}
          >
             {children}
          </div>
        </main>
      </div>
      {/* Support chatbot for authenticated users */}
      <SupportChatbot />
      </AppContext.Provider>
      </ChatbotProvider>
      <Toaster />
    </SidebarProvider>);

}

