import React from 'react';
import { CheckCircle } from 'lucide-react';

export default function TextToGiveSuccessPage() {
    return (
        <div className="min-h-screen bg-green-50 flex flex-col items-center justify-center text-center p-4">
            <CheckCircle className="w-20 h-20 text-green-500 mb-6" />
            <h1 className="text-3xl font-bold text-green-800">Thank You!</h1>
            <p className="text-green-700 mt-2">
                Your donation and registration were successful.
            </p>
             <p className="text-green-600 mt-4">
                For future gifts, you can now simply text the amount to the same number.
            </p>
        </div>
    );
}