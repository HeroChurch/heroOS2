import React, { useState, useEffect } from 'react';
import { NextStepsPathway, NextStepsEnrollment } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CheckCircle, Circle, ArrowRight } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { toast, Toaster } from 'sonner';

export default function PublicNextStepsPathwayPage() {
    const [searchParams] = useSearchParams();
    const pathwayId = searchParams.get('id');
    const [pathway, setPathway] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [isEnrolled, setIsEnrolled] = useState(false);

    useEffect(() => {
        if (!pathwayId) {
            setError('No pathway specified.');
            setIsLoading(false);
            return;
        }
        const loadPathway = async () => {
            try {
                const data = await NextStepsPathway.get(pathwayId);
                setPathway(data);
            } catch (e) {
                setError('Pathway not found.');
                console.error(e);
            }
            setIsLoading(false);
        };
        loadPathway();
    }, [pathwayId]);
    
    const handleEnrollment = async (e) => {
        e.preventDefault();
        if (!fullName || !email) {
            toast.error('Please enter your name and email.');
            return;
        }

        try {
            await NextStepsEnrollment.create({
                pathway_id: pathway.id,
                member_name: fullName,
                member_email: email,
                enrollment_date: new Date().toISOString().split('T')[0],
                enrollment_trigger: 'public_enrollment',
            });
            setIsEnrolled(true);
            toast.success("You've been successfully enrolled!");
        } catch (err) {
            console.error("Enrollment failed:", err);
            toast.error("Enrollment failed. Please try again.");
        }
    };

    if (isLoading) return <div className="p-8 text-center">Loading pathway...</div>;
    if (error) return <div className="p-8 text-center text-red-500">{error}</div>;
    if (!pathway) return null;
    
    const primaryColor = pathway.theme_settings?.primary_color || '#3B82F6';

    return (
        <>
            <Toaster />
            <div className="bg-slate-50 min-h-screen p-4 md:p-8">
                <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
                    <div className="p-8">
                        <h1 className="text-3xl font-bold text-slate-900">{pathway.name}</h1>
                        <p className="text-slate-600 mt-2">{pathway.description}</p>
                    </div>
                    
                    <div className="px-8 pb-8">
                        <h2 className="text-xl font-semibold text-slate-800 mb-4">Your Journey</h2>
                        <ul className="space-y-4">
                            {pathway.steps.sort((a, b) => a.order - b.order).map((step, index) => (
                                <li key={step.id} className="flex items-start gap-4">
                                    <div className="flex flex-col items-center">
                                        <div className="w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold" style={{ borderColor: primaryColor, color: primaryColor }}>
                                            {index + 1}
                                        </div>
                                        {index < pathway.steps.length - 1 && <div className="w-0.5 h-12" style={{ backgroundColor: primaryColor, opacity: 0.3 }}></div>}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-slate-800">{step.title}</h3>
                                        <p className="text-sm text-slate-500">{step.description}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="bg-slate-100 p-8">
                        {isEnrolled ? (
                            <div className="text-center">
                                <CheckCircle className="w-16 h-16 mx-auto text-green-500 mb-4" />
                                <h2 className="text-2xl font-bold text-slate-900">You're Enrolled!</h2>
                                <p className="text-slate-600 mt-2">We're excited to guide you on your next steps. Check your email for more information.</p>
                            </div>
                        ) : (
                            <>
                                <h2 className="text-2xl font-bold text-center text-slate-900 mb-4">Ready to Start?</h2>
                                <form onSubmit={handleEnrollment} className="space-y-4 max-w-sm mx-auto">
                                    <Input 
                                        type="text" 
                                        placeholder="Full Name" 
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        required 
                                        className="h-11"
                                    />
                                    <Input 
                                        type="email" 
                                        placeholder="Email Address" 
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required 
                                        className="h-11"
                                    />
                                    <Button type="submit" className="w-full h-11 gap-2" style={{ backgroundColor: primaryColor }}>
                                        Start My Journey <ArrowRight className="w-4 h-4" />
                                    </Button>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}