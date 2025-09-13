import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function HeroTextUpsell() {
  return (
    <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
      <CardHeader>
        <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-600/10 rounded-lg">
                <MessageCircle className="w-6 h-6 text-blue-600" />
            </div>
            <div>
                <CardTitle>Unlock Powerful SMS & MMS Communication</CardTitle>
                <CardDescription>Engage your community with bulk messaging, text-to-give, and more.</CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="mb-4 text-slate-700">
            HeroText is currently disabled for your account. To start sending text messages and unlock powerful features like follow-up campaigns and text-to-give, please enable the service in your settings.
        </p>
        <Link to={createPageUrl('SMSCampaigns')}>
          <Button>
            Go to HeroText Settings <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}