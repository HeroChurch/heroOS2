import React from 'react';
import { XCircle } from 'lucide-react';

export default function TextToGiveCancelPage() {
    return (
        <div className="min-h-screen bg-red-50 flex flex-col items-center justify-center text-center p-4">
            <XCircle className="w-20 h-20 text-red-500 mb-6" />
            <h1 className="text-3xl font-bold text-red-800">Payment Cancelled</h1>
            <p className="text-red-700 mt-2">
                Your payment process was cancelled. You can try again by sending a new text message.
            </p>
        </div>
    );
}