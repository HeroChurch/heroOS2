import Layout from "./Layout.jsx";

import Dashboard from "./Dashboard";

import Visits from "./Visits";

import Clients from "./Clients";

import Analytics from "./Analytics";

import Customization from "./Customization";

import Communications from "./Communications";

import Admin from "./Admin";

import CheckIn from "./CheckIn";

import FollowUp from "./FollowUp";

import Templates from "./Templates";

import ConnectionCard from "./ConnectionCard";

import Ministries from "./Ministries";

import ChurchBranding from "./ChurchBranding";

import KioskDisplay from "./KioskDisplay";

import PublicCheckIn from "./PublicCheckIn";

import KidsCheckIn from "./KidsCheckIn";

import KidsCheckInManagement from "./KidsCheckInManagement";

import UserManagement from "./UserManagement";

import BillingSubscription from "./BillingSubscription";

import Integrations from "./Integrations";

import Widget from "./Widget";

import Landing from "./Landing";

import WebsiteEditor from "./WebsiteEditor";

import BulkCommunications from "./BulkCommunications";

import StaffMobile from "./StaffMobile";

import Events from "./Events";

import PaymentSettings from "./PaymentSettings";

import PublicEventRegistration from "./PublicEventRegistration";

import VisitorDatabase from "./VisitorDatabase";

import BulkSMS from "./BulkSMS";

import AnnouncementBar from "./AnnouncementBar";

import PrayerRequests from "./PrayerRequests";

import PublicPrayerRequestForm from "./PublicPrayerRequestForm";

import PublicPrayerWall from "./PublicPrayerWall";

import WiFiSplashConfig from "./WiFiSplashConfig";

import WiFiSplash from "./WiFiSplash";

import SmallGroups from "./SmallGroups";

import PublicSmallGroupFinder from "./PublicSmallGroupFinder";

import Baptism from "./Baptism";

import PublicBaptismSignUp from "./PublicBaptismSignUp";

import PastorScheduling from "./PastorScheduling";

import PublicMeetingScheduler from "./PublicMeetingScheduler";

import LiveStreamChat from "./LiveStreamChat";

import ServicePlanning from "./ServicePlanning";

import TeamManagement from "./TeamManagement";

import CampsAndMissions from "./CampsAndMissions";

import CampRegistrationDemo from "./CampRegistrationDemo";

import CampRegistrations from "./CampRegistrations";

import NFCConnectionCard from "./NFCConnectionCard";

import VolunteerInterest from "./VolunteerInterest";

import PublicVolunteerInterest from "./PublicVolunteerInterest";

import SocialMediaScheduler from "./SocialMediaScheduler";

import Members from "./Members";

import BibleReadingTracker from "./BibleReadingTracker";

import NextStepsTracker from "./NextStepsTracker";

import HelpCenter from "./HelpCenter";

import HelpArticle from "./HelpArticle";

import Giving from "./Giving";

import PublicGiving from "./PublicGiving";

import PublicGivingEmbed from "./PublicGivingEmbed";

import TextToGiveRegister from "./TextToGiveRegister";

import TextToGiveSuccess from "./TextToGiveSuccess";

import TextToGiveCancel from "./TextToGiveCancel";

import GHL_Integration from "./GHL_Integration";

import SetupWizard from "./SetupWizard";

import PublicBibleReadingPlan from "./PublicBibleReadingPlan";

import PublicNextStepsPathway from "./PublicNextStepsPathway";

import WebsiteAnalyzer from "./WebsiteAnalyzer";

import Automations from "./Automations";

import AutomationBuilder from "./AutomationBuilder";

import MediaLibrary from "./MediaLibrary";

import Attendance from "./Attendance";

import PlatformCustomization from "./PlatformCustomization";

import AIStudio from "./AIStudio";

import SponsorshipProposal from "./SponsorshipProposal";

import ARExperiences from "./ARExperiences";

import PublicARViewer from "./PublicARViewer";

import PhysicalTags from "./PhysicalTags";

import BioLinkPages from "./BioLinkPages";

import BioLinkEditor from "./BioLinkEditor";

import PublicBioLink from "./PublicBioLink";

import Onboarding from "./Onboarding";

import AgentCustomization from "./AgentCustomization";

import ConnectionButtonWidget from "./ConnectionButtonWidget";

import PublicConnectionWidget from "./PublicConnectionWidget";

import ChatbotHost from "./ChatbotHost";

