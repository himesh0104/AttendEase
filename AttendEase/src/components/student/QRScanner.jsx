import { useEffect, useRef, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Html5Qrcode, Html5QrcodeScanType, Html5QrcodeScannerState } from "html5-qrcode";
import { toast } from 'react-hot-toast';
import { useStudent } from '../../contexts/StudentContext';
import { 
  AlertCircle, 
  CheckCircle, 
  Loader2, 
  QrCode, 
  Camera, 
  X, 
  RefreshCw,
  Scan,
  Zap
} from 'lucide-react';

const QRScanner = () => {
  const scannerRef = useRef(null);
  const html5QrCodeRef = useRef(null);
  const lastScanTimeRef = useRef(0);
  const scanCooldownRef = useRef(false);
  const isStartingRef = useRef(false);

  const [isScanning, setIsScanning] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('ready');
  const [manualSessionId, setManualSessionId] = useState('');
  const [scanHistory, setScanHistory] = useState([]);
  const [lastScanResult, setLastScanResult] = useState(null);
  const [httpWarning, setHttpWarning] = useState(false);

  const { markAttendance } = useStudent();

  // Cleanup function
  const cleanup = useCallback(async () => {
    if (html5QrCodeRef.current) {
      try {
        const isScanningNow = html5QrCodeRef.current.getState() === Html5QrcodeScannerState.SCANNING;
        if (isScanningNow) {
          await html5QrCodeRef.current.stop();
        }
        await html5QrCodeRef.current.clear();
        html5QrCodeRef.current = null;
      } catch (error) {
        console.log('Cleanup error:', error);
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  const stopScanning = async () => {
    try {
      setIsScanning(false);
      setStatus('ready');
      setError('');
      scanCooldownRef.current = false;
      await cleanup();
    } catch (error) {
      console.error('Stop scanning error:', error);
    }
  };

  // Define onScanSuccess and onScanError outside startScanning for reuse
  const onScanSuccess = (decodedText, decodedResult) => {
    const now = Date.now();

    console.log('QR Code detected successfully:', {
      decodedText,
      decodedResult,
      timestamp: new Date().toISOString()
    });

    // Check if we're already processing
    if (isProcessing) {
      console.log('Already processing, ignoring scan');
      return;
    }

    // Check cooldown (but don't set it yet)
    if (scanCooldownRef.current || (now - lastScanTimeRef.current) < 1000) {
      console.log('Scan cooldown active, ignoring scan');
      return;
    }

    // Set cooldown and last scan time
    lastScanTimeRef.current = now;
    scanCooldownRef.current = true;

    navigator.vibrate && navigator.vibrate([50, 30, 50]);

    console.log('Processing QR code:', decodedText);
    handleQRDetected(decodedText, decodedResult);
  };

  const onScanError = (errorMessage) => {
    // Only log meaningful errors, not the constant "No QR code found" messages
    if (!errorMessage.includes('NotFoundException') &&
        !errorMessage.includes('No MultiFormat Readers') &&
        !errorMessage.includes('No QR code found') &&
        !errorMessage.includes('No MultiFormat Readers')) {
      console.log('Scan error:', errorMessage);
    }
  };

  const startScanning = async () => {
  if (isStartingRef.current) {
    console.warn("Scanner is already starting");
    return;
  }

  if (html5QrCodeRef.current) {
    const state = html5QrCodeRef.current.getState();
    if (state === Html5QrcodeScannerState.SCANNING || state === Html5QrcodeScannerState.STARTING) {
      console.warn("Scanner already running or starting");
      return;
    }
    if (state === Html5QrcodeScannerState.STOPPING) {
      console.warn("Scanner is stopping, wait...");
      return;
    }
  }

  isStartingRef.current = true;
  setError('');
  setStatus('scanning');
  scanCooldownRef.current = false;

  try {
    if (!html5QrCodeRef.current) {
      html5QrCodeRef.current = new Html5Qrcode("qr-reader");
    }

    const config = {
      fps: 10,
      qrbox: (viewfinderWidth, viewfinderHeight) => {
        const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
        return {
          width: minEdge * 0.7,
          height: minEdge * 0.7
        };
      },
      aspectRatio: 1.0,
      supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA],
      showTorchButtonIfSupported: true,
      showZoomSliderIfSupported: true,
      defaultZoomValueIfSupported: 2,
      useBarCodeDetectorIfSupported: true
    };


    try {
      await html5QrCodeRef.current.start(
        { facingMode: "environment" },
        config,
        onScanSuccess,
        onScanError
      );
      console.log('QR Scanner started with environment camera');
    } catch (err) {
      console.warn("Environment camera failed, trying user/front camera:", err);
      await html5QrCodeRef.current.start(
        { facingMode: "user" },
        config,
        onScanSuccess,
        onScanError
      );
      console.log('QR Scanner started with user/front camera');
    }

    setIsScanning(true);
    setStatus("scanning");
    setError('');
  } catch (err) {
    console.error("Failed to start QR scanner:", err);
    setError(err.message || "Failed to start camera");
    setStatus("error");
    toast.error(err.message || "Failed to start camera");
  } finally {
    isStartingRef.current = false;
  }
};


  const handleQRDetected = async (decodedText, decodedResult) => {
    console.log('handleQRDetected called with:', {
      decodedText,
      isProcessing,
      cooldown: scanCooldownRef.current
    });

    // Double-check if we're already processing (safety check)
    if (isProcessing) {
      console.log('Skipping processing - already processing');
      return;
    }

    console.log('Starting QR processing for:', decodedText);
    setIsProcessing(true);
    setStatus('processing');

    navigator.vibrate && navigator.vibrate([100, 50, 100]);

    try {
      let sessionId = decodedText.trim();
      let qrData = null;

      // First, try to parse as JSON (for structured QR codes)
      try {
        qrData = JSON.parse(decodedText);
        if (qrData.sessionId) {
          sessionId = qrData.sessionId;
        } else if (qrData.sessionToken) {
          sessionId = qrData.sessionToken;
        } else if (qrData.id) {
          sessionId = qrData.id;
        }
      } catch {
        // If JSON parsing fails, treat as plain text (UUID or session ID)
        sessionId = decodedText.trim();
      }

      // Validate session ID
      if (!sessionId || sessionId === '') {
        throw new Error('Invalid QR code: No session ID found');
      }

      // Check if it's a valid UUID format (36 characters with hyphens)
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const isValidUUID = uuidRegex.test(sessionId);
      const isValidSessionId = sessionId.length >= 5 && sessionId.length <= 100;

      if (!isValidUUID && !isValidSessionId) {
        throw new Error('Invalid session ID format. Expected UUID or valid session ID.');
      }

      console.log('Validated session ID:', sessionId, 'isValidUUID:', isValidUUID);

      setLastScanResult({
        sessionId,
        courseName: qrData?.courseName || qrData?.course || 'Attendance Session',
        courseCode: qrData?.courseCode || qrData?.code || 'N/A',
        timestamp: new Date().toISOString(),
        rawData: decodedText
      });

      console.log('Attempting to mark attendance for session:', sessionId);
      const attendanceResult = await markAttendance(sessionId);
      console.log('Attendance marking result:', attendanceResult);

      setStatus('success');

      setScanHistory(prev => [{
        id: Date.now(),
        sessionId,
        courseName: qrData?.courseName || 'Attendance Session',
        timestamp: new Date().toISOString(),
        success: true
      }, ...prev.slice(0, 4)]);

      // Show immediate success feedback
      toast.success('🎉 Attendance marked successfully!', {
        duration: 4000,
        icon: '✅',
        style: {
          background: '#10b981',
          color: '#fff',
          fontSize: '16px',
          fontWeight: 'bold',
        },
      });

      // Reset cooldown immediately after successful processing
      scanCooldownRef.current = false;
      
      // Stop scanning after a short delay to show success state
      setTimeout(async () => {
        await stopScanning();
        setIsProcessing(false);
      }, 3000);

    } catch (error) {
      console.error('Attendance marking error:', error);
      console.error('Error details:', {
        message: error.message,
        sessionId: sessionId || 'Unknown',
        rawQRData: decodedText
      });
      
      setStatus('error');
      
      // Provide more specific error messages
      let errorMessage = error.message || 'Failed to mark attendance';
      if (error.message?.includes('QR session not found')) {
        errorMessage = 'QR session not found. The session may have expired or the QR code is invalid.';
      } else if (error.message?.includes('not active')) {
        errorMessage = 'QR session is not active. Please check if the session is still valid.';
      } else if (error.message?.includes('already marked')) {
        errorMessage = 'Attendance already marked for this session.';
      } else if (error.message?.includes('Invalid session ID')) {
        errorMessage = 'Invalid QR code format. Please scan a valid attendance QR code.';
      }
      
      setError(errorMessage);

      setScanHistory(prev => [{
        id: Date.now(),
        sessionId: sessionId || 'Unknown',
        courseName: 'Failed Scan',
        timestamp: new Date().toISOString(),
        success: false,
        error: errorMessage
      }, ...prev.slice(0, 4)]);

      toast.error(errorMessage, {
        duration: 5000,
        icon: '❌',
        style: {
          background: '#ef4444',
          color: '#fff',
        },
      });

      // Reset cooldown and processing state
      setIsProcessing(false);
      scanCooldownRef.current = false;

      setTimeout(() => {
        if (isScanning) {
          setStatus('scanning');
          setError('');
        }
      }, 3000);
    }
  };

  const handleManualSubmit = () => {
    if (manualSessionId.trim()) {
      handleQRDetected(manualSessionId.trim(), null);
      setManualSessionId('');
    }
  };

  const resetScanner = () => {
    setError('');
    setStatus('ready');
    setLastScanResult(null);
    setIsProcessing(false);
    scanCooldownRef.current = false;
    lastScanTimeRef.current = 0;
  };

  const getStatusConfig = () => {
    switch (status) {
      case 'scanning':
        return {
          icon: <QrCode className="h-6 w-6 text-blue-400 animate-pulse" />,
          text: 'Scanning for QR code...',
          color: 'text-blue-400',
          bgColor: 'bg-blue-500/10 border-blue-400/30'
        };
      case 'processing':
        return {
          icon: <Loader2 className="h-6 w-6 text-purple-400 animate-spin" />,
          text: 'Processing attendance...',
          color: 'text-purple-400',
          bgColor: 'bg-purple-500/10 border-purple-400/30'
        };
      case 'success':
        return {
          icon: <CheckCircle className="h-6 w-6 text-green-400" />,
          text: 'Attendance marked successfully!',
          color: 'text-green-400',
          bgColor: 'bg-green-500/10 border-green-400/30'
        };
      case 'error':
        return {
          icon: <AlertCircle className="h-6 w-6 text-red-400" />,
          text: error || 'Scanner error',
          color: 'text-red-400',
          bgColor: 'bg-red-500/10 border-red-400/30'
        };
      default:
        return {
          icon: <Camera className="h-6 w-6 text-slate-400" />,
          text: 'Ready to scan',
          color: 'text-slate-400',
          bgColor: 'bg-slate-800/40 border-white/10'
        };
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <div className="w-full max-w-2xl mx-auto">
      <Card className="bg-gradient-to-br from-slate-900/95 via-purple-900/95 to-slate-900/95 backdrop-blur-lg border border-white/10 shadow-2xl overflow-hidden">
        {/* Enhanced Header */}
        <CardHeader className="bg-gradient-to-r from-purple-600 to-blue-600 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-blue-600/20 animate-pulse"></div>
          <div className="relative z-10">
            <CardTitle className="text-2xl font-bold flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                <QrCode className="h-6 w-6" />
              </div>
              <div>
                <div className="text-2xl">QR Scanner</div>
                <div className="text-sm text-purple-100 font-normal">
                  Scan to mark attendance • High-Speed Mode
                </div>
              </div>
              {isScanning && (
                <button
                  onClick={stopScanning}
                  className="ml-auto p-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </CardTitle>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          {/* HTTP Warning */}
          {httpWarning && (
            <div className="bg-yellow-500/10 border border-yellow-400/30 rounded-xl p-4 mb-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-yellow-400 mt-0.5" />
                <div>
                  <p className="text-yellow-200 font-medium mb-2">Camera access may not work on HTTP</p>
                  <ul className="text-yellow-200/80 text-sm space-y-1">
                    <li>• Browsers require HTTPS for camera access on most sites</li>
                    <li>• Camera will work on HTTP only for localhost (development)</li>
                    <li>• For full functionality, use HTTPS or manual input</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
          {/* Status Bar */}
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-300 ${statusConfig.bgColor}`}>
            {statusConfig.icon}
            <span className={`font-medium ${statusConfig.color}`}>
              {statusConfig.text}
            </span>
            {isScanning && (
              <div className="ml-auto">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-xs text-green-400 font-medium">30 FPS</span>
                </div>
              </div>
            )}
          </div>

          {/* Debug Information */}
          {process.env.NODE_ENV === 'development' && (
            <div className="bg-slate-800/40 rounded-xl p-4 border border-white/10">
              <h3 className="text-white font-medium mb-3 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-blue-400" />
                Debug Information
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-white/70">Scanner State:</span>
                  <span className="text-white">{isScanning ? 'Scanning' : 'Ready'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/70">Processing:</span>
                  <span className="text-white">{isProcessing ? 'Yes' : 'No'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/70">Cooldown:</span>
                  <span className="text-white">{scanCooldownRef.current ? 'Active' : 'Inactive'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/70">Last Scan Time:</span>
                  <span className="text-white">{lastScanTimeRef.current ? new Date(lastScanTimeRef.current).toLocaleTimeString() : 'Never'}</span>
                </div>
                {html5QrCodeRef.current && (
                  <div className="flex justify-between">
                    <span className="text-white/70">Scanner Instance:</span>
                    <span className="text-white">Active</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Scanner Container */}
          <div className="relative">
            <div className="relative w-full bg-black/50 rounded-2xl overflow-hidden border-2 border-white/10 shadow-inner" style={{ height: '400px' }}>
              <div 
                id="qr-reader" 
                ref={scannerRef} 
                className="w-full h-full"
                style={{ 
                  minHeight: '400px',
                  maxHeight: '400px'
                }}
              />
              
              {isScanning && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  {/* Scanning overlay with better proportions */}
                  <div className="w-72 h-72 border-4 border-purple-500/60 rounded-3xl animate-pulse"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-56 h-56 border-2 border-purple-300/80 rounded-2xl"></div>
                  </div>
                  {/* Corner indicators */}
                  <div className="absolute top-8 left-8 w-8 h-8 border-l-4 border-t-4 border-purple-400 rounded-tl-xl"></div>
                  <div className="absolute top-8 right-8 w-8 h-8 border-r-4 border-t-4 border-purple-400 rounded-tr-xl"></div>
                  <div className="absolute bottom-8 left-8 w-8 h-8 border-l-4 border-b-4 border-purple-400 rounded-bl-xl"></div>
                  <div className="absolute bottom-8 right-8 w-8 h-8 border-r-4 border-b-4 border-purple-400 rounded-br-xl"></div>
                  {/* Scanning line */}
                  <div className="absolute top-1/2 left-1/4 right-1/4 h-1 bg-gradient-to-r from-transparent via-purple-400 to-transparent animate-pulse"></div>
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-purple-400 rounded-full animate-ping"></div>
                </div>
              )}

              {isProcessing && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm">
                  <div className="text-center">
                    <Loader2 className="h-12 w-12 animate-spin text-purple-400 mx-auto mb-3" />
                    <p className="text-white font-semibold">Processing...</p>
                    <p className="text-white/60 text-sm">Marking attendance</p>
                  </div>
                </div>
              )}

              {status === 'success' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-green-900/90 backdrop-blur-sm">
                  <div className="text-center animate-fade-in">
                    <CheckCircle className="h-24 w-24 text-green-400 mb-4 animate-bounce" />
                    <p className="text-green-100 font-bold text-2xl mb-2">Attendance Marked!</p>
                    <p className="text-green-200 text-lg mb-3">Successfully recorded</p>
                    <div className="flex items-center justify-center gap-2 mt-3">
                      <Zap className="h-5 w-5 text-yellow-400" />
                      <span className="text-yellow-200 text-sm font-medium">Scanner stopping automatically</span>
                    </div>
                  </div>
                </div>
              )}

              {!isScanning && !isProcessing && status === 'ready' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <Camera className="h-16 w-16 text-white/40 mb-4" />
                  <p className="text-white/60 text-lg font-medium">High-Speed Scanner Ready</p>
                  <p className="text-white/40 text-sm">Tap Start Scanning below</p>
                </div>
              )}

              {status === 'error' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70">
                  <AlertCircle className="h-16 w-16 text-red-400 mb-4" />
                  <p className="text-red-200 font-bold text-lg text-center px-4">Scanner Error</p>
                  <p className="text-red-300 text-sm text-center px-4 mt-2">{error}</p>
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
                  disabled={isProcessing || isStartingRef.current}
                  className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 disabled:from-gray-500 disabled:to-gray-600 text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:shadow-purple-500/25 transition-all duration-200 text-lg disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  <Scan className="h-6 w-6 mr-3 group-hover:animate-pulse" />
                  Start High-Speed Scanning
                  <Zap className="h-5 w-5 ml-2 text-yellow-300" />
                </button>

                {/* Manual Input Section */}
                <div className="bg-slate-800/40 rounded-xl p-4 border border-white/10">
                  <p className="text-white/70 text-sm mb-3 text-center font-medium">
                    Or enter session ID manually:
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      placeholder="Enter session ID or paste here"
                      value={manualSessionId}
                      onChange={(e) => setManualSessionId(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleManualSubmit()}
                      className="flex-1 bg-white/10 text-white placeholder-white/50 rounded-lg px-4 py-3 border border-white/20 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 outline-none transition-all duration-200"
                    />
                    <button
                      onClick={handleManualSubmit}
                      disabled={!manualSessionId.trim() || isProcessing}
                      className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 disabled:from-gray-500 disabled:to-gray-600 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 sm:w-auto w-full"
                    >
                      Submit
                    </button>
                  </div>
                  
                  {/* Test Buttons for specific UUIDs */}
                  <div className="mt-3 pt-3 border-t border-white/10 space-y-2">
                    <button
                      onClick={() => {
                        setManualSessionId('550e8400-e29b-41d4-a716-446655440000');
                        handleManualSubmit();
                      }}
                      disabled={isProcessing}
                      className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 disabled:from-gray-500 disabled:to-gray-600 text-white px-4 py-2 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-sm"
                    >
                      Test with Sample UUID
                    </button>
                    <button
                      onClick={() => {
                        setManualSessionId('4adbbbed-6b52-4b36-afcb-201f73a81c23');
                        handleManualSubmit();
                      }}
                      disabled={isProcessing}
                      className="w-full bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 disabled:from-gray-500 disabled:to-gray-600 text-white px-4 py-2 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-sm"
                    >
                      Test with Detected UUID
                    </button>
                    <button
                      onClick={() => {
                        setManualSessionId('520f044f-8cab-48b3-9492-a4c1ed4b5891');
                        handleManualSubmit();
                      }}
                      disabled={isProcessing}
                      className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:from-gray-500 disabled:to-gray-600 text-white px-4 py-2 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-sm"
                    >
                      Test with Latest UUID
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={stopScanning}
                disabled={isProcessing}
                className="w-full bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-semibold py-4 px-6 rounded-xl shadow-lg transition-all duration-200 text-lg disabled:opacity-50"
              >
                <X className="h-6 w-6 mr-3" />
                Stop Scanning
              </button>
            )}

            {/* Reset Button */}
            {(error || status === 'success') && !isScanning && (
              <button
                onClick={resetScanner}
                variant="outline"
                className="w-full bg-slate-700 hover:bg-slate-600 border-slate-600 text-white font-medium py-3 px-6 rounded-xl transition-colors"
              >
                <RefreshCw className="h-5 w-5 mr-2" />
                Reset Scanner
              </button>
            )}

            {/* Force Refresh Button for Camera Issues */}
            {error && error.includes('Camera') && (
              <button
                onClick={async () => {
                  await cleanup();
                  setTimeout(() => {
                    startScanning();
                  }, 1000);
                }}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-xl transition-colors"
              >
                <RefreshCw className="h-5 w-5 mr-2" />
                Retry Camera
              </button>
            )}
          </div>

          {/* Success Details */}
          {lastScanResult && status === 'success' && (
            <div className="bg-green-500/10 border border-green-400/30 rounded-xl p-4">
              <h3 className="text-green-200 font-semibold mb-3 flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Attendance Marked Successfully
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-white/70">Course:</span>
                  <span className="text-green-200 font-medium">{lastScanResult.courseName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/70">Code:</span>
                  <span className="text-green-200 font-medium">{lastScanResult.courseCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/70">Session ID:</span>
                  <span className="text-green-200 font-mono text-xs bg-green-500/10 px-2 py-1 rounded">
                    {lastScanResult.sessionId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/70">Time:</span>
                  <span className="text-green-200 text-xs">
                    {new Date(lastScanResult.timestamp).toLocaleString()}
                  </span>
                </div>
                {/* Debug info - only show in development */}
                {process.env.NODE_ENV === 'development' && (
                  <div className="mt-3 pt-3 border-t border-green-400/20">
                    <div className="flex justify-between">
                      <span className="text-white/50 text-xs">Raw QR Data:</span>
                      <span className="text-white/50 font-mono text-xs bg-black/20 px-2 py-1 rounded break-all">
                        {lastScanResult.rawData}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Scan History */}
          {scanHistory.length > 0 && (
            <div className="bg-slate-800/40 rounded-xl p-4 border border-white/10">
              <h3 className="text-white font-medium mb-3 flex items-center gap-2">
                <QrCode className="h-5 w-5 text-purple-400" />
                Recent Scans
              </h3>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {scanHistory.map((scan) => (
                  <div key={scan.id} className={`flex items-center justify-between p-3 rounded-lg text-sm ${
                    scan.success 
                      ? 'bg-green-500/10 border border-green-400/20' 
                      : 'bg-red-500/10 border border-red-400/20'
                  }`}>
                    <div className="flex items-center gap-3">
                      {scan.success ? (
                        <CheckCircle className="h-4 w-4 text-green-400 flex-shrink-0" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className={`font-medium truncate ${
                          scan.success ? 'text-green-200' : 'text-red-200'
                        }`}>
                          {scan.courseName}
                        </p>
                        <p className="text-white/40 text-xs">
                          {new Date(scan.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    {!scan.success && scan.error && (
                      <div className="text-red-300 text-xs max-w-32 truncate" title={scan.error}>
                        {scan.error}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Help Text for Camera Issues */}
          {error && error.includes('Camera') && (
            <div className="bg-yellow-500/10 border border-yellow-400/30 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-yellow-400 mt-0.5" />
                <div>
                  <p className="text-yellow-200 font-medium mb-2">Camera Access Required</p>
                  <ul className="text-yellow-200/80 text-sm space-y-1">
                    <li>• Allow camera permission when prompted</li>
                    <li>• Ensure you're using HTTPS (secure connection)</li>
                    <li>• Try refreshing the page and allow camera access</li>
                    <li>• Use manual input as alternative</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Debug Information for Failed Scans */}
          {error && !error.includes('Camera') && process.env.NODE_ENV === 'development' && (
            <div className="bg-red-500/10 border border-red-400/30 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-400 mt-0.5" />
                <div className="w-full">
                  <p className="text-red-200 font-medium mb-2">Debug Information</p>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-red-200/70">Error:</span>
                      <span className="text-red-200 ml-2">{error}</span>
                    </div>
                    {lastScanResult && (
                      <div>
                        <span className="text-red-200/70">Last Scan Data:</span>
                        <div className="text-red-200/80 font-mono text-xs bg-black/20 px-2 py-1 rounded mt-1 break-all">
                          {JSON.stringify(lastScanResult, null, 2)}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ✅ PERFORMANCE TIPS */}
          <div className="bg-blue-500/5 border border-blue-400/20 rounded-xl p-4">
            <h3 className="text-blue-200 font-medium mb-3 flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Scanning Tips
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-blue-200/80 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                <span>Hold device steady</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                <span>Ensure good lighting</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                <span>Keep QR code in frame</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                <span>Use back camera</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default QRScanner;