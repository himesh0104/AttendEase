import { useState, useEffect, useRef } from "react";
import { Html5Qrcode } from 'html5-qrcode';
import { QrCode, Camera, CheckCircle, AlertCircle, Loader2, Scan, X, RefreshCw } from 'lucide-react';
import { toast } from 'react-hot-toast';

const QRScanner = ({ studentId, onSuccess, onError }) => {
  const [scannedData, setScannedData] = useState(null);
  const [error, setError] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState('ready'); // ready, scanning, processing, success, error
  const [manualSessionId, setManualSessionId] = useState('');
  const [scanHistory, setScanHistory] = useState([]);
  const videoRef = useRef(null);
  const html5QrCodeRef = useRef(null);
  const scannerContainerRef = useRef(null);

  useEffect(() => {
    return () => {
      stopScanning();
    };
  }, []);

  const stopScanning = async () => {
    if (html5QrCodeRef.current) {
      try {
        await html5QrCodeRef.current.stop();
        await html5QrCodeRef.current.clear();
        html5QrCodeRef.current = null;
      } catch (err) {
        console.log('Error stopping scanner:', err);
      }
    }
    setIsScanning(false);
    setStatus('ready');
  };

  const startScanning = async () => {
    setError(null);
    setScannedData(null);
    setIsScanning(true);
    setStatus('scanning');
    
    try {
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode('qr-scanner-video');
      }
      
      // Enhanced scanner configuration for better detection
      const config = {
        fps: 15,
        qrbox: { width: 280, height: 280 },
        aspectRatio: 1.0,
        disableFlip: false,
        videoConstraints: {
          facingMode: 'environment',
          advanced: [{ focusMode: 'continuous' }]
        }
      };
      
      await html5QrCodeRef.current.start(
        { facingMode: 'environment' },
        config,
        (decodedText) => {
          if (!isProcessing) {
            handleScan(decodedText);
          }
        },
        (err) => {
          // Ignore frequent scanning errors to reduce noise
        }
      );
    } catch (err) {
      console.error('Scanner start error:', err);
      setError(`Failed to start camera: ${err.message || err}`);
      setStatus('error');
      setIsScanning(false);
    }
  };

  const handleScan = async (result) => {
    if (isProcessing || !result) return;
    
    setIsProcessing(true);
    setStatus('processing');
    
    try {
      let sessionId = result;
      let qrData = null;
      
      // Try to parse as JSON first (faculty-generated QR codes)
      try {
        qrData = JSON.parse(result);
        if (qrData.sessionId) {
          sessionId = qrData.sessionId;
        } else if (qrData.sessionToken) {
          sessionId = qrData.sessionToken;
        } else if (qrData.id) {
          sessionId = qrData.id;
        }
      } catch {
        // If not JSON, treat as plain session ID
        sessionId = result.trim();
      }
      
      if (!sessionId || sessionId === '') {
        throw new Error('Invalid QR code: No session ID found');
      }
      
      setScannedData({
        sessionId,
        courseName: qrData?.courseName || 'Unknown Course',
        courseCode: qrData?.courseCode || 'N/A',
        timestamp: new Date().toISOString(),
        rawData: result
      });
      
      // Mark attendance
      const response = await fetch('/api/student/scan-qr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ sessionId, studentId })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to mark attendance');
      }
      
      // Success!
      setStatus('success');
      setScanHistory(prev => [{
        id: Date.now(),
        sessionId,
        courseName: qrData?.courseName || 'Unknown Course',
        timestamp: new Date().toISOString(),
        success: true
      }, ...prev.slice(0, 4)]); // Keep last 5 scans
      
      toast.success(data.message || 'Attendance marked successfully!');
      onSuccess?.(data);
      
      // Auto-stop scanning after success
      setTimeout(() => {
        stopScanning();
        setIsProcessing(false);
      }, 2000);
      
    } catch (error) {
      console.error('Scan processing error:', error);
      setError(error.message || 'Failed to process QR code');
      setStatus('error');
      setScanHistory(prev => [{
        id: Date.now(),
        sessionId: 'Failed scan',
        courseName: 'Error',
        timestamp: new Date().toISOString(),
        success: false,
        error: error.message
      }, ...prev.slice(0, 4)]);
      
      toast.error(error.message || 'Failed to mark attendance');
      onError?.(error);
      setIsProcessing(false);
    }
  };
  
  const handleManualSubmit = () => {
    if (manualSessionId.trim()) {
      handleScan(manualSessionId.trim());
      setManualSessionId('');
    }
  };
  
  const resetScanner = () => {
    setError(null);
    setScannedData(null);
    setStatus('ready');
    setIsProcessing(false);
  };
  
  const getStatusDisplay = () => {
    switch (status) {
      case 'scanning':
        return {
          icon: <QrCode className="h-6 w-6 text-blue-400 animate-pulse" />,
          text: 'Scanning for QR code...',
          color: 'text-blue-400'
        };
      case 'processing':
        return {
          icon: <Loader2 className="h-6 w-6 text-purple-400 animate-spin" />,
          text: 'Processing attendance...',
          color: 'text-purple-400'
        };
      case 'success':
        return {
          icon: <CheckCircle className="h-6 w-6 text-green-400" />,
          text: 'Attendance marked successfully!',
          color: 'text-green-400'
        };
      case 'error':
        return {
          icon: <AlertCircle className="h-6 w-6 text-red-400" />,
          text: error || 'Scanner error',
          color: 'text-red-400'
        };
      default:
        return {
          icon: <Camera className="h-6 w-6 text-gray-400" />,
          text: 'Ready to scan',
          color: 'text-gray-400'
        };
    }
  };
  
  const statusDisplay = getStatusDisplay();

  return (
    <div className="bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 rounded-2xl shadow-2xl border border-white/10 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <QrCode className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">QR Code Scanner</h2>
              <p className="text-purple-100 text-sm">Scan to mark attendance</p>
            </div>
          </div>
          {isScanning && (
            <button
              onClick={stopScanning}
              className="p-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg transition-colors"
            >
              <X className="h-5 w-5 text-red-300" />
            </button>
          )}
        </div>
      </div>
      
      <div className="p-6">
        {/* Status Bar */}
        <div className={`flex items-center gap-3 px-4 py-3 rounded-xl mb-6 transition-all duration-300 ${
          status === 'success' ? 'bg-green-500/10 border border-green-400/30' :
          status === 'error' ? 'bg-red-500/10 border border-red-400/30' :
          status === 'processing' ? 'bg-purple-500/10 border border-purple-400/30' :
          status === 'scanning' ? 'bg-blue-500/10 border border-blue-400/30' :
          'bg-slate-800/40 border border-white/10'
        }`}>
          {statusDisplay.icon}
          <span className={`font-medium ${statusDisplay.color}`}>
            {statusDisplay.text}
          </span>
        </div>
        
        {/* Scanner Container */}
        <div className="relative mb-6">
          <div 
            ref={scannerContainerRef}
            className="relative aspect-square max-w-sm mx-auto bg-black/30 rounded-2xl overflow-hidden border-2 border-white/10 shadow-lg"
          >
            <div id="qr-scanner-video" ref={videoRef} className="w-full h-full" />
            
            {/* Scanning Overlay */}
            {isScanning && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-72 h-72 border-4 border-purple-500 rounded-2xl animate-pulse opacity-80" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-48 h-48 border-2 border-purple-400 rounded-2xl" />
                </div>
                {/* Corner indicators */}
                <div className="absolute top-8 left-8 w-8 h-8 border-l-4 border-t-4 border-purple-400 rounded-tl-lg" />
                <div className="absolute top-8 right-8 w-8 h-8 border-r-4 border-t-4 border-purple-400 rounded-tr-lg" />
                <div className="absolute bottom-8 left-8 w-8 h-8 border-l-4 border-b-4 border-purple-400 rounded-bl-lg" />
                <div className="absolute bottom-8 right-8 w-8 h-8 border-r-4 border-b-4 border-purple-400 rounded-br-lg" />
              </div>
            )}
            
            {/* Processing Overlay */}
            {isProcessing && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                <div className="text-center">
                  <Loader2 className="h-12 w-12 animate-spin text-purple-400 mx-auto mb-3" />
                  <p className="text-white font-medium">Processing...</p>
                </div>
              </div>
            )}
            
            {/* Success Overlay */}
            {status === 'success' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70">
                <CheckCircle className="h-16 w-16 text-green-400 mb-3 animate-bounce" />
                <p className="text-green-200 font-bold text-lg">Success!</p>
                <p className="text-green-300 text-sm">Attendance marked</p>
              </div>
            )}
            
            {/* Ready State */}
            {!isScanning && !isProcessing && status === 'ready' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <Camera className="h-16 w-16 text-white/60 mb-3" />
                <p className="text-white/70 text-lg font-medium">Camera Ready</p>
                <p className="text-white/50 text-sm">Tap to start scanning</p>
              </div>
            )}
          </div>
        </div>
        
        {/* Controls */}
        <div className="space-y-4">
          {!isScanning ? (
            <div className="space-y-4">
              <button
                onClick={startScanning}
                disabled={isProcessing}
                className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 disabled:from-gray-500 disabled:to-gray-600 text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:shadow-purple-500/25 transition-all duration-200 flex items-center justify-center gap-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Scan className="h-6 w-6" />
                Start Scanning
              </button>
              
              {/* Manual Input */}
              <div className="bg-slate-800/40 rounded-xl p-4 border border-white/10">
                <p className="text-white/70 text-sm mb-3 text-center">Or enter session ID manually:</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter session ID"
                    value={manualSessionId}
                    onChange={(e) => setManualSessionId(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleManualSubmit()}
                    className="flex-1 bg-white/10 text-white placeholder-white/50 rounded-lg px-4 py-3 border border-white/20 focus:border-purple-400 outline-none transition-colors"
                  />
                  <button
                    onClick={handleManualSubmit}
                    disabled={!manualSessionId.trim() || isProcessing}
                    className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 disabled:from-gray-500 disabled:to-gray-600 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    Submit
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              onClick={stopScanning}
              disabled={isProcessing}
              className="w-full bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-semibold py-4 px-6 rounded-xl shadow-lg transition-all duration-200 flex items-center justify-center gap-3 text-lg disabled:opacity-50"
            >
              <X className="h-6 w-6" />
              Stop Scanning
            </button>
          )}
          
          {/* Reset Button */}
          {(error || status === 'success') && (
            <button
              onClick={resetScanner}
              className="w-full bg-slate-700 hover:bg-slate-600 text-white font-medium py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCw className="h-5 w-5" />
              Reset Scanner
            </button>
          )}
        </div>
        
        {/* Scan History */}
        {scanHistory.length > 0 && (
          <div className="mt-6 bg-slate-800/40 rounded-xl p-4 border border-white/10">
            <h3 className="text-white font-medium mb-3 flex items-center gap-2">
              <QrCode className="h-5 w-5 text-purple-400" />
              Recent Scans
            </h3>
            <div className="space-y-2">
              {scanHistory.map((scan) => (
                <div key={scan.id} className={`flex items-center justify-between p-3 rounded-lg ${
                  scan.success ? 'bg-green-500/10 border border-green-400/20' : 'bg-red-500/10 border border-red-400/20'
                }`}>
                  <div className="flex items-center gap-3">
                    {scan.success ? (
                      <CheckCircle className="h-4 w-4 text-green-400" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-red-400" />
                    )}
                    <div>
                      <p className={`font-medium text-sm ${
                        scan.success ? 'text-green-200' : 'text-red-200'
                      }`}>
                        {scan.courseName}
                      </p>
                      <p className="text-white/50 text-xs">
                        {new Date(scan.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Success Details */}
        {scannedData && status === 'success' && (
          <div className="mt-6 bg-green-500/10 border border-green-400/30 rounded-xl p-4">
            <h3 className="text-green-200 font-medium mb-3 flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Attendance Marked
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-white/70">Course:</span>
                <span className="text-green-200">{scannedData.courseName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/70">Code:</span>
                <span className="text-green-200">{scannedData.courseCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/70">Session ID:</span>
                <span className="text-green-200 font-mono text-xs">{scannedData.sessionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/70">Time:</span>
                <span className="text-green-200">{new Date(scannedData.timestamp).toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QRScanner;
