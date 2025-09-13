import React, { useEffect, useState } from 'react';
import { Loader2, AlertTriangle } from 'lucide-react';

export default function ARViewer({ glbUrl, usdzUrl, altText }) {
    const [scriptLoaded, setScriptLoaded] = useState(false);
    const [scriptError, setScriptError] = useState(false);

    useEffect(() => {
        if (window.customElements.get('model-viewer')) {
            setScriptLoaded(true);
            return;
        }

        const script = document.createElement('script');
        script.type = 'module';
        script.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js';
        script.async = true;
        
        const handleLoad = () => setScriptLoaded(true);
        const handleError = () => setScriptError(true);

        script.addEventListener('load', handleLoad);
        script.addEventListener('error', handleError);
        
        document.body.appendChild(script);

        return () => {
            script.removeEventListener('load', handleLoad);
            script.removeEventListener('error', handleError);
        };
    }, []);

    if (scriptError) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-red-600">
                <AlertTriangle className="w-12 h-12 mb-2" />
                <p>Failed to load 3D model viewer.</p>
            </div>
        );
    }

    if (!scriptLoaded) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
            </div>
        );
    }

    // This is a React workaround for using a web component with custom attributes
    const modelViewerElement = React.createElement(
        'model-viewer',
        {
            src: glbUrl,
            'ios-src': usdzUrl,
            alt: altText || 'A 3D model',
            ar: true,
            'camera-controls': true,
            'auto-rotate': true,
            class: 'w-full h-96'
        }
    );

    return modelViewerElement;
}