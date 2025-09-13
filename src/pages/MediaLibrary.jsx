import React, { useState, useEffect, useCallback } from 'react';
import { Client, User, MediaAsset } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, Upload, Trash2, Image as ImageIcon, Video, File, Music, Search, Grid, List, CheckCircle, ExternalLink } from 'lucide-react';
import { UploadFile } from '@/api/integrations';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const getFileIcon = (fileType) => {
    if (fileType.startsWith('image/')) return <ImageIcon className="w-8 h-8 text-slate-500" />;
    if (fileType.startsWith('video/')) return <Video className="w-8 h-8 text-slate-500" />;
    if (fileType.startsWith('audio/')) return <Music className="w-8 h-8 text-slate-500" />;
    return <File className="w-8 h-8 text-slate-500" />;
};

const CloudConnectionCard = ({ name, icon, connected }) => (
    <Card className="flex flex-col items-center justify-center p-6">
        {icon}
        <h3 className="mt-4 font-semibold">{name}</h3>
        {connected ? (
            <Badge variant="success" className="mt-2 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                Connected
            </Badge>
        ) : (
            <Button variant="secondary" className="mt-2" onClick={() => toast.info(`${name} integration is coming soon!`)}>
                Connect
            </Button>
        )}
    </Card>
);

export default function MediaLibraryPage() {
    const [client, setClient] = useState(null);
    const [assets, setAssets] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const [view, setView] = useState('grid');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedAssets, setSelectedAssets] = useState([]);

    const loadAssets = useCallback(async (clientId) => {
        setIsLoading(true);
        try {
            const assetData = await MediaAsset.filter({ client_id: clientId }, '-created_date');
            setAssets(assetData);
        } catch (error) {
            toast.error('Failed to load media assets.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        const init = async () => {
            try {
                const user = await User.me();
                if (user.client_id) {
                    setClient({ id: user.client_id });
                    loadAssets(user.client_id);
                } else {
                    setIsLoading(false);
                }
            } catch (error) {
                toast.error("Failed to initialize.");
                setIsLoading(false);
            }
        };
        init();
    }, [loadAssets]);

    const handleFileUpload = async (event) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;
        if (!client) {
            toast.error("Client information is missing.");
            return;
        }

        setIsUploading(true);
        const toastId = toast.loading(`Uploading ${files.length} file(s)...`);

        try {
            await Promise.all(Array.from(files).map(async (file) => {
                const { file_url } = await UploadFile({ file });
                await MediaAsset.create({
                    client_id: client.id,
                    file_url,
                    file_name: file.name,
                    file_type: file.type,
                    size: file.size,
                    tags: []
                });
            }));
            toast.success(`${files.length} file(s) uploaded successfully!`, { id: toastId });
            loadAssets(client.id);
        } catch (error) {
            toast.error('An error occurred during upload.', { id: toastId });
            console.error(error);
        } finally {
            setIsUploading(false);
        }
    };
    
    const handleDeleteAsset = async (assetId) => {
        if (!window.confirm("Are you sure you want to delete this asset? This cannot be undone.")) return;
        try {
            await MediaAsset.delete(assetId);
            toast.success("Asset deleted.");
            loadAssets(client.id);
        } catch (error) {
            toast.error("Failed to delete asset.");
        }
    };

    const toggleAssetSelection = (assetId) => {
        setSelectedAssets(prev => 
            prev.includes(assetId) ? prev.filter(id => id !== assetId) : [...prev, assetId]
        );
    };
    
    const filteredAssets = assets.filter(asset => 
        asset.file_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Media Library</h1>
                    <p className="text-slate-500 mt-1">Manage all your images, videos, and documents in one place.</p>
                </div>
                <Button asChild>
                    <label htmlFor="file-upload" className="cursor-pointer">
                        <Upload className="w-4 h-4 mr-2"/> Upload Files
                    </label>
                </Button>
                <input id="file-upload" type="file" multiple onChange={handleFileUpload} className="hidden" disabled={isUploading} />
            </div>

             <Tabs defaultValue="my-files">
                <TabsList>
                    <TabsTrigger value="my-files">My Files</TabsTrigger>
                    <TabsTrigger value="cloud-sync">Cloud Sync</TabsTrigger>
                </TabsList>
                <TabsContent value="my-files" className="mt-4">
                     <Card>
                        <CardHeader>
                            <div className="flex justify-between items-center">
                                <div className="relative w-full max-w-sm">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <Input 
                                        placeholder="Search files..." 
                                        className="pl-9"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                                <div className="flex items-center gap-2">
                                     <Button variant={view === 'list' ? 'secondary' : 'ghost'} size="icon" onClick={() => setView('list')}>
                                        <List className="w-4 h-4" />
                                    </Button>
                                    <Button variant={view === 'grid' ? 'secondary' : 'ghost'} size="icon" onClick={() => setView('grid')}>
                                        <Grid className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                             {isLoading ? (
                                <div className="text-center py-12"><Loader2 className="w-8 h-8 animate-spin mx-auto"/></div>
                            ) : filteredAssets.length === 0 ? (
                                <div className="text-center py-12">
                                    <p className="text-slate-500">No media assets found. Upload some to get started!</p>
                                </div>
                            ) : view === 'grid' ? (
                                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                    {filteredAssets.map(asset => (
                                        <Card key={asset.id} className={`relative group ${selectedAssets.includes(asset.id) ? 'border-blue-600' : ''}`} onClick={() => toggleAssetSelection(asset.id)}>
                                            <div className="absolute top-2 right-2 z-10">
                                                <Button size="icon" variant="destructive" className="h-7 w-7 opacity-0 group-hover:opacity-100" onClick={(e) => { e.stopPropagation(); handleDeleteAsset(asset.id); }}>
                                                    <Trash2 className="w-4 h-4"/>
                                                </Button>
                                            </div>
                                            <div className="aspect-square bg-slate-100 flex items-center justify-center rounded-t-lg overflow-hidden">
                                                 {asset.file_type.startsWith('image/') ? (
                                                    <img src={asset.file_url} alt={asset.file_name} className="w-full h-full object-cover" />
                                                ) : (
                                                    getFileIcon(asset.file_type)
                                                )}
                                            </div>
                                            <div className="p-2 text-xs">
                                                <p className="font-medium truncate">{asset.file_name}</p>
                                                <p className="text-slate-500">{`${(asset.size / 1024).toFixed(1)} KB`}</p>
                                            </div>
                                        </Card>
                                    ))}
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {filteredAssets.map(asset => (
                                         <div key={asset.id} className="flex items-center p-2 border rounded-lg hover:bg-slate-50">
                                            <div className="w-10 h-10 bg-slate-100 flex items-center justify-center rounded-md mr-3">
                                                {getFileIcon(asset.file_type)}
                                            </div>
                                            <div className="flex-grow">
                                                <p className="font-medium">{asset.file_name}</p>
                                                <p className="text-sm text-slate-500">{asset.file_type} &middot; {`${(asset.size / 1024).toFixed(1)} KB`}</p>
                                            </div>
                                            <Button size="sm" variant="ghost" onClick={() => handleDeleteAsset(asset.id)}><Trash2 className="w-4 h-4"/></Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="cloud-sync" className="mt-4">
                     <Card>
                        <CardHeader>
                            <CardTitle>Connect Cloud Storage</CardTitle>
                            <CardDescription>Sync your files from Google Drive, Dropbox, or OneDrive to use them across HeroOS.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <CloudConnectionCard 
                                name="Google Drive"
                                icon={<img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/integrations/google-drive.png" alt="Google Drive" className="w-12 h-12"/>}
                            />
                             <CloudConnectionCard 
                                name="Dropbox"
                                icon={<img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/integrations/dropbox.png" alt="Dropbox" className="w-12 h-12"/>}
                            />
                             <CloudConnectionCard 
                                name="OneDrive"
                                icon={<img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/integrations/onedrive.png" alt="OneDrive" className="w-12 h-12"/>}
                            />
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}