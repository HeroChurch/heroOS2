import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client without authentication requirement for demo/development
export const base44 = createClient({
  appId: "688aa50eb8fddf630bbde248", 
  requiresAuth: false // Remove authentication requirement
});
