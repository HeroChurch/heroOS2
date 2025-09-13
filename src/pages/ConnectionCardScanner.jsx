import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Camera, Loader2, Send, CheckCircle, UploadCloud, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { processConnectionCard } from '@/api/functions';
import { Visit } from '@/api/entities';

export default function ConnectionCardScanner() {
    const [imagePreview, setImagePreview] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const [extractedData, setExtractedData] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState(null);
    const [step, setStep] = useState('capture'); // capture, confirm, saved
    const fileInputRef = useRef(null);

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
                setStep('capture');
                setExtractedData(null);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleProcessImage = async () => {
        if (!imageFile) return;
        setIsProcessing(true);
        setError(null);
        try {
            const { data } = await processConnectionCard({ file: imageFile });
            if (data.error) {
                throw new Error(data.error);
            }
            setExtractedData(data.visit_data);
            setStep('confirm');
        } catch (err) {
            setError('Failed to extract data from the card. Please try again or enter manually.');
            toast.error(err.message || 'AI processing failed.');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleDataChange = (field, value) => {
        setExtractedData(prev => ({ ...prev, [field]: value }));
    };

    const handleSaveVisitor = async () => {
        if (!extractedData) return;
        setIsSaving(true);
        try {
            const urlParams = new URLSearchParams(window.location.search);
            const clientId = urlParams.get('client_id');
            if (!clientId) {
                throw new Error("Client identifier is missing from the URL.");
            }
            
            const visitToSave = {
                ...extractedData,
                client_id: clientId,
                source: 'connection_card',
                status: 'confirmed'
            };

            await Visit.create(visitToSave);
            setStep('saved');
            toast.success("Visitor saved successfully!");
        } catch (err) {
            toast.error(err.message || "Failed to save visitor record.");
        } finally {
            setIsSaving(false);
        }
    };

    const resetFlow = () => {
        setImageFile(null);
        setImagePreview(null);
        setExtractedData(null);
        setError(null);
        setStep('capture');
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-md shadow-2xl">
                <CardHeader>
                    <CardTitle className="text-center text-2xl font-bold">Connection Card Scanner</CardTitle>
                </CardHeader>
                <CardContent>
                    {step === 'capture' && (
                        <div className="text-center space-y-4">
                            {!imagePreview ? (
                                <>
                                    <div className="w-full h-48 border-2 border-dashed rounded-lg flex flex-col items-center justify-center text-slate-500">
                                         <UploadCloud className="w-12 h-12 mb-2"/>
                                         <p>Capture or upload an image</p>
                                    </div>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        capture="environment"
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />
                                    <Button onClick={() => fileInputRef.current.click()} className="w-full">
                                        <Camera className="mr-2 h-4 w-4" /> Use Camera
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <img src={imagePreview} alt="Connection card preview" className="rounded-lg w-full max-h-60 object-contain" />
                                    <Button onClick={handleProcessImage} className="w-full" disabled={isProcessing}>
                                        {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                                        Process Card
                                    </Button>
                                    <Button variant="outline" onClick={resetFlow}>Start Over</Button>
                                    {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
                                </>
                            )}
                        </div>
                    )}

                    {step === 'confirm' && extractedData && (
                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg text-center">Confirm Extracted Data</h3>
                            <div className="space-y-2">
                                <Label>Full Name</Label>
                                <Input value={extractedData.visitor_name || ''} onChange={(e) => handleDataChange('visitor_name', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Email</Label>
                                <Input type="email" value={extractedData.visitor_email || ''} onChange={(e) => handleDataChange('visitor_email', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Phone</Label>
                                <Input value={extractedData.visitor_phone || ''} onChange={(e) => handleDataChange('visitor_phone', e.target.value)} />
                            </div>
                             <div className="space-y-2">
                                <Label>Notes / Prayer Request</Label>
                                <Textarea value={extractedData.notes || ''} onChange={(e) => handleDataChange('notes', e.target.value)} />
                            </div>
                            <Button onClick={handleSaveVisitor} className="w-full" disabled={isSaving}>
                                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                                Save Visitor
                            </Button>
                             <Button variant="outline" onClick={resetFlow}>Cancel</Button>
                        </div>
                    )}

                    {step === 'saved' && (
                        <div className="text-center space-y-4">
                            <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
                            <h3 className="text-xl font-semibold">Visitor Saved!</h3>
                            <p className="text-slate-600">The new visitor record has been added to the directory.</p>
                            <Button onClick={resetFlow} className="w-full">Scan Another Card</Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}