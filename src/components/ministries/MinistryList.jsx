
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Edit, 
  Trash2, 
  Calendar, 
  Clock, 
  MapPin, 
  Mail, 
  Phone, 
  Users,
  Globe,
  Facebook,
  Instagram,
  Twitter
} from 'lucide-react';

// TikTok icon component since it's not in lucide-react
const TikTokIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-.88-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z"/>
  </svg>
);

export default function MinistryList({ ministries, onEdit, onDelete }) {
  const getDayLabel = (day) => {
    const days = {
      sunday: 'Sunday',
      monday: 'Monday',
      tuesday: 'Tuesday',
      wednesday: 'Wednesday',
      thursday: 'Thursday',
      friday: 'Friday',
      saturday: 'Saturday'
    };
    return days[day] || day;
  };

  if (ministries.length === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="p-12 text-center">
          <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-900 mb-2">No Ministries Yet</h3>
          <p className="text-slate-500">
            Click "Add New Ministry" to create your first ministry.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {ministries.map(ministry => (
        <Card key={ministry.id} className="border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                {ministry.logo_url && (
                  <img src={ministry.logo_url} alt={`${ministry.name} logo`} className="h-12 w-12 object-contain rounded" />
                )}
                <div>
                  <CardTitle className="text-lg font-bold" style={{ color: ministry.primary_color }}>
                    {ministry.name}
                  </CardTitle>
                  <Badge variant={ministry.is_active ? "default" : "secondary"} className="mt-1">
                    {ministry.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => onEdit(ministry)}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="text-red-600 hover:text-red-700" onClick={() => onDelete(ministry.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {ministry.description && (
              <p className="text-sm text-slate-600 line-clamp-2">{ministry.description}</p>
            )}
            
            {ministry.target_audience && (
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Users className="w-4 h-4" />
                <span>{ministry.target_audience}</span>
              </div>
            )}

            {ministry.meeting_info && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Calendar className="w-4 h-4" />
                  <span>{getDayLabel(ministry.meeting_info.day_of_week)}s</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Clock className="w-4 h-4" />
                  <span>{ministry.meeting_info.time}</span>
                </div>
                {ministry.meeting_info.location && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <MapPin className="w-4 h-4" />
                    <span>{ministry.meeting_info.location}</span>
                  </div>
                )}
              </div>
            )}

            <div className="pt-2 border-t border-slate-100">
              {ministry.leader_name && (
                <p className="text-sm font-medium text-slate-700 mb-2">
                  Led by {ministry.leader_name}
                </p>
              )}
              
              <div className="flex flex-wrap gap-2 text-xs">
                {ministry.contact_email && (
                  <div className="flex items-center gap-1 text-slate-600">
                    <Mail className="w-3 h-3" />
                    <span className="truncate max-w-[120px]">{ministry.contact_email}</span>
                  </div>
                )}
                {ministry.contact_phone && (
                  <div className="flex items-center gap-1 text-slate-600">
                    <Phone className="w-3 h-3" />
                    <span>{ministry.contact_phone}</span>
                  </div>
                )}
              </div>

              {(ministry.website_url || ministry.social_links) && (
                <div className="flex gap-2 mt-2">
                  {ministry.website_url && (
                    <Button variant="ghost" size="icon" className="h-6 w-6" asChild>
                      <a href={ministry.website_url} target="_blank" rel="noopener noreferrer">
                        <Globe className="w-3 h-3" />
                      </a>
                    </Button>
                  )}
                  {ministry.social_links?.facebook && (
                    <Button variant="ghost" size="icon" className="h-6 w-6" asChild>
                      <a href={ministry.social_links.facebook} target="_blank" rel="noopener noreferrer">
                        <Facebook className="w-3 h-3" />
                      </a>
                    </Button>
                  )}
                  {ministry.social_links?.instagram && (
                    <Button variant="ghost" size="icon" className="h-6 w-6" asChild>
                      <a href={ministry.social_links.instagram} target="_blank" rel="noopener noreferrer">
                        <Instagram className="w-3 h-3" />
                      </a>
                    </Button>
                  )}
                  {ministry.social_links?.twitter && (
                    <Button variant="ghost" size="icon" className="h-6 w-6" asChild>
                      <a href={ministry.social_links.twitter} target="_blank" rel="noopener noreferrer">
                        <Twitter className="w-3 h-3" />
                      </a>
                    </Button>
                  )}
                  {ministry.social_links?.tiktok && (
                    <Button variant="ghost" size="icon" className="h-6 w-6" asChild>
                      <a href={ministry.social_links.tiktok} target="_blank" rel="noopener noreferrer">
                        <TikTokIcon className="w-3 h-3" />
                      </a>
                    </Button>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
