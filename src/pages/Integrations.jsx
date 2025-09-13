
import React from 'react';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

const integrations = [
  { name: 'Planning Center', logo: 'https://avatars.githubusercontent.com/u/15478?s=280&v=4', description: 'Sync people, groups, and events.' },
  { name: 'Mailchimp', logo: 'https://static-assets.fs.av-cdn.net/img/common/integrations/mailchimp-256.png', description: 'Add contacts to your mailing lists.' },
  { name: 'Stripe', logo: 'https://cdn.icon-icons.com/icons2/2699/PNG/512/stripe_logo_icon_167969.png', description: 'Process donations and payments.' },
  { name: 'Facebook Messenger', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/Facebook_Messenger_logo_2020.svg/1200px-Facebook_Messenger_logo_2020.svg.png', description: 'Deploy your chatbot on Messenger.' },
  { name: 'Instagram', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Instagram_icon.png', description: 'Connect to Instagram for DMs.' },
];

export default function IntegrationsPage() {
    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold">Integrations & Channels</h1>
            <p className="text-slate-500">Connect heroOS to your favorite tools and platforms to automate your ministry.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {integrations.map(int => (
                    <Card key={int.name}>
                        <CardHeader>
                            <div className="flex items-center gap-4">
                                <img src={int.logo} alt={`${int.name} logo`} className="w-12 h-12" />
                                <div>
                                    <CardTitle>{int.name}</CardTitle>
                                    <CardDescription>{int.description}</CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Button variant="outline" className="w-full" disabled>
                                <Plus className="mr-2 h-4 w-4" /> Connect
                            </Button>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
