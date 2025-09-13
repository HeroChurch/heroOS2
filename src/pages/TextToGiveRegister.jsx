import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { TextToGiveDonor, Client, Fund } from '@/api/entities';
import { Loader2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import CheckoutForm from '../components/giving/CheckoutForm';

export default function TextToGiveRegisterPage() {
    const [donor, setDonor] = useState(null);
    const [client, setClient] = useState(null);
    const [funds, setFunds] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [step, setStep] = useState(1);
    const [donationAmount, setDonationAmount] = useState(0);

    const location = useLocation();

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                const params = new URLSearchParams(location.search);
                const token = params.get('token');
                const amount = params.get('amount');
                
                if (amount) {
                    setDonationAmount(Number(amount));
                }

                if (!token) {
                    setError('Registration token is missing or invalid.');
                    setIsLoading(false);
                    return;
                }

                // Assuming TextToGiveDonor can be fetched publicly via a secure, one-time token
                // This would require a backend function or specific RLS
                const donors = await TextToGiveDonor.filter({ registration_token: token });
                if (donors.length === 0) {
                    setError('Invalid registration link.');
                    setIsLoading(false);
                    return;
                }
                
                const donorData = donors[0];
                setDonor(donorData);

                const clientData = await Client.get(donorData.client_id);
                setClient(clientData);

                const fundData = await Fund.filter({ client_id: donorData.client_id, is_active: true });
                setFunds(fundData);

            } catch (err) {
                setError('Failed to load registration information.');
            } finally {
                setIsLoading(false);
            }
        };

        loadInitialData();
    }, [location]);

    const handleRegistrationComplete = async (paymentDetails) => {
        // This function will be called by CheckoutForm on successful payment
        try {
            await TextToGiveDonor.update(donor.id, {
                donor_name: paymentDetails.name,
                donor_email: paymentDetails.email,
                is_registered: true,
                registration_token: null, // Invalidate token after use
                status: 'active'
            });
            // Redirect to a success page
             window.location.href = `/TextToGiveSuccess`;

        } catch (error) {
            toast.error("Failed to finalize your registration. Please contact support.");
        }
    };


    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 text-red-600">
                <p>{error}</p>
            </div>
        );
    }

    const config = client?.giving_config || {};

    return (
        <div style={{ backgroundColor: config.primary_color || '#F9FAFB' }} className="min-h-screen p-4 sm:p-6 md:p-8 flex items-center justify-center">
            <style>{`:root { --brand-color: ${config.primary_color || '#3B82F6'}; }`}</style>
            <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden">
                <div className="p-8">
                    <h1 className="text-2xl font-bold text-center text-slate-800">Complete Your Gift</h1>
                    <p className="text-slate-600 mt-2 text-center">
                        To finish your first Text-to-Give donation of ${donationAmount}, please provide your details below. Future gifts will be instant!
                    </p>
                </div>
                
                <div className="bg-slate-50 p-8">
                     <CheckoutForm 
                        client={client} 
                        funds={funds} 
                        config={{...config, prefilled_amount: donationAmount}} 
                        onSuccess={handleRegistrationComplete}
                        isTextToGive={true}
                    />
                </div>
            </div>
        </div>
    );
}