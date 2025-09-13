import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { createProduct } from '@/api/functions';
import { listProducts } from '@/api/functions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, PlusCircle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function ProductManager() {
    const [searchParams] = useSearchParams();
    const accountId = searchParams.get('account_id');

    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    
    // Form state
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');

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
                alert("Failed to load products.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchProducts();
    }, [accountId]);

    const handleCreateProduct = async (e) => {
        e.preventDefault();
        setIsCreating(true);
        try {
            await createProduct({ accountId, name, description, price, currency: 'usd' });
            // Clear form and refetch products
            setName('');
            setDescription('');
            setPrice('');
            const { data } = await listProducts({ accountId });
            setProducts(data);
        } catch (error) {
            alert("Failed to create product.");
        } finally {
            setIsCreating(false);
        }
    };

    if (!accountId) {
        return <div className="p-8 text-center">Missing account_id in URL. Please go back to the dashboard.</div>;
    }

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <Link to={createPageUrl('ConnectDashboard')} className="flex items-center text-blue-600 hover:underline mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold mb-2">Product Manager</h1>
            <p className="text-gray-600 mb-8">Create and manage products for this merchant.</p>

            <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-1">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <PlusCircle className="w-5 h-5 mr-3 text-blue-600" />
                                Add New Product
                            </CardTitle>
                        </CardHeader>
                        <form onSubmit={handleCreateProduct}>
                            <CardContent className="space-y-4">
                                <div className="space-y-1">
                                    <Label htmlFor="name">Product Name</Label>
                                    <Input id="name" value={name} onChange={e => setName(e.target.value)} required />
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="description">Description</Label>
                                    <Input id="description" value={description} onChange={e => setDescription(e.target.value)} />
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="price">Price (USD)</Label>
                                    <Input id="price" type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} required />
                                </div>
                            </CardContent>
                            <CardFooter>
                                <Button type="submit" disabled={isCreating}>
                                    {isCreating && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                                    Create Product
                                </Button>
                            </CardFooter>
                        </form>
                    </Card>
                </div>

                <div className="md:col-span-2">
                    <h2 className="text-2xl font-semibold mb-4">Existing Products</h2>
                    {isLoading ? <p>Loading products...</p> : (
                        <div className="space-y-4">
                            {products.length > 0 ? products.map(product => (
                                <Card key={product.id}>
                                    <CardContent className="p-4 flex justify-between items-center">
                                        <div>
                                            <h3 className="font-semibold">{product.name}</h3>
                                            <p className="text-sm text-gray-500">{product.description}</p>
                                        </div>
                                        <div className="font-bold text-lg">
                                            ${(product.default_price.unit_amount / 100).toFixed(2)}
                                        </div>
                                    </CardContent>
                                </Card>
                            )) : <p>No products found.</p>}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}