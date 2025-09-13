// Demo flows data shared across components
export const demoFlows = [
  {
    id: 'plan-your-visit-flow',
    name: 'Plan Your Visit',
    description: 'Help first-time visitors plan their church visit with personalized information collection.',
    type: 'form',
    status: 'published',
    client_id: 'demo-client',
    steps: [{
      id: 'step1',
      label: 'Contact Information',
      fields: [
        { id: 'name', label: 'Full Name', inputType: 'text', required: true },
        { id: 'email', label: 'Email', inputType: 'email', required: true },
        { id: 'phone', label: 'Phone', inputType: 'phone', required: false },
        { id: 'visit_date', label: 'Preferred Visit Date', inputType: 'choice', required: true, options: ['This Sunday', 'Next Sunday', 'First Available'] },
        { id: 'service_time', label: 'Service Time', inputType: 'choice', required: true, options: ['9:00 AM', '11:00 AM', 'Both Services'] },
        { id: 'family_size', label: 'Group Size', inputType: 'number', required: false },
        { id: 'special_needs', label: 'Special Needs or Questions', inputType: 'textarea', required: false }
      ]
    }],
    submissions: 342,
    updated_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    meta: { updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    branding: {
      primaryColor: '#FFFFFF',
      secondaryColor: '#1F2937',
      logoUrl: '',
      buttonStyle: {
        backgroundColor: '#3B82F6',
        textColor: '#FFFFFF',
        borderRadius: '6px'
      }
    },
    conversationSettings: {
      assistantAvatar: {
        type: 'preset',
        value: 'friendly-guide',
        customUrl: null
      },
      assistantName: 'Church Greeter',
      assistantRole: 'Visitor Guide',
      greetingMessage: 'Welcome! I\'m here to help you plan your visit to our church.',
      messageTone: 'friendly',
      avatarStyle: {
        shape: 'round',
        size: 'medium',
        borderColor: '#3B82F6',
        borderWidth: 2
      },
      userAvatarStyle: {
        shape: 'round',
        size: 'medium',
        fallbackColor: '#6B7280'
      },
      customPrompts: {
        continuePrompt: 'Please continue when you\'re ready.',
        completionMessage: 'Thank you! We\'re excited to welcome you.',
        errorMessage: 'I\'m sorry, could you please try that again?'
      },
      conversationFlow: {
        showProgressIndicator: true,
        enableTypingIndicator: true,
        responseDelay: 800,
        autoAdvance: false
      }
    }
  },
  {
    id: 'new-member-onboarding',
    name: 'New Member Onboarding',
    description: 'Multi-step process to gather information from new members and connect them to ministries.',
    type: 'form',
    status: 'published',
    client_id: 'demo-client',
    steps: [
      {
        id: 'step1',
        label: 'Personal Information',
        fields: [
          { id: 'full_name', label: 'Full Name', inputType: 'text', required: true },
          { id: 'email', label: 'Email Address', inputType: 'email', required: true },
          { id: 'phone', label: 'Phone Number', inputType: 'phone', required: true },
          { id: 'address', label: 'Address', inputType: 'textarea', required: false },
          { id: 'birthdate', label: 'Birth Date', inputType: 'date', required: false }
        ]
      },
      {
        id: 'step2',
        label: 'Spiritual Journey',
        fields: [
          { id: 'baptism_status', label: 'Baptism Status', inputType: 'choice', required: true, options: ['Yes, I have been baptized', 'No, but I would like to be', 'I have questions about baptism'] },
          { id: 'previous_church', label: 'Previous Church', inputType: 'text', required: false },
          { id: 'spiritual_background', label: 'Tell us about your spiritual background', inputType: 'textarea', required: false }
        ]
      },
      {
        id: 'step3',
        label: 'Ministry Interests',
        fields: [
          { id: 'volunteer_interests', label: 'Volunteer Interests', inputType: 'multi-choice', required: false, options: ['Children\'s Ministry', 'Youth Ministry', 'Worship Team', 'Hospitality', 'Community Outreach', 'Prayer Team'] },
          { id: 'skills_talents', label: 'Skills & Talents', inputType: 'textarea', required: false },
          { id: 'availability', label: 'Availability', inputType: 'multi-choice', required: false, options: ['Sunday Morning', 'Sunday Evening', 'Wednesday Evening', 'Weekday Morning', 'Weekday Evening', 'Saturday'] },
          { id: 'small_group_interest', label: 'Small Group Interest', inputType: 'choice', required: false, options: ['Very interested', 'Somewhat interested', 'Not interested right now'] },
          { id: 'additional_info', label: 'Additional Information', inputType: 'textarea', required: false }
        ]
      }
    ],
    submissions: 128,
    updated_date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    meta: { updatedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) },
    branding: {
      primaryColor: '#F8FAFC',
      secondaryColor: '#0F172A',
      logoUrl: '',
      buttonStyle: {
        backgroundColor: '#059669',
        textColor: '#FFFFFF',
        borderRadius: '8px'
      }
    },
    conversationSettings: {
      assistantAvatar: {
        type: 'preset',
        value: 'pastor-guide',
        customUrl: null
      },
      assistantName: 'Pastor Sarah',
      assistantRole: 'Membership Coordinator',
      greetingMessage: 'Hello! I\'m Pastor Sarah, and I\'m here to help you become part of our church family.',
      messageTone: 'professional',
      avatarStyle: {
        shape: 'round',
        size: 'large',
        borderColor: '#059669',
        borderWidth: 2
      },
      userAvatarStyle: {
        shape: 'round',
        size: 'medium',
        fallbackColor: '#6B7280'
      },
      customPrompts: {
        continuePrompt: 'Would you like to continue?',
        completionMessage: 'Thank you for your interest in joining us! We\'ll be in touch soon.',
        errorMessage: 'I apologize, but I need you to clarify that response.'
      },
      conversationFlow: {
        showProgressIndicator: true,
        enableTypingIndicator: true,
        responseDelay: 1000,
        autoAdvance: false
      }
    }
  },
  {
    id: 'volunteer-application',
    name: 'Volunteer Application',
    description: 'Comprehensive volunteer application with background check consent and ministry preferences.',
    type: 'form',
    status: 'published',
    client_id: 'demo-client',
    steps: [
      {
        id: 'step1',
        label: 'Basic Information',
        fields: [
          { id: 'full_name', label: 'Full Name', inputType: 'text', required: true },
          { id: 'email', label: 'Email Address', inputType: 'email', required: true },
          { id: 'phone', label: 'Phone Number', inputType: 'phone', required: true },
          { id: 'address', label: 'Home Address', inputType: 'textarea', required: true },
          { id: 'emergency_contact', label: 'Emergency Contact', inputType: 'text', required: true },
          { id: 'emergency_phone', label: 'Emergency Contact Phone', inputType: 'phone', required: true }
        ]
      },
      {
        id: 'step2',
        label: 'Ministry Preferences',
        fields: [
          { id: 'ministry_areas', label: 'Ministry Areas of Interest', inputType: 'multi-choice', required: true, options: ['Children\'s Ministry', 'Youth Ministry', 'Worship Team', 'Technical Team', 'Hospitality', 'Community Outreach', 'Prayer Team', 'Administration'] },
          { id: 'age_groups', label: 'Preferred Age Groups', inputType: 'multi-choice', required: false, options: ['Infants (0-2)', 'Preschool (3-5)', 'Elementary (6-12)', 'Middle School (13-15)', 'High School (16-18)', 'College Age (19-25)', 'Adults (26+)', 'Seniors (65+)'] },
          { id: 'skills', label: 'Special Skills', inputType: 'textarea', required: false },
          { id: 'experience', label: 'Previous Ministry Experience', inputType: 'textarea', required: false }
        ]
      },
      {
        id: 'step3',
        label: 'Availability & Commitment',
        fields: [
          { id: 'availability_days', label: 'Available Days', inputType: 'multi-choice', required: true, options: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] },
          { id: 'availability_times', label: 'Available Times', inputType: 'multi-choice', required: true, options: ['Early Morning (6-9 AM)', 'Morning (9 AM-12 PM)', 'Afternoon (12-5 PM)', 'Evening (5-8 PM)', 'Night (8-11 PM)'] },
          { id: 'commitment_level', label: 'Commitment Level', inputType: 'choice', required: true, options: ['Weekly', 'Bi-weekly', 'Monthly', 'Special Events Only'] },
          { id: 'start_date', label: 'Preferred Start Date', inputType: 'date', required: false }
        ]
      },
      {
        id: 'step4',
        label: 'Background & References',
        fields: [
          { id: 'background_check_consent', label: 'Background Check Consent', inputType: 'choice', required: true, options: ['I consent to a background check', 'I need more information about the background check'] },
          { id: 'reference1_name', label: 'Reference 1 Name', inputType: 'text', required: true },
          { id: 'reference1_phone', label: 'Reference 1 Phone', inputType: 'phone', required: true },
          { id: 'reference2_name', label: 'Reference 2 Name', inputType: 'text', required: true },
          { id: 'reference2_phone', label: 'Reference 2 Phone', inputType: 'phone', required: true },
          { id: 'additional_info', label: 'Additional Information', inputType: 'textarea', required: false }
        ]
      }
    ],
    submissions: 89,
    updated_date: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
    meta: { updatedAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000) },
    branding: {
      primaryColor: '#FEF3C7',
      secondaryColor: '#92400E',
      logoUrl: '',
      buttonStyle: {
        backgroundColor: '#D97706',
        textColor: '#FFFFFF',
        borderRadius: '6px'
      }
    },
    conversationSettings: {
      assistantAvatar: {
        type: 'preset',
        value: 'volunteer-coordinator',
        customUrl: null
      },
      assistantName: 'Volunteer Team',
      assistantRole: 'Volunteer Coordinator',
      greetingMessage: 'Thank you for your heart to serve! Let\'s find the perfect ministry match for you.',
      messageTone: 'friendly',
      avatarStyle: {
        shape: 'round',
        size: 'medium',
        borderColor: '#D97706',
        borderWidth: 2
      },
      userAvatarStyle: {
        shape: 'round',
        size: 'medium',
        fallbackColor: '#6B7280'
      },
      customPrompts: {
        continuePrompt: 'Ready for the next step?',
        completionMessage: 'Wonderful! Your heart to serve is truly appreciated.',
        errorMessage: 'Could you help me understand that better?'
      },
      conversationFlow: {
        showProgressIndicator: true,
        enableTypingIndicator: true,
        responseDelay: 700,
        autoAdvance: false
      }
    }
  },
  {
    id: 'prayer-request-form',
    name: 'Prayer Request Form',
    description: 'Simple form for congregation members to submit prayer requests.',
    type: 'form',
    status: 'published',
    client_id: 'demo-client',
    steps: [{
      id: 'step1',
      label: 'Prayer Request',
      fields: [
        { id: 'requester_name', label: 'Your Name (optional)', inputType: 'text', required: false },
        { id: 'request_type', label: 'Type of Request', inputType: 'choice', required: true, options: ['Healing', 'Guidance', 'Thanksgiving', 'Family', 'Work/Career', 'Other'] },
        { id: 'prayer_request', label: 'Prayer Request', inputType: 'textarea', required: true },
        { id: 'privacy_level', label: 'Privacy Level', inputType: 'choice', required: true, options: ['Public (can be shared with congregation)', 'Pastor Only', 'Anonymous'] }
      ]
    }],
    submissions: 567,
    updated_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    meta: { updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
    branding: {
      primaryColor: '#F3E8FF',
      secondaryColor: '#581C87',
      logoUrl: '',
      buttonStyle: {
        backgroundColor: '#7C3AED',
        textColor: '#FFFFFF',
        borderRadius: '8px'
      }
    }
  },
  {
    id: 'event-feedback-survey',
    name: 'Event Feedback Survey',
    description: 'Post-event feedback collection with rating scales and open-ended questions.',
    type: 'form',
    status: 'draft',
    client_id: 'demo-client',
    steps: [
      {
        id: 'step1',
        label: 'Event Experience',
        fields: [
          { id: 'overall_rating', label: 'Overall Experience Rating', inputType: 'rating', required: true, maxRating: 5 },
          { id: 'event_quality', label: 'Event Quality', inputType: 'rating', required: true, maxRating: 5 },
          { id: 'organization_rating', label: 'Organization Rating', inputType: 'rating', required: true, maxRating: 5 },
          { id: 'venue_rating', label: 'Venue Rating', inputType: 'rating', required: true, maxRating: 5 }
        ]
      },
      {
        id: 'step2',
        label: 'Detailed Feedback',
        fields: [
          { id: 'best_part', label: 'Best Part of the Event', inputType: 'textarea', required: false },
          { id: 'improvements', label: 'Suggestions for Improvement', inputType: 'textarea', required: false },
          { id: 'future_events', label: 'Future Event Interests', inputType: 'multi-choice', required: false, options: ['Conferences', 'Workshops', 'Social Events', 'Concerts', 'Community Service'] },
          { id: 'additional_comments', label: 'Additional Comments', inputType: 'textarea', required: false }
        ]
      }
    ],
    submissions: 0,
    updated_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    meta: { updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
    branding: {
      primaryColor: '#ECFDF5',
      secondaryColor: '#14532D',
      logoUrl: '',
      buttonStyle: {
        backgroundColor: '#16A34A',
        textColor: '#FFFFFF',
        borderRadius: '6px'
      }
    }
  },
  {
    id: 'small-group-signup',
    name: 'Small Group Sign-up',
    description: 'Help members find and join small groups based on their interests and availability.',
    type: 'form',
    status: 'published',
    client_id: 'demo-client',
    steps: [
      {
        id: 'step1',
        label: 'Personal Information',
        fields: [
          { id: 'full_name', label: 'Full Name', inputType: 'text', required: true },
          { id: 'email', label: 'Email Address', inputType: 'email', required: true },
          { id: 'phone', label: 'Phone Number', inputType: 'phone', required: true },
          { id: 'age_group', label: 'Age Group', inputType: 'choice', required: true, options: ['18-25', '26-35', '36-45', '46-55', '56-65', '65+'] }
        ]
      },
      {
        id: 'step2',
        label: 'Group Preferences',
        fields: [
          { id: 'group_type', label: 'Type of Small Group', inputType: 'choice', required: true, options: ['Bible Study', 'Life Group', 'Support Group', 'Service Group', 'Prayer Group'] },
          { id: 'study_topics', label: 'Preferred Study Topics', inputType: 'multi-choice', required: false, options: ['Biblical Books', 'Christian Living', 'Marriage & Family', 'Financial Stewardship', 'Spiritual Growth', 'Apologetics'] },
          { id: 'meeting_day', label: 'Preferred Meeting Day', inputType: 'choice', required: true, options: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] },
          { id: 'meeting_time', label: 'Preferred Meeting Time', inputType: 'choice', required: true, options: ['Morning (9 AM - 12 PM)', 'Afternoon (12 PM - 5 PM)', 'Evening (6 PM - 9 PM)'] },
          { id: 'location_preference', label: 'Location Preference', inputType: 'choice', required: true, options: ['Church Building', 'Someone\'s Home', 'Community Center', 'Online'] },
          { id: 'childcare_needed', label: 'Childcare Needed', inputType: 'choice', required: true, options: ['Yes', 'No'] },
          { id: 'additional_info', label: 'Additional Information', inputType: 'textarea', required: false },
          { id: 'group_leadership_interest', label: 'Interest in Group Leadership', inputType: 'choice', required: false, options: ['Very Interested', 'Somewhat Interested', 'Not Interested'] }
        ]
      }
    ],
    submissions: 234,
    updated_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    meta: { updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
    branding: {
      primaryColor: '#FDF4FF',
      secondaryColor: '#701A75',
      logoUrl: '',
      buttonStyle: {
        backgroundColor: '#A21CAF',
        textColor: '#FFFFFF',
        borderRadius: '6px'
      }
    }
  }
];

// Demo client data
export const demoClient = {
  id: 'demo-client',
  name: 'Demo Church',
  branding: {
    primary_color: '#3B82F6',
    logo_url: ''
  }
};

export function getDemoFlowById(id) {
  return demoFlows.find(flow => flow.id === id);
}