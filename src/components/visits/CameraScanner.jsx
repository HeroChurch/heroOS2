import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { AlertCircle, Camera, RefreshCw } from 'lucide-react';

export default function CameraScanner({ onScanSuccess, onScanError, expectedType = 'visit' }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState('');
  const [stream, setStream] = useState(null);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      setError('');
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment', // Use back camera on mobile
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });
      
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play();
      }
      
      // Start scanning after camera is ready
      setTimeout(() => {
        startScanning();
      }, 1000);
    } catch (err) {
      console.error('Camera error:', err);
      setError('Unable to access camera. Please check permissions.');
      onScanError?.(err);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsScanning(false);
  };

  const startScanning = () => {
    setIsScanning(true);
    scanQRCode();
  };

  const scanQRCode = () => {
    if (!isScanning || !videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0);

      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      
      // In a real implementation, you'd use a QR code detection library here
      // For now, we'll simulate QR code detection
      try {
        // This would normally use a library like jsQR or qr-scanner
        const qrData = detectQRCode(imageData);
        if (qrData) {
          handleQRDetected(qrData);
          return;
        }
      } catch (err) {
        console.error('QR detection error:', err);
      }
    }

    // Continue scanning
    if (isScanning) {
      requestAnimationFrame(scanQRCode);
    }
  };

  // Simulated QR code detection - in real app, use jsQR library
  const detectQRCode = (imageData) => {
    // This would normally process the image data to find QR codes
    // For demo purposes, we'll return null (no QR code found)
    return null;
  };

  const handleQRDetected = (qrData) => {
    try {
      const parsedData = JSON.parse(qrData);
      
      // Validate the QR code format
      if (parsedData.type === expectedType && parsedData.visitor_name) {
        setIsScanning(false);
        onScanSuccess?.(parsedData);
      } else {
        throw new Error('Invalid QR code format');
      }
    } catch (err) {
      console.error('QR parse error:', err);
      onScanError?.(err);
      setError('Invalid QR code. Please try scanning a valid connection card.');
    }
  };

  const retryCamera = () => {
    stopCamera();
    startCamera();
  };

  return (
    <div className="relative bg-black rounded-lg overflow-hidden">
      <div className="aspect-square relative">
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          playsInline
          muted
        />
        <canvas ref={canvasRef} className="hidden" />
        
        {/* Scanning overlay */}
        <div className="absolute inset-0 border-2 border-white/30 rounded-lg">
          <div className="absolute inset-4 border-2 border-white rounded-lg">
            {/* Corner indicators */}
            <div className="absolute top-0 left-0 w-6 h-6 border-l-4 border-t-4 border-blue-500"></div>
            <div className="absolute top-0 right-0 w-6 h-6 border-r-4 border-t-4 border-blue-500"></div>
            <div className="absolute bottom-0 left-0 w-6 h-6 border-l-4 border-b-4 border-blue-500"></div>
            <div className="absolute bottom-0 right-0 w-6 h-6 border-r-4 border-b-4 border-blue-500"></div>
          </div>
          
          {/* Scanning animation */}
          {isScanning && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-pulse"></div>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="absolute inset-0 bg-red-900/80 flex items-center justify-center p-4">
          <div className="text-center text-white">
            <AlertCircle className="w-8 h-8 mx-auto mb-2" />
            <p className="text-sm mb-3">{error}</p>
            <Button onClick={retryCamera} variant="secondary" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry
            </Button>
          </div>
        </div>
      )}

      {!isScanning && !error && (
        <div className="absolute inset-0 bg-slate-900/80 flex items-center justify-center">
          <div className="text-center text-white">
            <Camera className="w-8 h-8 mx-auto mb-2" />
            <p className="text-sm">Starting camera...</p>
          </div>
        </div>
      )}
    </div>
  );
}