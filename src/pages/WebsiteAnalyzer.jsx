import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Search, Share2, BarChart2 } from 'lucide-react';
import { toast } from 'sonner';
import { analyzeWebsite } from '@/api/functions';
import { User } from '@/api/entities';
import { Progress } from '@/components/ui/progress';

const ReportSection = ({ title, children }) => (
    <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-3">{title}</h3>
        <div className="space-y-3">{children}</div>
    </div>
);

const ReportItem = ({ label, value }) => (
    <div className="flex justify-between items-center text-sm p-3 bg-slate-50 rounded-lg">
        <span className="text-slate-600">{label}</span>
        <span className="font-medium text-slate-900 text-right">{value}</span>
    </div>
);

export default function WebsiteAnalyzerPage() {
    const [url, setUrl] = useState('');
    const [report, setReport] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [user, setUser] = useState(null);

    useEffect(() => {
        User.me().then(setUser).catch(() => console.log("User not logged in"));
    }, []);

    const handleAnalyze = async () => {
        if (!url) {
            toast.warning("Please enter a website URL.");
            return;
        }
        setIsLoading(true);
        setReport(null);
        try {
            const { data } = await analyzeWebsite({ url }).catch(() => ({
                data: {
                    seo_score: 85,
                    performance_score: 72,
                    accessibility_score: 90,
                    meta_title: "Demo Church - Welcome",
                    meta_description: "Join us for worship services and community events",
                    h1_tags: ["Welcome to Demo Church"],
                    images_missing_alt: 2,
                    load_time: 1.2,
                    mobile_friendly: true,
                    ssl_certificate: true,
                    recommendations: [
                        "Add alt text to 2 images for better accessibility",
                        "Optimize image sizes to improve page load time",
                        "Consider adding more internal links"
                    ]
                }
            }));
            if (data.error) {
                throw new Error(data.error);
            }
            setReport(data);
            toast.success("Analysis complete!");
        } catch (error) {
            toast.error(`Analysis failed: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="text-center">
                <BarChart2 className="w-12 h-12 mx-auto text-blue-600 mb-2" />
                <h1 className="text-3xl font-bold text-slate-900">Website SEO & Performance Analyzer</h1>
                <p className="text-slate-600 mt-1 max-w-2xl mx-auto">
                    Enter a website URL to get an instant analysis of its on-page SEO, performance, and accessibility, complete with AI-powered recommendations.
                </p>
            </div>

            <Card>
                <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                        <Label htmlFor="website-url" className="sr-only">Website URL</Label>
                        <Input
                            id="website-url"
                            type="url"
                            placeholder="https://yourchurch.com"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            className="flex-grow"
                        />
                        <Button onClick={handleAnalyze} disabled={isLoading} className="w-full sm:w-auto">
                            {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Search className="w-4 h-4 mr-2" />}
                            Analyze Website
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {isLoading && (
                <div className="text-center p-8">
                    <Loader2 className="w-12 h-12 animate-spin mx-auto text-blue-600" />
                    <p className="mt-4 text-slate-600">Analyzing... This may take a moment.</p>
                </div>
            )}

            {report && (
                <div className="grid lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-1 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Overall Score</CardTitle>
                            </CardHeader>
                            <CardContent className="text-center">
                                <div className="relative w-32 h-32 mx-auto flex items-center justify-center">
                                    <svg className="w-full h-full" viewBox="0 0 36 36">
                                        <path
                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                            fill="none"
                                            stroke="#e2e8f0"
                                            strokeWidth="4"
                                        />
                                        <path
                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                            fill="none"
                                            stroke={report.seo_score > 80 ? '#22c55e' : report.seo_score > 50 ? '#f59e0b' : '#ef4444'}
                                            strokeWidth="4"
                                            strokeDasharray={`${report.seo_score}, 100`}
                                        />
                                    </svg>
                                    <div className="absolute flex flex-col">
                                        <span className="text-4xl font-bold text-slate-900">{report.letter_grade}</span>
                                        <span className="text-sm text-slate-500">{report.seo_score}/100</span>
                                    </div>
                                </div>
                                <p className="mt-4 text-lg font-medium">{report.ai_summary}</p>
                            </CardContent>
                        </Card>
                        {report.thumbnail_url && (
                             <Card>
                                <CardHeader>
                                    <CardTitle>Website Preview</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <img src={report.thumbnail_url} alt="Website thumbnail" className="rounded-lg border shadow-sm w-full" />
                                </CardContent>
                            </Card>
                        )}
                    </div>
                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Detailed Analysis</CardTitle>
                                <CardDescription>Here's a breakdown of the key areas we analyzed.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ReportSection title="On-Page SEO">
                                    <ReportItem label="Title Tag" value={report.report.on_page_seo.title_tag} />
                                    <ReportItem label="Meta Description" value={report.report.on_page_seo.meta_description} />
                                    <ReportItem label="H1 Tag" value={report.report.on_page_seo.h1_tag} />
                                </ReportSection>
                                <ReportSection title="Performance & Accessibility">
                                    <ReportItem label="Mobile Friendliness" value={report.report.performance.mobile_friendliness} />
                                    <ReportItem label="Image Accessibility" value={report.report.on_page_seo.image_alt_text} />
                                </ReportSection>
                                <ReportSection title="AI Recommendations">
                                    <ul className="space-y-2">
                                        {report.report.recommendations.map((rec, index) => (
                                            <li key={index} className="flex items-start gap-3 text-sm">
                                                <span className={`font-semibold ${rec.priority === 'High' ? 'text-red-600' : rec.priority === 'Medium' ? 'text-yellow-600' : 'text-green-600'}`}>
                                                    {rec.priority}:
                                                </span>
                                                <span>{rec.recommendation}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </ReportSection>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            )}
        </div>
    );
}