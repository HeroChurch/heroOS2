import { base44 } from './base44Client';

// Create safe fallbacks for when SDK is not authenticated
const createSafeEntityWrapper = (entityName) => {
  return base44?.entities?.[entityName] || {
    findMany: () => Promise.resolve([]),
    findOne: () => Promise.resolve(null),
    create: () => Promise.resolve(null),
    update: () => Promise.resolve(null),
    delete: () => Promise.resolve(null),
  };
};

export const Visit = createSafeEntityWrapper('Visit');

export const Plan = createSafeEntityWrapper('Plan');
export const Subscription = createSafeEntityWrapper('Subscription');
export const FollowUpCampaign = createSafeEntityWrapper('FollowUpCampaign');
export const FollowUpLog = createSafeEntityWrapper('FollowUpLog');
export const EmailTemplate = createSafeEntityWrapper('EmailTemplate');
export const Ministry = createSafeEntityWrapper('Ministry');

export const KidsCheckIn = base44.entities.KidsCheckIn;

export const WebsiteContent = base44.entities.WebsiteContent;

export const Campaign = base44.entities.Campaign;

export const CampaignSend = base44.entities.CampaignSend;

export const SMSTemplate = base44.entities.SMSTemplate;

export const Event = base44.entities.Event;

export const EventRegistration = base44.entities.EventRegistration;

export const PrayerRequest = base44.entities.PrayerRequest;

export const WiFiSession = base44.entities.WiFiSession;

export const SmallGroup = base44.entities.SmallGroup;

export const SmallGroupSignUp = base44.entities.SmallGroupSignUp;

export const BaptismSignUp = base44.entities.BaptismSignUp;

export const BaptismPrepStep = base44.entities.BaptismPrepStep;

export const BaptismPrepProgress = base44.entities.BaptismPrepProgress;

export const Pastor = base44.entities.Pastor;

export const PastorAvailability = base44.entities.PastorAvailability;

export const Meeting = base44.entities.Meeting;

export const LiveStreamChat = base44.entities.LiveStreamChat;

export const LiveStreamSession = base44.entities.LiveStreamSession;

export const ServicePlan = base44.entities.ServicePlan;

export const ServiceTeamRole = base44.entities.ServiceTeamRole;

export const ServiceTeamMember = base44.entities.ServiceTeamMember;

export const Camp = base44.entities.Camp;

export const CampRegistration = base44.entities.CampRegistration;

export const VolunteerOpportunity = base44.entities.VolunteerOpportunity;

export const VolunteerInterest = base44.entities.VolunteerInterest;

export const VolunteerFollowUpTemplate = base44.entities.VolunteerFollowUpTemplate;

export const SocialMediaAccount = base44.entities.SocialMediaAccount;

export const SocialMediaPost = base44.entities.SocialMediaPost;

export const SocialMediaTemplate = base44.entities.SocialMediaTemplate;

export const SocialMediaCampaign = base44.entities.SocialMediaCampaign;

export const Member = base44.entities.Member;

export const SocialMediaInteraction = base44.entities.SocialMediaInteraction;

export const BibleReadingPlan = base44.entities.BibleReadingPlan;

export const BibleReadingEnrollment = base44.entities.BibleReadingEnrollment;

export const BibleReadingProgress = base44.entities.BibleReadingProgress;

export const NextStepsPathway = base44.entities.NextStepsPathway;

export const NextStepsEnrollment = base44.entities.NextStepsEnrollment;

export const NextStepsProgress = base44.entities.NextStepsProgress;

export const HelpArticle = base44.entities.HelpArticle;

export const Fund = base44.entities.Fund;

export const Donation = base44.entities.Donation;

export const TextToGiveDonor = base44.entities.TextToGiveDonor;

export const Client = base44.entities.Client;

export const WebsiteAnalysisReport = base44.entities.WebsiteAnalysisReport;

export const Automation = base44.entities.Automation;

export const AutomationLog = base44.entities.AutomationLog;

export const MediaAsset = base44.entities.MediaAsset;

export const AttendanceRecord = base44.entities.AttendanceRecord;

export const AutomationTriggerDefinition = base44.entities.AutomationTriggerDefinition;

export const AutomationActionDefinition = base44.entities.AutomationActionDefinition;

export const ARExperience = base44.entities.ARExperience;

export const PhysicalTag = base44.entities.PhysicalTag;

export const WebsitePage = base44.entities.WebsitePage;

export const BioLinkPage = base44.entities.BioLinkPage;

export const BioLink = base44.entities.BioLink;

export const Badge = base44.entities.Badge;

export const UserBadge = base44.entities.UserBadge;

export const ConnectionWidget = base44.entities.ConnectionWidget;

export const ConnectionWidgetLink = base44.entities.ConnectionWidgetLink;

export const ConnectionWidgetSocial = base44.entities.ConnectionWidgetSocial;

export const InfoCard = base44.entities.InfoCard;

export const TenDLCBrand = base44.entities.TenDLCBrand;

export const SMSCampaign = base44.entities.SMSCampaign;

export const SponsorshipProposal = base44.entities.SponsorshipProposal;

export const PlatformFeedback = base44.entities.PlatformFeedback;

export const TrainingData = base44.entities.TrainingData;

export const Flow = base44.entities.Flow;

export const FlowSubmission = base44.entities.FlowSubmission;

// Aliases for backward compatibility
export const Form = base44.entities.Flow;
export const FormSubmission = base44.entities.FlowSubmission;

export const LiveStreamSignUp = base44.entities.LiveStreamSignUp;

export const Agent = base44.entities.Agent;

export const AutomationEnrollment = base44.entities.AutomationEnrollment;

export const AutomationExecutionLog = base44.entities.AutomationExecutionLog;

export const SocialMediaBlackoutDate = base44.entities.SocialMediaBlackoutDate;

export const Merchant = base44.entities.Merchant;



// auth sdk:
export const User = base44.auth;