import React from 'react';
import { Facebook, Instagram, Twitter, Youtube, Linkedin, Twitch, Link as LinkIcon } from 'lucide-react'; // Using Twitch for TikTok as a placeholder

const socialIcons = {
  facebook: Facebook,
  instagram: Instagram,
  twitter: Twitter,
  youtube: Youtube,
  linkedin: Linkedin,
  tiktok: Twitch, // Placeholder
};

export default function SocialLinks({ links, iconColor }) {
  if (!links) return null;

  return (
    <div className="flex items-center justify-center space-x-4">
      {Object.entries(links).map(([platform, url]) => {
        const IconComponent = socialIcons[platform];
        if (url && IconComponent) {
          return (
            <a
              key={platform}
              href={url.startsWith('http') ? url : `https://${url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-transform hover:scale-110"
              style={{ color: iconColor || 'currentColor' }}
            >
              <IconComponent className="w-6 h-6" />
            </a>
          );
        }
        return null;
      })}
    </div>
  );
}