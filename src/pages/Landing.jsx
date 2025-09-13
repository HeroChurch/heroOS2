import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { User, WebsiteContent, Plan } from "@/api/entities";
import { CheckCircle, Zap } from "lucide-react";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { createPageUrl } from "@/utils";

const FeatureCard = ({ title, description }) => (
    <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
            <Zap className="w-5 h-5" />
        </div>
        <div>
            <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
            <p className="mt-1 text-gray-600">{description}</p>
        </div>
    </div>
);

const TestimonialCard = ({ quote, authorName, authorRole }) => (
    <Card className="bg-white shadow-lg border-0 h-full flex flex-col">
        <CardContent className="pt-6 flex-grow">
            <blockquote className="text-gray-700 italic">"{quote}"</blockquote>
        </CardContent>
        <CardFooter>
            <div className="flex items-center">
                <div className="w-10 h-10 rounded-full bg-gray-200 mr-4"></div>
                <div>
                    <p className="font-semibold text-gray-800">{authorName}</p>
                    <p className="text-sm text-gray-500">{authorRole}</p>
                </div>
            </div>
        </CardFooter>
    </Card>
);

const PricingCard = ({ plan }) => (
    <Card className={`shadow-lg border-0 ${plan.name === 'Pro' ? 'border-blue-500 border-2' : ''} flex flex-col`}>
        <CardHeader>
            <CardTitle>{plan.name}</CardTitle>
            <p className="text-4xl font-bold">${plan.price_monthly}<span className="text-lg font-normal text-gray-500">/mo</span></p>
        </CardHeader>
        <CardContent className="flex-grow">
            <ul className="space-y-3">
                {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="text-gray-700">{feature}</span>
                    </li>
                ))}
            </ul>
        </CardContent>
        <CardFooter>
            <Button className="w-full bg-blue-600 hover:bg-blue-700">Get Started</Button>
        </CardFooter>
    </Card>
);

const ServiceReplacementCard = ({ service }) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold text-gray-800">{service.service_name}</h3>
        <p className="text-2xl font-bold text-red-500 my-2">{service.monthly_cost}</p>
        <p className="text-gray-600">{service.description}</p>
    </div>
)

export default function LandingPage() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [content, setContent] = useState(null);
    const [plans, setPlans] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    
    useEffect(() => {
        const checkAuth = async () => {
            try {
                await User.me();
                setIsAuthenticated(true);
            } catch (e) {
                setIsAuthenticated(false);
            }
        };

        const loadContent = async () => {
            try {
                const [contentData] = await WebsiteContent.list();
                setContent(contentData);
                const plansData = await Plan.list("price_monthly");
                setPlans(plansData);
            } catch (e) {
                console.error("Failed to load website content:", e);
            }
        };
        
        const loadAll = async () => {
            await Promise.all([checkAuth(), loadContent()]);
            setIsLoading(false);
        }
        loadAll();

    }, []);

    if (isLoading) {
        return <div className="text-center p-12">Loading...</div>;
    }

    return (
        <div className="bg-gray-50 text-gray-800">
            {/* Header */}
            <header className="sticky top-0 bg-white/80 backdrop-blur-lg shadow-sm z-50">
                <div className="container mx-auto px-6 py-4 flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-blue-600">heroOS</h1>
                    <nav className="space-x-6 flex items-center">
                        <a href="#features" className="text-gray-600 hover:text-blue-600">Features</a>
                        <a href="#pricing" className="text-gray-600 hover:text-blue-600">Pricing</a>
                        {isAuthenticated ? (
                            <Link to={createPageUrl('Dashboard')}>
                                <Button>Dashboard</Button>
                            </Link>
                        ) : (
                            <Button onClick={() => User.loginWithRedirect('/')}>Login</Button>
                        )}
                    </nav>
                </div>
            </header>

            {/* Hero Section */}
            <section className="py-20 text-center bg-white">
                <div className="container mx-auto px-6">
                    <h2 className="text-5xl font-extrabold text-gray-900">{content?.hero_headline || "The All-In-One Platform for Your Church"}</h2>
                    <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">{content?.hero_subheadline || "Streamline your ministry, engage your community, and grow your impact with a single, powerful tool."}</p>
                    <div className="mt-8">
                        <Button size="lg" className="bg-blue-600 hover:bg-blue-700" onClick={() => User.loginWithRedirect('/')}>Get Started for Free</Button>
                        <p className="mt-2 text-sm text-gray-500">14-day free trial, no credit card required.</p>
                    </div>
                </div>
            </section>
            
            {/* Replace Services Section */}
            <section id="replace-services" className="py-20 bg-gray-50">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900">{content?.replace_services_headline || "Consolidate Your Subscriptions, Save Thousands"}</h2>
                        <p className="mt-4 text-lg text-gray-600">{content?.replace_services_subheadline || "heroOS replaces multiple services, simplifying your tech stack and budget."}</p>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {(content?.replaceable_services || []).map((service, index) => (
                           <ServiceReplacementCard key={index} service={service} />
                        ))}
                    </div>
                </div>
            </section>
            
            {/* Features Section */}
            <section id="features" className="py-20 bg-white">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900">{content?.features_headline || "Everything You Need, Nothing You Don't"}</h2>
                        <p className="mt-4 text-lg text-gray-600">{content?.features_subheadline || "From first-time visitors to long-time members, heroOS has you covered."}</p>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                         {(content?.features || []).map((feature, index) => (
                           <FeatureCard key={index} title={feature.title} description={feature.description} />
                        ))}
                    </div>
                </div>
            </section>

            {/* Testimonials Section */}
            <section id="testimonials" className="py-20 bg-gray-50">
                <div className="container mx-auto px-6">
                     <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900">{content?.testimonials_headline || "Loved by Churches of All Sizes"}</h2>
                    </div>
                    <div className="grid lg:grid-cols-3 gap-8">
                        {(content?.testimonials || []).map((testimonial, index) => (
                            <TestimonialCard key={index} quote={testimonial.quote} authorName={testimonial.author_name} authorRole={testimonial.author_role} />
                        ))}
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className="py-20 bg-white">
                 <div className="container mx-auto px-6">
                     <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900">{content?.pricing_headline || "Simple, Transparent Pricing"}</h2>
                         <p className="mt-4 text-lg text-gray-600">{content?.pricing_subheadline || "Choose the plan that's right for you. No hidden fees."}</p>
                    </div>
                    <div className="grid lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
                        {plans.map(plan => (
                             <PricingCard key={plan.id} plan={plan} />
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 text-center bg-blue-600 text-white">
                <div className="container mx-auto px-6">
                    <h2 className="text-4xl font-bold">{content?.cta_headline || "Ready to Grow Your Ministry?"}</h2>
                    <p className="mt-4 text-xl opacity-90 max-w-3xl mx-auto">{content?.cta_subheadline || "Join hundreds of churches who trust heroOS to power their daily operations."}</p>
                    <div className="mt-8">
                        <Button size="lg" variant="secondary" className="bg-white text-blue-600 hover:bg-gray-100" onClick={() => User.loginWithRedirect('/')}>Start Your Free Trial</Button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-800 text-white">
                <div className="container mx-auto px-6 py-8 text-center">
                    <p>&copy; {new Date().getFullYear()} heroOS. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}