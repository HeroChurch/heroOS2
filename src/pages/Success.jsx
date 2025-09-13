import React from 'react';
import { CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { createPageUrl } from '@/utils';

export default function SuccessPage() {
    // In a real application, you would use the `session_id` from the URL
    // to fetch the Checkout Session from Stripe and display customer details.
    // For this demo, we'll just show a generic success message.
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center p-4">
            <CheckCircle className="w-24 h-24 text-green-500 mb-6" />
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Payment Successful!</h1>
            <p className="text-gray-600 max-w-md mb-8">
                Thank you for your purchase. Your order has been confirmed, and a receipt has been sent to your email.
            </p>
            <div>
                <Link to={createPageUrl('ConnectDashboard')}>
                    <Button>Back to Dashboard</Button>
                </Link>
            </div>
        </div>
    );
}