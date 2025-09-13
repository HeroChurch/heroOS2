import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Info } from 'lucide-react';

export default function CustomDomainInput({ value, onChange }) {
    const appDomain = 'heroos.hero.church';

    return (
        <div className="space-y-2">
            <Label htmlFor="custom_domain">Custom Domain (Optional)</Label>
            <Input 
                id="custom_domain"
                value={value || ''} 
                onChange={onChange} 
                placeholder="e.g., bible.mychurch.com"
            />
            <div className="flex items-start gap-2 p-3 bg-slate-50 border rounded-lg">
                <Info className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-600">
                    To use this, create a CNAME record in your domain's DNS settings pointing to <strong className="font-semibold text-slate-800">{appDomain}</strong>. 
                    This allows you to use your own branded URL for this page.
                </p>
            </div>
        </div>
    );
}