import PublicPlanYourVisit from "./PublicPlanYourVisit";

import SMSCampaigns from "./SMSCampaigns";

import InfoCards from "./InfoCards";

import PublicInfoCard from "./PublicInfoCard";

import PublicConnectionCard from "./PublicConnectionCard";

import Reputation from "./Reputation";

import Campuses from "./Campuses";

import Feedback from "./Feedback";

import HeroTextOnboarding from "./HeroTextOnboarding";

import Flows from "./Flows";

import FlowBuilder from "./FlowBuilder";

import PublicFlow from "./PublicFlow";

import FlowSubmissions from "./FlowSubmissions";

import LiveStreamTools from "./LiveStreamTools";

import PublicLiveStream from "./PublicLiveStream";

import PublicCalendar from "./PublicCalendar";

import ConnectionCardScanner from "./ConnectionCardScanner";

import SingleCommunication from "./SingleCommunication";

import EmailSettings from "./EmailSettings";

import AutomationTemplates from "./AutomationTemplates";

import ChurchCalendar from "./ChurchCalendar";

import ChatbotSettings from "./ChatbotSettings";

import AIAssistant from "./AIAssistant";

import AIContentGenerator from "./AIContentGenerator";

import AgentSettings from "./AgentSettings";

import ConnectDashboard from "./ConnectDashboard";

import ProductManager from "./ProductManager";

import Storefront from "./Storefront";

import Success from "./Success";

import Cancel from "./Cancel";

import ConnectionButtonSettings from "./ConnectionButtonSettings";

import ChatbotTraining from "./ChatbotTraining";

import PollsQuizzes from "./PollsQuizzes";

import Surveys from "./Surveys";

import ChatbotAnalytics from "./ChatbotAnalytics";

import PlanYourVisit from "./PlanYourVisit";

import { BrowserRouter as Router, Route, Routes, useLocation, Navigate } from 'react-router-dom';

