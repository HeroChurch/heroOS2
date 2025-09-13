import React, { useState, useEffect } from 'react';
import { MediaAsset } from '@/api/entities';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Image as ImageIcon, Video, Upload, Search, FileUp } from 'lucide-react';
import { toast } from 'sonner';
import { UploadFile } from '@/api/integrations';

export default function MediaAssetBrowser({ isOpen, onClose, onSelect }) {
    const [assets, setAssets] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('images');

    const loadAssets = async () => {
        setIsLoading(true);
        try {
            const allAssets = await MediaAsset.list('-created_date');
            setAssets(allAssets);
        } catch (error) {
            toast.error("Failed to load media library.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen) {
            loadAssets();
        }
    }, [isOpen]);

    const handleUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        setIsUploading(true);
        try {
            const { file_url } = await UploadFile({ file });
            const newAsset = await MediaAsset.create({
                file_url,
                file_name: file.name,
                file_type: file.type,
                size: file.size,
                alt_text: '',
                tags: [],
            });
            setAssets(prev => [newAsset, ...prev]);
            toast.success("File uploaded successfully.");
        } catch (error) {
            toast.error("Upload failed.");
        } finally {
            setIsUploading(false);
        }
    };
    
    const filteredAssets = assets
        .filter(asset => {
            if (activeTab === 'images') return asset.file_type.startsWith('image/');
            if (activeTab === 'videos') return asset.file_type.startsWith('video/');
            return true;
        })
        .filter(asset => asset.file_name.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>Media Library</DialogTitle>
                    <DialogDescription>Select an image or video, or upload a new one.</DialogDescription>
                </DialogHeader>
                <div className="flex-1 flex flex-col overflow-hidden">
                     <div className="flex justify-between items-center gap-4 mb-4">
                        <div className="relative w-full max-w-sm">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Search media..." className="pl-8" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                        </div>
                        <Tabs value={activeTab} onValueChange={setActiveTab}>
                            <TabsList>
                                <TabsTrigger value="images"><ImageIcon className="w-4 h-4 mr-2"/>Images</TabsTrigger>
                                <TabsTrigger value="videos"><Video className="w-4 h-4 mr-2"/>Videos</TabsTrigger>
                            </TabsList>
                        </Tabs>
                        <Button asChild>
                            <label htmlFor="library-upload" className="cursor-pointer">
                                {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <FileUp className="w-4 h-4 mr-2"/>}
                                Upload
                            </label>
                        </Button>
                        <input type="file" id="library-upload" className="hidden" onChange={handleUpload} disabled={isUploading}/>
                    </div>

                    {isLoading ? (
                        <div className="flex-1 flex items-center justify-center">
                            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                        </div>
                    ) : (
                        <div className="flex-1 overflow-y-auto pr-2 -mr-2">
                             <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                {filteredAssets.map(asset => (
                                    <Card key={asset.id} className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => onSelect(asset)}>
                                        <CardContent className="p-0 aspect-square flex items-center justify-center bg-slate-50">
                                            {asset.file_type.startsWith('image/') ? (
                                                <img src={asset.file_url} alt={asset.file_name} className="w-full h-full object-cover rounded-t-lg"/>
                                            ) : (
                                                <div className="p-2 flex flex-col items-center justify-center text-center">
                                                    <Video className="w-8 h-8 text-slate-400"/>
                                                    <p className="text-xs mt-2 text-slate-600 break-words">{asset.file_name}</p>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                            {filteredAssets.length === 0 && (
                                <div className="text-center py-16">
                                    <p className="text-slate-500">No {activeTab} found.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}