import React from 'react';
import { XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { createPageUrl } from '@/utils';

export default function CancelPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center p-4">
            <XCircle className="w-24 h-24 text-red-500 mb-6" />
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Payment Cancelled</h1>
            <p className="text-gray-600 max-w-md mb-8">
                Your payment was not processed. You have not been charged. You can return to the storefront to try again.
            </p>
            <div>
                {/* In a real app, you'd link back to the specific storefront */}
                <Link to={createPageUrl('ConnectDashboard')}>
                    <Button>Back to Dashboard</Button>
                </Link>
            </div>
        </div>
    );
}