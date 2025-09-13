
import React, { useState, useEffect } from 'react';
import { Client, PrayerRequest } from '@/api/entities';
import { sendPrayerNotification } from '@/api/functions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast'; // Assuming react-hot-toast for toast notifications

export default function PublicPrayerRequestForm() {
    const [client, setClient] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    // Removed general 'error' state as toast will handle error messages
    const [isSuccess, setIsSuccess] = useState(false); // Changed 'success' to 'isSuccess' for consistency with outline

    // Individual state variables for form fields
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [requestText, setRequestText] = useState(''); // Renamed from 'request' in formData
    const [isAnonymous, setIsAnonymous] = useState(false);
    const [allowOnWall, setAllowOnWall] = useState(false);
    const [wantsFollowUp, setWantsFollowUp] = useState(false); // New state variable

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const clientId = params.get('client_id');
        if (clientId) {
            Client.get(clientId)
                .then(setClient)
                .catch(() => {
                    toast.error('Failed to load client configuration.');
                    // Keeping an error state for initial config load to show a message if client ID is invalid/missing
                    // or if client data cannot be fetched and it's a critical error.
                    // This error is different from form submission errors.
                    // Since original code returned a div for this, keeping it here.
                    setClient(null); // Explicitly set client to null if fetch fails.
                })
                .finally(() => setIsLoading(false));
        } else {
            toast.error('Configuration error: No client ID provided.');
            setIsLoading(false);
            setClient(null); // No client ID means no client configuration.
        }
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const config = client?.prayer_requests_config || {}; // Safely access config

        // Validation using toast notifications
        if (!requestText.trim()) {
            toast.error('Please enter your prayer request.');
            return;
        }
        if (config.require_name && !isAnonymous && !name.trim()) {
            toast.error('Name is required.');
            return;
        }
        if (config.require_email && !isAnonymous && !email.trim()) {
            toast.error('Email is required.');
            return;
        }
        if (config.require_phone && !isAnonymous && !phone.trim()) {
            toast.error('Phone number is required.');
            return;
        }

        setIsSubmitting(true);
        try {
            const newRequest = await PrayerRequest.create({
                client_id: client.id,
                request_text: requestText,
                submitted_by_name: isAnonymous ? 'Anonymous' : name,
                submitted_by_email: isAnonymous ? '' : email,
                submitted_by_phone: isAnonymous ? '' : phone, // Preserving phone functionality
                is_anonymous: isAnonymous,
                allow_on_wall: allowOnWall,
                wants_follow_up: wantsFollowUp, // New field
                status: config.requires_approval ? 'pending' : 'approved' // New field
            });

            // Trigger notification
            if (newRequest) {
                await sendPrayerNotification({ prayerRequestId: newRequest.id });
            }

            setIsSuccess(true); // Setting success state
        } catch (err) {
            toast.error('Failed to submit request. Please try again.');
            console.error("Prayer request submission error:", err); // Log the detailed error
        } finally {
            setIsSubmitting(false);
        }
    };

    // Error handling for initial config load, not general form errors
    if (isLoading) return <div className="p-4 text-center">Loading form...</div>;
    // If client is null, it means there was a configuration error (no client ID or fetch failed)
    if (!client) return <div className="p-4 text-center text-red-600">Configuration error: Please ensure a valid client ID is provided in the URL.</div>;


    const config = client.prayer_requests_config || {};

    if (isSuccess) {
        return (
            <div className="w-full max-w-lg mx-auto p-8 text-center">
                 <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold">Thank You!</h2>
                <p className="text-slate-600 mt-2">{config.success_message || 'Your prayer request has been received. Our team will be praying for you.'}</p>
            </div>
        );
    }

    // showContactFields is based on the new individual state variable 'isAnonymous'
    const showContactFields = !isAnonymous && (config.collect_name || config.collect_email || config.collect_phone);

    return (
        <div className="w-full max-w-lg mx-auto p-4 sm:p-8">
            <style>{`body { background-color: #f8fafc; }`}</style>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="text-center">
                    {config.logo_url && <img src={config.logo_url} alt="Logo" className="h-16 mx-auto mb-4" />}
                    <h1 className="text-2xl font-bold" style={{color: config.primary_color}}>{config.form_title || 'Submit a Prayer Request'}</h1>
                    <p className="text-slate-600 mt-2">{config.form_description}</p>
                </div>

                <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="isAnonymous"
                            name="isAnonymous"
                            checked={isAnonymous}
                            onCheckedChange={setIsAnonymous}
                            // The outline suggested disabling 'Post anonymously' if 'allowOnWall' is false.
                            // This checkbox is for 'I'd like to remain anonymous' which affects contact fields.
                            // The 'Post anonymously on Prayer Wall' is a separate checkbox.
                            // So, this one should not be disabled based on allowOnWall.
                            // Keeping the original logic for this specific checkbox's enablement.
                        />
                        <Label htmlFor="isAnonymous">I'd like to remain anonymous</Label>
                    </div>
                </div>

                {showContactFields && (
                    <div className="grid grid-cols-1 gap-4">
                        {config.collect_name && (
                            <div className="space-y-2">
                                <Label htmlFor="name">
                                    Your Name {config.require_name && <span className="text-red-500">*</span>}
                                </Label>
                                <Input
                                    id="name"
                                    name="name"
                                    value={name} // Using individual state
                                    onChange={(e) => setName(e.target.value)} // Using individual setter
                                    required={config.require_name}
                                />
                            </div>
                        )}
                        {config.collect_email && (
                            <div className="space-y-2">
                                <Label htmlFor="email">
                                    Your Email {config.require_email && <span className="text-red-500">*</span>}
                                </Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={email} // Using individual state
                                    onChange={(e) => setEmail(e.target.value)} // Using individual setter
                                    required={config.require_email}
                                />
                            </div>
                        )}
                        {config.collect_phone && (
                            <div className="space-y-2">
                                <Label htmlFor="phone">
                                    Your Phone {config.require_phone && <span className="text-red-500">*</span>}
                                </Label>
                                <Input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    value={phone} // Using individual state
                                    onChange={(e) => setPhone(e.target.value)} // Using individual setter
                                    required={config.require_phone}
                                />
                            </div>
                        )}
                    </div>
                )}

                <div className="space-y-2">
                    <Label htmlFor="request">Prayer Request <span className="text-red-500">*</span></Label>
                    <Textarea
                        id="request"
                        name="request"
                        value={requestText} // Using individual state
                        onChange={(e) => setRequestText(e.target.value)} // Using individual setter
                        rows={5}
                        required
                        placeholder="How can we pray for you?"
                    />
                </div>

                <div className="space-y-3">
                     <div className="flex items-center space-x-2">
                        <Checkbox
                            id="allowOnWall"
                            name="allowOnWall"
                            checked={allowOnWall}
                            onCheckedChange={setAllowOnWall} // Using individual setter
                        />
                        <Label htmlFor="allowOnWall" className="text-sm">It's okay to share this on the public prayer wall</Label>
                    </div>
                    {/* New checkbox for anonymous posting on prayer wall */}
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="anonymousOnWall" // Changed ID to avoid conflict with isAnonymous checkbox
                            checked={isAnonymous} // This checkbox is now tied to the 'isAnonymous' state
                            onCheckedChange={setIsAnonymous}
                            disabled={!allowOnWall} // Disable if not allowing on wall
                        />
                        <Label htmlFor="anonymousOnWall" className={`text-sm ${!allowOnWall ? 'text-slate-400' : ''}`}>Post anonymously on the Prayer Wall</Label>
                    </div>
                    {/* New checkbox for follow-up */}
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="wantsFollowUp"
                            checked={wantsFollowUp}
                            onCheckedChange={setWantsFollowUp}
                        />
                        <Label htmlFor="wantsFollowUp" className="text-sm">I would like a pastor to follow up with me.</Label>
                    </div>
                </div>

                {/* Removed direct error display as toast handles it */}

                <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                    style={{backgroundColor: config.primary_color}}
                >
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Submit Request
                </Button>
            </form>
        </div>
    );
}
