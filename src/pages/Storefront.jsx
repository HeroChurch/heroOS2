import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { listProducts } from '@/api/functions';
import { createCheckoutSession } from '@/api/functions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

export default function Storefront() {
    const [searchParams] = useSearchParams();
    const accountId = searchParams.get('account_id');
    
    // IMPORTANT: In a real application, you would fetch merchant details
    // from your database using the accountId to display their name and branding.
    // For this demo, we'll just show the products.

    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRedirecting, setIsRedirecting] = useState(false);

    useEffect(() => {
        if (!accountId) {
            setIsLoading(false);
            return;
        }
        const fetchProducts = async () => {
            setIsLoading(true);
            try {
                const { data } = await listProducts({ accountId });
                setProducts(data);
            } catch (error) {
                alert("Failed to load products for this storefront.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchProducts();
    }, [accountId]);

    const handleBuy = async (priceId) => {
        setIsRedirecting(true);
        try {
            const { data } = await createCheckoutSession({ accountId, priceId });
            if (data.url) {
                window.location.href = data.url;
            }
        } catch (error) {
            alert("Could not initiate checkout.");
            setIsRedirecting(false);
        }
    };

    if (isLoading) {
        return <div className="p-8 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto" /></div>;
    }

    if (!accountId) {
        return (
            <div className="p-8 text-center">
                <h1 className="text-2xl font-bold">Storefront Not Found</h1>
                <p className="text-gray-600 mt-2">
                    No merchant account specified. In a real application, you would use a custom domain or a user-friendly slug instead of the account ID in the URL.
                </p>
            </div>
        );
    }
    
    return (
        <div className="bg-gray-50 min-h-screen p-8">
            <div className="max-w-4xl mx-auto">
                <header className="text-center mb-12">
                    <h1 className="text-4xl font-bold tracking-tight">Merchant Storefront</h1>
                    <p className="text-gray-500 mt-2">Welcome to our sample store. Powered by Stripe Connect.</p>
                </header>

                <main>
                    {products.length > 0 ? (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {products.map(product => (
                                <Card key={product.id} className="flex flex-col">
                                    <CardHeader>
                                        <CardTitle>{product.name}</CardTitle>
                                        <CardDescription>{product.description}</CardDescription>
                                    </CardHeader>
                                    <CardContent className="flex-grow">
                                        {product.images && product.images.length > 0 && (
                                            <img src={product.images[0]} alt={product.name} className="w-full h-40 object-cover rounded-md mb-4" />
                                        )}
                                        <p className="text-3xl font-bold">
                                            ${(product.default_price.unit_amount / 100).toFixed(2)}
                                            <span className="text-sm font-normal text-gray-500 ml-1">
                                                {product.default_price.currency.toUpperCase()}
                                            </span>
                                        </p>
                                    </CardContent>
                                    <CardFooter>
                                        <Button
                                            className="w-full"
                                            onClick={() => handleBuy(product.default_price.id)}
                                            disabled={isRedirecting}
                                        >
                                            {isRedirecting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Buy Now'}
                                        </Button>
                                    </CardFooter>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center bg-white p-12 rounded-lg shadow">
                            <h2 className="text-xl font-semibold">No products available yet.</h2>
                            <p className="text-gray-500 mt-2">This merchant hasn't added any products to their store.</p>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}