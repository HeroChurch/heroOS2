import { base44 } from './base44Client';

// Create safe fallbacks for when SDK is not authenticated
const createSafeFunctionWrapper = (functionName) => {
  return (...args) => {
    if (base44?.functions?.[functionName]) {
      return base44.functions[functionName](...args);
    } else {
      console.warn(`Function ${functionName} not available - authentication may be required`);
      return Promise.resolve(null);
    }
  };
};

export const processEmailAutomation = createSafeFunctionWrapper('processEmailAutomation');

export const generateAdvancedAnalytics = createSafeFunctionWrapper('generateAdvancedAnalytics');

export const sendCheckInNotification = createSafeFunctionWrapper('sendCheckInNotification');

export const widgetScript = createSafeFunctionWrapper('widgetScript');

export const createClientFromGHL = createSafeFunctionWrapper('createClientFromGHL');

export const sendBulkCampaign = createSafeFunctionWrapper('sendBulkCampaign');

// Apply safe wrapper to all remaining functions
export const createPayPalOrder = createSafeFunctionWrapper('createPayPalOrder');
export const capturePayPalOrder = createSafeFunctionWrapper('capturePayPalOrder');
export const sendBulkSMS = createSafeFunctionWrapper('sendBulkSMS');
export const syncToPlanningCenter = createSafeFunctionWrapper('syncToPlanningCenter');
export const syncToBreeze = createSafeFunctionWrapper('syncToBreeze');
export const syncToPushpay = createSafeFunctionWrapper('syncToPushpay');
export const syncToTithely = createSafeFunctionWrapper('syncToTithely');
export const syncToRockRMS = createSafeFunctionWrapper('syncToRockRMS');
export const syncToEkklesia360 = createSafeFunctionWrapper('syncToEkklesia360');
export const syncToZapier = createSafeFunctionWrapper('syncToZapier');
export const syncToCCB = createSafeFunctionWrapper('syncToCCB');
export const announcementBarScript = createSafeFunctionWrapper('announcementBarScript');
export const sendPrayerNotification = createSafeFunctionWrapper('sendPrayerNotification');
export const prayerWidgetScript = createSafeFunctionWrapper('prayerWidgetScript');
export const processBaptismPrepSequence = createSafeFunctionWrapper('processBaptismPrepSequence');
export const baptismWidgetScript = createSafeFunctionWrapper('baptismWidgetScript');
export const meetingSchedulerScript = createSafeFunctionWrapper('meetingSchedulerScript');
export const getLiveStreamStatus = createSafeFunctionWrapper('getLiveStreamStatus');
export const moderateMessage = createSafeFunctionWrapper('moderateMessage');
export const sendVolunteerNotification = createSafeFunctionWrapper('sendVolunteerNotification');
export const exportCampRegistrations = createSafeFunctionWrapper('exportCampRegistrations');
export const processVolunteerFollowUp = createSafeFunctionWrapper('processVolunteerFollowUp');
export const processNextStepsNudges = createSafeFunctionWrapper('processNextStepsNudges');
export const exportKnowledgeBase = createSafeFunctionWrapper('exportKnowledgeBase');
export const createStripePaymentIntent = createSafeFunctionWrapper('createStripePaymentIntent');
export const stripeWebhook = createSafeFunctionWrapper('stripeWebhook');
export const givingWidgetScript = createSafeFunctionWrapper('givingWidgetScript');
export const generateGivingStatement = createSafeFunctionWrapper('generateGivingStatement');
export const exportGivingData = createSafeFunctionWrapper('exportGivingData');
export const generateMassGivingStatements = createSafeFunctionWrapper('generateMassGivingStatements');
export const processTextToGive = createSafeFunctionWrapper('processTextToGive');
export const getClientData = createSafeFunctionWrapper('getClientData');
export const syncClientToGHL = createSafeFunctionWrapper('syncClientToGHL');
export const syncAllClientsToGHL = createSafeFunctionWrapper('syncAllClientsToGHL');
export const generateMeetingLink = createSafeFunctionWrapper('generateMeetingLink');
export const analyzeWebsite = createSafeFunctionWrapper('analyzeWebsite');
export const generateJsonLd = createSafeFunctionWrapper('generateJsonLd');
export const streamWebhookHandler = createSafeFunctionWrapper('streamWebhookHandler');
export const detectChatbot = createSafeFunctionWrapper('detectChatbot');
export const postChatMessage = createSafeFunctionWrapper('postChatMessage');
export const postToYoutubeChat = createSafeFunctionWrapper('postToYoutubeChat');
export const postToFacebookLiveChat = createSafeFunctionWrapper('postToFacebookLiveChat');
export const generateStreamKey = createSafeFunctionWrapper('generateStreamKey');
export const sendOnboardingEmail = createSafeFunctionWrapper('sendOnboardingEmail');
export const registerTenDLCBrand = createSafeFunctionWrapper('registerTenDLCBrand');
export const createSMSCampaign = createSafeFunctionWrapper('createSMSCampaign');
export const getEmailitDnsRecords = createSafeFunctionWrapper('getEmailitDnsRecords');
export const checkEmailitDomainStatus = createSafeFunctionWrapper('checkEmailitDomainStatus');
export const syncToFellowshipOne = createSafeFunctionWrapper('syncToFellowshipOne');
export const syncToMinistryPlatform = createSafeFunctionWrapper('syncToMinistryPlatform');
export const syncToElvanto = createSafeFunctionWrapper('syncToElvanto');
export const syncToQuickbooks = createSafeFunctionWrapper('syncToQuickbooks');
export const syncToXero = createSafeFunctionWrapper('syncToXero');
export const syncToMailchimp = createSafeFunctionWrapper('syncToMailchimp');
export const syncToTextInChurch = createSafeFunctionWrapper('syncToTextInChurch');
export const syncToResi = createSafeFunctionWrapper('syncToResi');
export const syncToBoxcast = createSafeFunctionWrapper('syncToBoxcast');
export const syncToSubsplash = createSafeFunctionWrapper('syncToSubsplash');
export const syncToCheckr = createSafeFunctionWrapper('syncToCheckr');
export const syncToProtectMyMinistry = createSafeFunctionWrapper('syncToProtectMyMinistry');
export const syncToLinkedIn = createSafeFunctionWrapper('syncToLinkedIn');
export const syncToTikTok = createSafeFunctionWrapper('syncToTikTok');
export const syncToGoogleMyBusiness = createSafeFunctionWrapper('syncToGoogleMyBusiness');
export const syncToYelp = createSafeFunctionWrapper('syncToYelp');
export const processIntegrationSync = createSafeFunctionWrapper('processIntegrationSync');
export const createCheckoutSession = createSafeFunctionWrapper('createCheckoutSession');
export const sendHeroTextRegistrationEmail = createSafeFunctionWrapper('sendHeroTextRegistrationEmail');
export const connectionWidgetScript = createSafeFunctionWrapper('connectionWidgetScript');
export const exportFlowSubmissions = createSafeFunctionWrapper('exportFlowSubmissions');
export const liveStreamEmbedScript = createSafeFunctionWrapper('liveStreamEmbedScript');
export const calendarWidgetScript = createSafeFunctionWrapper('calendarWidgetScript');
export const sendSingleEmail = createSafeFunctionWrapper('sendSingleEmail');
export const sendSingleSMS = createSafeFunctionWrapper('sendSingleSMS');
export const processConnectionCard = createSafeFunctionWrapper('processConnectionCard');
export const createAddonCheckout = createSafeFunctionWrapper('createAddonCheckout');
export const processTrainingSource = createSafeFunctionWrapper('processTrainingSource');
export const chatbotWidgetScript = createSafeFunctionWrapper('chatbotWidgetScript');
export const createStripeConnectOnboardingLink = createSafeFunctionWrapper('createStripeConnectOnboardingLink');
export const createConnectedAccount = createSafeFunctionWrapper('createConnectedAccount');
export const createAccountLink = createSafeFunctionWrapper('createAccountLink');
export const getAccountStatus = createSafeFunctionWrapper('getAccountStatus');
export const createProduct = createSafeFunctionWrapper('createProduct');
export const listProducts = createSafeFunctionWrapper('listProducts');
export const submitFlow = createSafeFunctionWrapper('submitFlow');
export const processDonationUnified = createSafeFunctionWrapper('processDonationUnified');

