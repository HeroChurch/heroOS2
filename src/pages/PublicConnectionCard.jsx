import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Client, Ministry } from '@/api/entities';
import { Loader2, Video } from 'lucide-react';
import PublicFlowRunner from '../components/flows/PublicFlowRunner';

export default function PublicConnectionCardPage() {
  const [entity, setEntity] = useState(null); // Can be a Client or Ministry
  const [config, setConfig] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const loadData = async () => {
      try {
        const params = new URLSearchParams(location.search);
        const clientId = params.get('client_id');
        const ministryId = params.get('ministry_id');

        if (!clientId && !ministryId) {
          throw new Error('No client or ministry ID provided.');
        }

        let fetchedEntity;
        if (ministryId) {
          fetchedEntity = await Ministry.get(ministryId);
        } else {
          fetchedEntity = await Client.get(clientId);
        }
        
        if (!fetchedEntity) {
            throw new Error('Could not find the requested church or ministry.');
        }

        setEntity(fetchedEntity);
        setConfig(fetchedEntity.connection_card_config || {});

      } catch (err) {
        setError(err.message || 'Failed to load connection card.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [location.search]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50 text-red-600 p-4">
        <p>{error}</p>
      </div>
    );
  }

  const primaryColor = config?.primary_color || '#F9FAFB';

  return (
    <div style={{ backgroundColor: primaryColor }} className="min-h-screen p-4 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-xl shadow-2xl overflow-hidden">
            <div className="p-8 text-center">
                {config.logo_url && (
                    <img src={config.logo_url} alt="Logo" className="h-16 mx-auto mb-4 object-contain" />
                )}
                <h1 className="text-2xl font-bold" style={{ color: config.primary_color || '#1F2937' }}>
                    {config.title || 'Connect With Us'}
                </h1>
                <p className="text-slate-500 mt-2">{config.description || "We're so glad you're here!"}</p>
            </div>
            
            {config.video_url && (
                <div className="px-8 pb-4">
                    <div className="aspect-video bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden">
                        <iframe
                            className="w-full h-full"
                            src={config.video_url.replace("watch?v=", "embed/")}
                            title="Welcome Video"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        ></iframe>
                    </div>
                </div>
            )}
            
            <div className="p-8 bg-slate-50">
                {config.flow_id ? (
                    <PublicFlowRunner flowId={config.flow_id} />
                ) : (
                    <p className="text-center text-slate-500">No connection flow has been set up yet.</p>
                )}
            </div>
        </div>
    </div>
  );
}