const PAGES = {
    
    Dashboard: Dashboard,
    
    Visits: Visits,
    
    Clients: Clients,
    
    Analytics: Analytics,
    
    Customization: Customization,
    
    Communications: Communications,
    
    Admin: Admin,
    
    CheckIn: CheckIn,
    
    FollowUp: FollowUp,
    
    Templates: Templates,
    
    ConnectionCard: ConnectionCard,
    
    Ministries: Ministries,
    
    ChurchBranding: ChurchBranding,
    
    KioskDisplay: KioskDisplay,
    
    PublicCheckIn: PublicCheckIn,
    
    KidsCheckIn: KidsCheckIn,
    
    KidsCheckInManagement: KidsCheckInManagement,
    
    UserManagement: UserManagement,
    
    BillingSubscription: BillingSubscription,
    
    Integrations: Integrations,
    
    Widget: Widget,
    
    Landing: Landing,
    
    WebsiteEditor: WebsiteEditor,
    
    BulkCommunications: BulkCommunications,
    
    StaffMobile: StaffMobile,
    
    Events: Events,
    
    PaymentSettings: PaymentSettings,
    
    PublicEventRegistration: PublicEventRegistration,
    
    VisitorDatabase: VisitorDatabase,
    
    BulkSMS: BulkSMS,
    
    AnnouncementBar: AnnouncementBar,
    
    PrayerRequests: PrayerRequests,
    
    PublicPrayerRequestForm: PublicPrayerRequestForm,
    
    PublicPrayerWall: PublicPrayerWall,
    
    WiFiSplashConfig: WiFiSplashConfig,
    
    WiFiSplash: WiFiSplash,
    
    SmallGroups: SmallGroups,
    
    PublicSmallGroupFinder: PublicSmallGroupFinder,
    
    Baptism: Baptism,
    
    PublicBaptismSignUp: PublicBaptismSignUp,
    
    PublicMeetingScheduler: PublicMeetingScheduler,
    
    LiveStreamChat: LiveStreamChat,
    
    ServicePlanning: ServicePlanning,
    
    TeamManagement: TeamManagement,
    
    CampsAndMissions: CampsAndMissions,
    
    CampRegistrationDemo: CampRegistrationDemo,
    
    CampRegistrations: CampRegistrations,
    
    NFCConnectionCard: NFCConnectionCard,
    
    VolunteerInterest: VolunteerInterest,
    
    PublicVolunteerInterest: PublicVolunteerInterest,
    
    SocialMediaScheduler: SocialMediaScheduler,
    
    Members: Members,
    
    BibleReadingTracker: BibleReadingTracker,
    
    NextStepsTracker: NextStepsTracker,
    
    HelpCenter: HelpCenter,
    
    HelpArticle: HelpArticle,
    
    Giving: Giving,
    
    PublicGiving: PublicGiving,
    
    PublicGivingEmbed: PublicGivingEmbed,
    
    TextToGiveRegister: TextToGiveRegister,
    
    TextToGiveSuccess: TextToGiveSuccess,
    
    TextToGiveCancel: TextToGiveCancel,
    
    GHL_Integration: GHL_Integration,
    
    SetupWizard: SetupWizard,
    
    PublicBibleReadingPlan: PublicBibleReadingPlan,
    
    PublicNextStepsPathway: PublicNextStepsPathway,
    
    WebsiteAnalyzer: WebsiteAnalyzer,
    
    Automations: Automations,
    
    AutomationBuilder: AutomationBuilder,
    
    MediaLibrary: MediaLibrary,
    
    Attendance: Attendance,
    
    PlatformCustomization: PlatformCustomization,
    
    AIStudio: AIStudio,
    
    SponsorshipProposal: SponsorshipProposal,
    
    ARExperiences: ARExperiences,
    
    PublicARViewer: PublicARViewer,
    
    PhysicalTags: PhysicalTags,
    
    BioLinkPages: BioLinkPages,
    
    BioLinkEditor: BioLinkEditor,
    
    PublicBioLink: PublicBioLink,
    
    Onboarding: Onboarding,
    
    AgentCustomization: AgentCustomization,
    
    ConnectionButtonWidget: ConnectionButtonWidget,
    
    PublicConnectionWidget: PublicConnectionWidget,
    
    ChatbotHost: ChatbotHost,
    
    PublicPlanYourVisit: PublicPlanYourVisit,
    
    SMSCampaigns: SMSCampaigns,
    
    InfoCards: InfoCards,
    
    PublicInfoCard: PublicInfoCard,
    
    PublicConnectionCard: PublicConnectionCard,
    
    Reputation: Reputation,
    
    Campuses: Campuses,
    
    Feedback: Feedback,
    
    HeroTextOnboarding: HeroTextOnboarding,
    
    Flows: Flows,
    
    FlowBuilder: FlowBuilder,
    
    PublicFlow: PublicFlow,
    
    FlowSubmissions: FlowSubmissions,
    
    LiveStreamTools: LiveStreamTools,
    
    PublicLiveStream: PublicLiveStream,
    
    PublicCalendar: PublicCalendar,
    
    ConnectionCardScanner: ConnectionCardScanner,
    
    SingleCommunication: SingleCommunication,
    
    EmailSettings: EmailSettings,
    
    AutomationTemplates: AutomationTemplates,
    
    ChurchCalendar: ChurchCalendar,
    
    ChatbotSettings: ChatbotSettings,
    
    AIAssistant: AIAssistant,
    
    AIContentGenerator: AIContentGenerator,
    
    AgentSettings: AgentSettings,
    
    ConnectDashboard: ConnectDashboard,
    
    ProductManager: ProductManager,
    
    Storefront: Storefront,
    
    Success: Success,
    
    Cancel: Cancel,
    
    ConnectionButtonSettings: ConnectionButtonSettings,
    
    ChatbotTraining: ChatbotTraining,
    
    PollsQuizzes: PollsQuizzes,
    
    Surveys: Surveys,
    
    ChatbotAnalytics: ChatbotAnalytics,
    
    PlanYourVisit: PlanYourVisit,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Dashboard />} />
                
                
                <Route path="/Dashboard" element={<Dashboard />} />
                
                <Route path="/Visits" element={<Visits />} />
                
                <Route path="/Clients" element={<Clients />} />
                
                <Route path="/Analytics" element={<Analytics />} />
                
                <Route path="/Customization" element={<Customization />} />
                
                <Route path="/Communications" element={<Communications />} />
                
                <Route path="/Admin" element={<Admin />} />
                
                <Route path="/CheckIn" element={<CheckIn />} />
                
                <Route path="/FollowUp" element={<FollowUp />} />
                
                <Route path="/Templates" element={<Templates />} />
                
                <Route path="/ConnectionCard" element={<ConnectionCard />} />
                
                <Route path="/Ministries" element={<Ministries />} />
                
                <Route path="/ChurchBranding" element={<ChurchBranding />} />
                
                <Route path="/KioskDisplay" element={<KioskDisplay />} />
                
                <Route path="/PublicCheckIn" element={<PublicCheckIn />} />
                
                <Route path="/KidsCheckIn" element={<KidsCheckIn />} />
                
                <Route path="/KidsCheckInManagement" element={<KidsCheckInManagement />} />
                
                <Route path="/UserManagement" element={<UserManagement />} />
                
                <Route path="/BillingSubscription" element={<BillingSubscription />} />
                
                <Route path="/Integrations" element={<Integrations />} />
                
                <Route path="/Widget" element={<Widget />} />
                
                <Route path="/Landing" element={<Landing />} />
                
                <Route path="/WebsiteEditor" element={<WebsiteEditor />} />
                
                <Route path="/BulkCommunications" element={<BulkCommunications />} />
                
                <Route path="/StaffMobile" element={<StaffMobile />} />
                
                <Route path="/Events" element={<Events />} />
                
                <Route path="/PaymentSettings" element={<PaymentSettings />} />
                
                <Route path="/PublicEventRegistration" element={<PublicEventRegistration />} />
                
                <Route path="/VisitorDatabase" element={<VisitorDatabase />} />
                
                <Route path="/BulkSMS" element={<BulkSMS />} />
                
                <Route path="/AnnouncementBar" element={<AnnouncementBar />} />
                
                <Route path="/PrayerRequests" element={<PrayerRequests />} />
                
                <Route path="/PublicPrayerRequestForm" element={<PublicPrayerRequestForm />} />
                
                <Route path="/PublicPrayerWall" element={<PublicPrayerWall />} />
                
                <Route path="/WiFiSplashConfig" element={<WiFiSplashConfig />} />
                
                <Route path="/WiFiSplash" element={<WiFiSplash />} />
                
                <Route path="/SmallGroups" element={<SmallGroups />} />
                
                <Route path="/PublicSmallGroupFinder" element={<PublicSmallGroupFinder />} />
                
                <Route path="/Baptism" element={<Baptism />} />
                
                <Route path="/PublicBaptismSignUp" element={<PublicBaptismSignUp />} />
                
                <Route path="/PastorScheduling" element={<PastorScheduling />} />
                
                <Route path="/PublicMeetingScheduler" element={<PublicMeetingScheduler />} />
                
                <Route path="/LiveStreamChat" element={<LiveStreamChat />} />
                
                <Route path="/ServicePlanning" element={<ServicePlanning />} />
                
                <Route path="/TeamManagement" element={<TeamManagement />} />
                
                <Route path="/CampsAndMissions" element={<CampsAndMissions />} />
                
                <Route path="/CampRegistrationDemo" element={<CampRegistrationDemo />} />
                
                <Route path="/CampRegistrations" element={<CampRegistrations />} />
                
                <Route path="/NFCConnectionCard" element={<NFCConnectionCard />} />
                
                <Route path="/VolunteerInterest" element={<VolunteerInterest />} />
                
                <Route path="/PublicVolunteerInterest" element={<PublicVolunteerInterest />} />
                
                <Route path="/SocialMediaScheduler" element={<SocialMediaScheduler />} />
                
                <Route path="/Members" element={<Members />} />
                
                <Route path="/BibleReadingTracker" element={<BibleReadingTracker />} />
                
                <Route path="/NextStepsTracker" element={<NextStepsTracker />} />
                
                <Route path="/HelpCenter" element={<HelpCenter />} />
                
                <Route path="/HelpArticle" element={<HelpArticle />} />
                
                <Route path="/Giving" element={<Giving />} />
                
                <Route path="/PublicGiving" element={<PublicGiving />} />
                
                <Route path="/PublicGivingEmbed" element={<PublicGivingEmbed />} />
                
                <Route path="/TextToGiveRegister" element={<TextToGiveRegister />} />
                
                <Route path="/TextToGiveSuccess" element={<TextToGiveSuccess />} />
                
                <Route path="/TextToGiveCancel" element={<TextToGiveCancel />} />
                
                <Route path="/GHL_Integration" element={<GHL_Integration />} />
                
                <Route path="/SetupWizard" element={<SetupWizard />} />
                
                <Route path="/PublicBibleReadingPlan" element={<PublicBibleReadingPlan />} />
                
                <Route path="/PublicNextStepsPathway" element={<PublicNextStepsPathway />} />
                
                <Route path="/WebsiteAnalyzer" element={<WebsiteAnalyzer />} />
                
                <Route path="/Automations" element={<Automations />} />
                
                <Route path="/AutomationBuilder" element={<AutomationBuilder />} />
                
                <Route path="/MediaLibrary" element={<MediaLibrary />} />
                
                <Route path="/Attendance" element={<Attendance />} />
                
                <Route path="/PlatformCustomization" element={<PlatformCustomization />} />
                
                <Route path="/AIStudio" element={<AIStudio />} />
                
                <Route path="/SponsorshipProposal" element={<SponsorshipProposal />} />
                
                <Route path="/ARExperiences" element={<ARExperiences />} />
                
                <Route path="/PublicARViewer" element={<PublicARViewer />} />
                
                <Route path="/PhysicalTags" element={<PhysicalTags />} />
                
                <Route path="/BioLinkPages" element={<BioLinkPages />} />
                
                <Route path="/BioLinkEditor" element={<BioLinkEditor />} />
                
                <Route path="/PublicBioLink" element={<PublicBioLink />} />
                
                <Route path="/Onboarding" element={<Onboarding />} />
                
                <Route path="/AgentCustomization" element={<AgentCustomization />} />
                
                <Route path="/ConnectionButtonWidget" element={<ConnectionButtonWidget />} />
                
                <Route path="/PublicConnectionWidget" element={<PublicConnectionWidget />} />
                
                <Route path="/ChatbotHost" element={<ChatbotHost />} />
                
                <Route path="/PublicPlanYourVisit" element={<PublicPlanYourVisit />} />
                
                <Route path="/planyourvisit" element={<Navigate to={`/PublicPlanYourVisit${location.search}`} replace />} />
                
                <Route path="/SMSCampaigns" element={<SMSCampaigns />} />
                
                <Route path="/InfoCards" element={<InfoCards />} />
                
                <Route path="/PublicInfoCard" element={<PublicInfoCard />} />
                
                <Route path="/PublicConnectionCard" element={<PublicConnectionCard />} />
                
                <Route path="/Reputation" element={<Reputation />} />
                
                <Route path="/Campuses" element={<Campuses />} />
                
                <Route path="/Feedback" element={<Feedback />} />
                
                <Route path="/HeroTextOnboarding" element={<HeroTextOnboarding />} />
                
                <Route path="/Flows" element={<Flows />} />
                
                <Route path="/FlowBuilder" element={<FlowBuilder />} />
                
                <Route path="/PublicFlow" element={<PublicFlow />} />
                
                <Route path="/FlowSubmissions" element={<FlowSubmissions />} />
                
                <Route path="/LiveStreamTools" element={<LiveStreamTools />} />
                
                <Route path="/PublicLiveStream" element={<PublicLiveStream />} />
                
                <Route path="/PublicCalendar" element={<PublicCalendar />} />
                
                <Route path="/ConnectionCardScanner" element={<ConnectionCardScanner />} />
                
                <Route path="/SingleCommunication" element={<SingleCommunication />} />
                
                <Route path="/EmailSettings" element={<EmailSettings />} />
                
                <Route path="/AutomationTemplates" element={<AutomationTemplates />} />
                
                <Route path="/ChurchCalendar" element={<ChurchCalendar />} />
                
                <Route path="/ChatbotSettings" element={<ChatbotSettings />} />
                
                <Route path="/AIAssistant" element={<AIAssistant />} />
                
                <Route path="/AIContentGenerator" element={<AIContentGenerator />} />
                
                <Route path="/AgentSettings" element={<AgentSettings />} />
                
                <Route path="/ConnectDashboard" element={<ConnectDashboard />} />
                
                <Route path="/ProductManager" element={<ProductManager />} />
                
                <Route path="/Storefront" element={<Storefront />} />
                
                <Route path="/Success" element={<Success />} />
                
                <Route path="/Cancel" element={<Cancel />} />
                
                <Route path="/ConnectionButtonSettings" element={<ConnectionButtonSettings />} />
                
                <Route path="/ChatbotTraining" element={<ChatbotTraining />} />
                
                <Route path="/PollsQuizzes" element={<PollsQuizzes />} />
                
                <Route path="/Surveys" element={<Surveys />} />
                
                <Route path="/ChatbotAnalytics" element={<ChatbotAnalytics />} />
                
                <Route path="/PlanYourVisit" element={<PlanYourVisit />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}