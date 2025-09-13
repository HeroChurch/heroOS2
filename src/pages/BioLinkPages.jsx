
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Client, User, BioLinkPage, BioLink } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Plus, Link as LinkIcon, MoreHorizontal, Edit, Trash2, Copy, BarChart2, QrCode, Nfc } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import QRCodeGenerator from '../components/common/QRCodeGenerator';
import { toast } from 'sonner';

const BioLinkCard = ({ page, onDelete, onCopy }) => {
  const publicUrl = page.custom_domain ? `https://${page.custom_domain}` : `${window.location.origin}${createPageUrl(`PublicBioLink?slug=${page.slug}`)}`;
  const [isQrOpen, setIsQrOpen] = useState(false);

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>{page.title}</CardTitle>
            <CardDescription className="flex items-center gap-1 mt-1 text-blue-600 hover:underline">
              <LinkIcon className="w-3 h-3" />
              <a href={publicUrl} target="_blank" rel="noopener noreferrer">{page.slug}</a>
            </CardDescription>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon"><MoreHorizontal className="w-4 h-4" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem asChild><Link to={createPageUrl(`BioLinkEditor?id=${page.id}`)} className="flex items-center"><Edit className="w-4 h-4 mr-2"/>Edit Page Content</Link></DropdownMenuItem>
              <DropdownMenuItem onClick={() => onCopy(page.id)}><Copy className="w-4 h-4 mr-2"/>Duplicate</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete(page.id)} className="text-red-600"><Trash2 className="w-4 h-4 mr-2"/>Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="flex-grow flex items-center justify-between text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <BarChart2 className="w-4 h-4" />
          <span>{page.total_clicks || 0} clicks</span>
        </div>
        <Dialog open={isQrOpen} onOpenChange={setIsQrOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2"><QrCode className="w-4 h-4"/>QR Code</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>QR Code for {page.title}</DialogTitle>
                </DialogHeader>
                <QRCodeGenerator url={publicUrl} initialSettings={page.qr_code_settings} pageId={page.id} onSaveSettings={async (settings) => await BioLinkPage.update(page.id, { qr_code_settings: settings })} />
            </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default function BioLinkPages() {
  const [pages, setPages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [client, setClient] = useState(null);

  const fetchPages = useCallback(async () => {
    setIsLoading(true);
    try {
      const user = await User.me().catch(() => ({ client_id: "demo_client_123" }));
      if (user.client_id) {
        const [clientData, bioLinkPages] = await Promise.all([
          Client.get(user.client_id).catch(() => ({ id: "demo_client_123", name: "Demo Church" })),
          BioLinkPage.filter({ client_id: user.client_id }).catch(() => [
            {
              id: "bio_page_1",
              title: "Main Bio Link",
              slug: "demo-church",
              client_id: "demo_client_123",
              total_clicks: 147,
              qr_code_settings: { size: 200, color: "#000000" }
            }
          ]),
        ]);
        setClient(clientData);
        
        const pagesWithStats = await Promise.all(bioLinkPages.map(async page => {
            const links = await BioLink.filter({ bio_link_page_id: page.id });
            const totalClicks = links.reduce((acc, link) => acc + (link.click_count || 0), 0);
            return { ...page, link_count: links.length, total_clicks: totalClicks };
        }));

        setPages(pagesWithStats);
      }
    } catch (error) {
      console.error("Failed to fetch Bio Link pages:", error);
      toast.error("Failed to load Bio Link Pages.");
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  const handleCreateNew = async () => {
    if (!client) return;
    try {
      const newPage = await BioLinkPage.create({
        client_id: client.id,
        title: 'My New Link Page',
        slug: `page-${Date.now()}`,
        theme_settings: {},
        qr_code_settings: {}
      });
      window.location.href = createPageUrl(`BioLinkEditor?id=${newPage.id}`);
    } catch (error) {
      console.error("Failed to create new page:", error);
      toast.error("Failed to create new page.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this page and all its links?')) {
      try {
        await BioLinkPage.delete(id);
        toast.success("Page deleted successfully.");
        fetchPages();
      } catch (error) {
        console.error("Failed to delete page:", error);
        toast.error("Failed to delete page.");
      }
    }
  };

  const handleDuplicate = async (id) => {
    try {
      const originalPage = await BioLinkPage.get(id);
      const { id: oldId, slug, ...pageData } = originalPage;
      const newPageData = {
        ...pageData,
        title: `${originalPage.title} (Copy)`,
        slug: `${originalPage.slug}-copy-${Date.now()}`
      };
      const newPage = await BioLinkPage.create(newPageData);
      
      const originalLinks = await BioLink.filter({ bio_link_page_id: id });
      if (originalLinks.length > 0) {
          const newLinksData = originalLinks.map(link => {
              const { id: oldLinkId, bio_link_page_id, ...linkData } = link;
              return { ...linkData, bio_link_page_id: newPage.id };
          });
          await BioLink.bulkCreate(newLinksData);
      }
      toast.success("Page duplicated!");
      fetchPages();
    } catch (error) {
      console.error("Failed to duplicate page:", error);
      toast.error("Failed to duplicate page.");
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Bio Link Pages</h1>
          <p className="text-slate-600 mt-1">Create and manage your 'link in bio' pages. These are the destinations for your physical NFC tags.</p>
        </div>
        <div className="flex gap-2">
            <Link to={createPageUrl("PhysicalTags")}>
                <Button variant="outline"><Nfc className="w-4 h-4 mr-2" /> Design Physical Tags</Button>
            </Link>
            <Button onClick={handleCreateNew} disabled={!client}>
              <Plus className="w-4 h-4 mr-2" />
              Create New Page
            </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-40 w-full" />)}
        </div>
      ) : pages.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pages.map(page => (
            <BioLinkCard key={page.id} page={page} onDelete={handleDelete} onCopy={handleDuplicate} />
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
          <CardHeader>
            <CardTitle>No Bio Link pages yet</CardTitle>
            <CardDescription>Click "Create New Page" to get started.</CardDescription>
          </CardHeader>
        </Card>
      )}
    </div>
  );
}
