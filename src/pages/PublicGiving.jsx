
import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Client, Fund, Donation } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Loader2, Heart, CheckCircle } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { createStripePaymentIntent } from '@/api/functions';
import CheckoutForm from '../components/giving/CheckoutForm';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { Switch } from '@/components/ui/switch';

const suggestedAmounts = [25, 50, 100, 250];

const STRIPE_FEE_PERCENTAGE = 0.029;
const STRIPE_FEE_FIXED = 0.30;

export default function PublicGivingPage() {
    const [searchParams] = useSearchParams();
    const clientId = searchParams.get('client_id');
    const [client, setClient] = useState(null);
    const [funds, setFunds] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedAmount, setSelectedAmount] = useState(50);
    const [customAmount, setCustomAmount] = useState('');
    const [selectedFund, setSelectedFund] = useState('');
    const [donorInfo, setDonorInfo] = useState({ name: '', email: '' });
    const [coverFees, setCoverFees] = useState(false);
    
    const [clientSecret, setClientSecret] = useState(null);
    const [stripePromise, setStripePromise] = useState(null);
    const [showSuccess, setShowSuccess] = useState(false);
    const [currentDonation, setCurrentDonation] = useState(null);
    
    const baseAmount = customAmount ? parseFloat(customAmount) : selectedAmount;
    
    const feeAmount = useMemo(() => {
        if (!baseAmount || baseAmount <= 0) return 0;
        // This calculates the fee Stripe will take from the church
        // The formula to get the gross amount for donor to cover is: (DesiredNet + FixedFee) / (1 - Percentage)
        const grossAmount = (baseAmount + STRIPE_FEE_FIXED) / (1 - STRIPE_FEE_PERCENTAGE);
        return grossAmount - baseAmount;
    }, [baseAmount]);

    const finalAmount = coverFees ? baseAmount + feeAmount : baseAmount;

    useEffect(() => {
        const loadClientData = async () => {
            if (!clientId) {
                toast.error("No client specified.");
                setIsLoading(false);
                return;
            }
            try {
                const [clientData, fundData] = await Promise.all([
                    Client.get(clientId),
                    Fund.filter({ client_id: clientId, is_active: true }, "name")
                ]);

                setClient(clientData);
                setFunds(fundData);
                
                const defaultFund = fundData.find(f => f.is_default) || fundData[0];
                if (defaultFund) setSelectedFund(defaultFund.id);

                if (clientData.payment_settings?.stripe_public_key) {
                    setStripePromise(loadStripe(clientData.payment_settings.stripe_public_key));
                } else if(clientData.stripe_connect_status === 'connected') {
                    // Fallback to platform's public key for connected accounts
                    const platformClient = await Client.get("1"); // Get platform-level client
                    const platformStripeKey = platformClient.payment_settings?.stripe_public_key;
                    if(platformStripeKey) {
                        setStripePromise(loadStripe(platformStripeKey));
                    } else {
                        toast.error("Giving is not configured for this platform.");
                    }
                } else {
                     toast.error("Giving is not configured for this organization.");
                }

            } catch (error) {
                toast.error("Could not load organization data.");
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        };

        loadClientData();
    }, [clientId]);

    const handleAmountSelect = (amount) => {
        setSelectedAmount(amount);
        setCustomAmount('');
    };

    const handleCustomAmountChange = (e) => {
        const value = e.target.value;
        if (value) {
            setSelectedAmount(null);
            setCustomAmount(value);
        } else {
            setSelectedAmount(50);
            setCustomAmount('');
        }
    };
    
    const handleInfoChange = (e) => {
        setDonorInfo(prev => ({...prev, [e.target.name]: e.target.value}));
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!finalAmount || finalAmount < 1) {
            toast.error("Please enter a valid donation amount.");
            return;
        }
        if (!donorInfo.name || !donorInfo.email) {
            toast.error("Please enter your name and email.");
            return;
        }
        
        try {
            // 1. Create a pending donation record
            const newDonation = await Donation.create({
                client_id: clientId,
                fund_id: selectedFund,
                donor_name: donorInfo.name,
                donor_email: donorInfo.email,
                amount: baseAmount,
                status: 'pending',
                donation_date: new Date().toISOString(),
                cover_fees: coverFees,
                fee_amount: coverFees ? feeAmount : 0,
                source: 'online_form',
            });
            setCurrentDonation(newDonation);
            
            // 2. Create the Stripe Payment Intent
            const { data } = await createStripePaymentIntent({
                amount: Math.round(finalAmount * 100), // convert to cents
                email: donorInfo.email,
                donationId: newDonation.id, 
            });
            setClientSecret(data.clientSecret);

        } catch (error) {
            toast.error("Failed to initialize payment.");
            console.error(error);
        }
    };
    
    const primaryColor = client?.branding?.primary_color || '#3B82F6';

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50">
                <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
            </div>
        );
    }
    
    if (!client) {
         return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
                 <Card className="w-full max-w-md">
                    <CardHeader>
                        <CardTitle>Error</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>This giving page could not be loaded. Please check the URL and try again.</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (showSuccess) {
        return (
          <div className="w-full max-w-md mx-auto p-8 text-center bg-white rounded-lg shadow-lg my-12">
            <CheckCircle className="w-16 h-16 mx-auto mb-4" style={{ color: primaryColor }} />
            <h2 className="text-2xl font-bold text-slate-900">Thank You!</h2>
            <p className="text-slate-600 mt-2">Your generous gift is appreciated. A receipt has been sent to your email.</p>
          </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 py-12 px-4">
            <Card className="w-full max-w-md mx-auto shadow-lg">
              <CardHeader className="text-center pt-6 pb-4 text-white" style={{backgroundColor: primaryColor}}>
                {client.branding?.logo_url && <img src={client.branding.logo_url} alt={client.name} className="h-16 mx-auto mb-4 object-contain bg-white p-2 rounded-md" />}
                <CardTitle className="text-xl font-bold">Give to {client.name}</CardTitle>
                <CardDescription className="text-white/90 text-sm">Your faithful giving helps us continue our mission.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 p-6">
                {!clientSecret && (
                    <form onSubmit={handleSubmit}>
                        <div className="space-y-4">
                             <div className="space-y-2">
                                <Label>Amount (USD)</Label>
                                <div className="grid grid-cols-4 gap-2">
                                    {suggestedAmounts.map(amount => (
                                        <Button 
                                            key={amount} 
                                            type="button"
                                            variant={selectedAmount === amount ? 'default' : 'outline'} 
                                            style={selectedAmount === amount ? { backgroundColor: primaryColor, color: 'white', borderColor: primaryColor } : {}}
                                            onClick={() => handleAmountSelect(amount)}
                                        >
                                            ${amount}
                                        </Button>
                                    ))}
                                </div>
                                <Input 
                                    type="number" 
                                    placeholder="Or enter a custom amount" 
                                    className="col-span-4 h-11 text-base mt-2"
                                    value={customAmount}
                                    onChange={handleCustomAmountChange}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="fund">Give to</Label>
                                <Select value={selectedFund} onValueChange={setSelectedFund}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a fund" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {funds.map(fund => (
                                            <SelectItem key={fund.id} value={fund.id}>{fund.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            
                            <div className="space-y-2">
                                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                    <Label htmlFor="cover-fees" className="cursor-pointer">
                                        <p className="font-medium">Cover processing fees?</p>
                                        <p className="text-xs text-slate-500">Help us cover the {STRIPE_FEE_PERCENTAGE * 100}% + ${STRIPE_FEE_FIXED} transaction fee.</p>
                                    </Label>
                                    <Switch
                                        id="cover-fees"
                                        checked={coverFees}
                                        onCheckedChange={setCoverFees}
                                    />
                                </div>
                                <div className="text-right text-lg font-bold">
                                    Total: ${finalAmount.toFixed(2)}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Your Information</Label>
                                <Input name="name" placeholder="Full Name" value={donorInfo.name} onChange={handleInfoChange}/>
                                <Input name="email" type="email" placeholder="Email Address" value={donorInfo.email} onChange={handleInfoChange}/>
                            </div>
                            
                            <Button 
                              type="submit" 
                              className="w-full gap-2"
                              style={{ backgroundColor: primaryColor }}
                            >
                              <Heart className="w-4 h-4"/> Continue to Payment
                            </Button>
                        </div>
                    </form>
                )}

                 {clientSecret && stripePromise && (
                     <Elements stripe={stripePromise} options={{ clientSecret }}>
                        <CheckoutForm 
                            clientSecret={clientSecret}
                            amount={finalAmount}
                            donorEmail={donorInfo.email}
                            onSuccess={() => setShowSuccess(true)}
                        />
                    </Elements>
                 )}
              </CardContent>
            </Card>
            <Toaster />
        </div>
    );
}
