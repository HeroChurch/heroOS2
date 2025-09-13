
import React, { useState, useEffect } from 'react';
import { SponsorshipProposal, Client, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Loader2, Wand2, FileText, Trash2 } from 'lucide-react';
import { InvokeLLM } from '@/api/integrations';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';

export default function SponsorshipProposalPage() {
    const [proposals, setProposals] = useState([]);
    const [client, setClient] = useState(null);
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isGenerating, setIsGenerating] = useState(false);
    
    // Form state
    const [targetCompany, setTargetCompany] = useState('');
    const [eventName, setEventName] = useState('');
    const [eventDescription, setEventDescription] = useState('');
    const [sponsorshipLevels, setSponsorshipLevels] = useState('Bronze: $500, Silver: $1000, Gold: $2500');

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                const currentUser = await User.me();
                setUser(currentUser);
                if(currentUser.client_id) {
                    const [clientData, proposalData] = await Promise.all([
                        Client.get(currentUser.client_id),
                        SponsorshipProposal.list()
                    ]);
                    setClient(clientData);
                    setProposals(proposalData);
                }
            } catch (e) {
                toast.error("Failed to load page data.");
            }
            setIsLoading(false);
        };
        loadData();
    }, []);

    const generateProposal = async (e) => {
        e.preventDefault();
        setIsGenerating(true);

        const prompt = `
            Create a professional and compelling sponsorship proposal in HTML format.
            My church, "${client.name}", is seeking sponsorship from "${targetCompany}" for our upcoming event: "${eventName}".

            Event Details: ${eventDescription}
            Sponsorship Levels we are offering: ${sponsorshipLevels}

            The proposal should include:
            1. An introduction to our church and its community impact.
            2. Details about the event and its target audience.
            3. A clear breakdown of the sponsorship levels and the benefits for the sponsor at each level (e.g., logo placement, social media mentions, on-site banner).
            4. A strong call to action and contact information.

            Format the entire output as a single block of well-structured HTML. Use inline CSS for basic styling to ensure it looks good in an email client. Make it look modern and professional.
        `;

        try {
            const response = await InvokeLLM({ prompt });
            const newProposal = await SponsorshipProposal.create({
                client_id: client.id,
                title: `Proposal for ${targetCompany} - ${eventName}`,
                target_company: targetCompany,
                generated_html: response,
            });
            setProposals(prev => [newProposal, ...prev]);
            toast.success("Proposal generated successfully!");
        } catch (error) {
            toast.error("AI failed to generate proposal. Please try again.");
            console.error(error);
        }
        setIsGenerating(false);
    };
    
    const deleteProposal = async (id) => {
        if(window.confirm("Are you sure?")) {
            await SponsorshipProposal.delete(id);
            setProposals(proposals.filter(p => p.id !== id));
            toast.success("Proposal deleted.");
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    <Card>
                        <CardHeader>
                            <CardTitle>Generate Proposal</CardTitle>
                            <CardDescription>Fill in the details and let AI create a professional proposal.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={generateProposal} className="space-y-4">
                                <div>
                                    <Label htmlFor="targetCompany">Target Company Name</Label>
                                    <Input id="targetCompany" value={targetCompany} onChange={e => setTargetCompany(e.target.value)} required/>
                                </div>
                                <div>
                                    <Label htmlFor="eventName">Event/Initiative Name</Label>
                                    <Input id="eventName" value={eventName} onChange={e => setEventName(e.target.value)} required/>
                                </div>
                                <div>
                                    <Label htmlFor="eventDescription">Event Description</Label>
                                    <Textarea id="eventDescription" value={eventDescription} onChange={e => setEventDescription(e.target.value)} required/>
                                </div>
                                <div>
                                    <Label htmlFor="sponsorshipLevels">Sponsorship Levels</Label>
                                    <Textarea id="sponsorshipLevels" value={sponsorshipLevels} onChange={e => setSponsorshipLevels(e.target.value)} required/>
                                </div>
                                <Button type="submit" className="w-full gap-2" disabled={isGenerating}>
                                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin"/> : <Wand2 className="w-4 h-4"/>}
                                    Generate
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Generated Proposals</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                             {proposals.map(proposal => (
                                <div key={proposal.id} className="flex justify-between items-center p-3 border rounded-lg">
                                    <div>
                                        <h4 className="font-semibold">{proposal.title}</h4>
                                        <p className="text-sm text-slate-500">{proposal.target_company}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Dialog>
                                            <DialogTrigger asChild><Button variant="outline" size="sm">View</Button></DialogTrigger>
                                            <DialogContent className="max-w-4xl h-[90vh]">
                                                <iframe srcDoc={proposal.generated_html} className="w-full h-full border rounded-md"/>
                                            </DialogContent>
                                        </Dialog>
                                        <Button variant="ghost" size="icon" onClick={() => deleteProposal(proposal.id)}><Trash2 className="w-4 h-4 text-red-500"/></Button>
                                    </div>
                                </div>
                            ))}
                            {proposals.length === 0 && <p className="text-center text-slate-500 py-8">No proposals generated yet.</p>}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
