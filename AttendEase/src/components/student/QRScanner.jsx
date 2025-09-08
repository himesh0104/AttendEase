import { useEffect, useRef, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Html5Qrcode, Html5QrcodeScanType } from "html5-qrcode";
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
        const isScanning = html5QrCodeRef.current.getState() === 2; // Html5QrcodeScannerState.SCANNING
        if (isScanning) {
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

  const startScanning = async () => {
    // Remove protocol/hostname check so it always tries to start
    setIsScanning(true);
    setError('');
    setStatus('scanning');
    scanCooldownRef.current = false;

    try {
      // Initialize Html5Qrcode if not already done
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode('qr-reader');
      }

      // ✅ OPTIMIZED CONFIG FOR SPEED (like Paytm)
      const config = {
        fps: 30, // ✅ Higher FPS for faster detection
        qrbox: { width: 280, height: 280 }, // ✅ Larger scan area
        aspectRatio: 1.0,
        disableFlip: false,
        // ✅ SPEED OPTIMIZATIONS
        experimentalFeatures: {
          useBarCodeDetectorIfSupported: true // Use native barcode detector if available
        },
        // ✅ Reduce processing overhead
        supportedScanTypes: [
          Html5QrcodeScanType.SCAN_TYPE_QR_CODE // Only QR codes, no barcodes
        ],
        // ✅ Optimize for better performance
        rememberLastUsedCamera: true,
        showTorchButtonIfSupported: true
      };

      // ✅ ENHANCED SUCCESS CALLBACK WITH COOLDOWN
      const onScanSuccess = (decodedText, decodedResult) => {
        const now = Date.now();
        
        // ✅ Prevent duplicate scans within 1 second (like Paytm)
        if (scanCooldownRef.current || (now - lastScanTimeRef.current) < 1000) {
          return;
        }
        
        lastScanTimeRef.current = now;
        scanCooldownRef.current = true;
        
        // ✅ Immediate feedback
        navigator.vibrate && navigator.vibrate([50, 30, 50]); // Quick double vibration
        
        if (!isProcessing) {
          handleQRDetected(decodedText, decodedResult);
        }
      };

      // ✅ OPTIMIZED ERROR CALLBACK (reduce console noise)
      const onScanError = (errorMessage) => {
        // Only log significant errors, ignore frequent scan failures
        if (!errorMessage.includes('NotFoundException') && 
            !errorMessage.includes('No MultiFormat Readers') &&
            !errorMessage.includes('No QR code found')) {
          console.log('Scan error:', errorMessage);
        }
      };

      // ✅ TRY BEST CAMERA CONFIGURATION FIRST
      const cameraConfigs = [
        // Best for QR scanning - back camera with constraints
        { 
          facingMode: { exact: 'environment' },
          width: { ideal: 1920, min: 1280 },
          height: { ideal: 1080, min: 720 }
        },
        // Fallback - any back camera
        { facingMode: 'environment' },
        // Last resort - front camera
        { facingMode: 'user' }
      ];

      let scannerStarted = false;
      
      for (const cameraConfig of cameraConfigs) {
        try {
          await html5QrCodeRef.current.start(
            cameraConfig,
            config,
            onScanSuccess,
            onScanError
          );
          scannerStarted = true;
          console.log('QR Scanner started with config:', cameraConfig);
          break;
        } catch (cameraError) {
          console.log('Camera config failed:', cameraConfig, cameraError);
          continue;
        }
      }

      if (!scannerStarted) {
        throw new Error('Could not start camera with any configuration. If you are not on HTTPS or localhost, your browser may block camera access.');
      }
      
    } catch (err) {
      console.error('Failed to start QR scanner:', err);
      let userFriendlyMessage = 'Failed to start camera';
      
      if (err.name === 'NotAllowedError') {
        userFriendlyMessage = 'Camera permission denied. Please allow camera access and try again.';
      } else if (err.name === 'NotFoundError') {
        userFriendlyMessage = 'No camera found. Please ensure you have a camera connected.';
      } else if (err.name === 'NotSupportedError') {
        userFriendlyMessage = 'Camera not supported by your browser. Try using Chrome or Firefox.';
      } else if (err.message) {
        userFriendlyMessage = err.message;
      }
      
      setError(userFriendlyMessage);
      setIsScanning(false);
      setStatus('error');
      toast.error(userFriendlyMessage);
    }
  };

  const handleQRDetected = async (decodedText, decodedResult) => {
    if (isProcessing || scanCooldownRef.current) return;
    
    console.log('QR Code detected:', decodedText);
    setIsProcessing(true);
    setStatus('processing');
    
    // ✅ ENHANCED FEEDBACK
    navigator.vibrate && navigator.vibrate([100, 50, 100]); // Success pattern
    
    try {
      let sessionId = decodedText.trim();
      let qrData = null;
      
      // ✅ IMPROVED PARSING - Handle both simple ID and JSON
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
        // If not JSON, treat as plain session ID (✅ This matches your generator now)
        sessionId = decodedText.trim();
      }
      
      if (!sessionId || sessionId === '') {
        throw new Error('Invalid QR code: No session ID found');
      }
      
      // ✅ VALIDATE SESSION ID FORMAT (optional - add your validation logic)
      if (sessionId.length < 5) {
        throw new Error('Invalid session ID format');
      }
      
      // Store scan result for display
      setLastScanResult({
        sessionId,
        courseName: qrData?.courseName || qrData?.course || 'Attendance Session',
        courseCode: qrData?.courseCode || qrData?.code || 'N/A',
        timestamp: new Date().toISOString(),
        rawData: decodedText
      });
      
      // ✅ MARK ATTENDANCE
      await markAttendance(sessionId);
      
      // Success state
      setStatus('success');
      
      // Add to scan history
      setScanHistory(prev => [{
        id: Date.now(),
        sessionId,
        courseName: qrData?.courseName || 'Attendance Session',
        timestamp: new Date().toISOString(),
        success: true
      }, ...prev.slice(0, 4)]);
      
      // ✅ ENHANCED SUCCESS FEEDBACK
      toast.success('🎉 Attendance marked successfully!', {
        duration: 3000,
        icon: '✅',
        style: {
          background: '#10b981',
          color: '#fff',
        },
      });
      
      // ✅ AUTO-STOP WITH SHORTER DELAY
      setTimeout(async () => {
        await stopScanning();
        setIsProcessing(false);
      }, 2000); // Reduced from 2500ms
      
    } catch (error) {
      console.error('Attendance marking error:', error);
      setStatus('error');
      setError(error.message || 'Failed to mark attendance');
      
      // Add failed scan to history
      setScanHistory(prev => [{
        id: Date.now(),
        sessionId: sessionId || 'Unknown',
        courseName: 'Failed Scan',
        timestamp: new Date().toISOString(),
        success: false,
        error: error.message
      }, ...prev.slice(0, 4)]);
      
      // ✅ ENHANCED ERROR FEEDBACK
      toast.error(error.message || 'Failed to mark attendance', {
        duration: 4000,
        icon: '❌',
        style: {
          background: '#ef4444',
          color: '#fff',
        },
      });
      
      setIsProcessing(false);
      scanCooldownRef.current = false;
      
      // Reset to scanning after error with shorter delay
      setTimeout(() => {
        if (isScanning) {
          setStatus('scanning');
          setError('');
        }
      }, 2000); // Reduced from 3000ms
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

  // Get status display configuration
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
    <div className="max-w-md mx-auto">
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
            {/* ✅ ADD SPEED INDICATOR */}
            {isScanning && (
              <div className="ml-auto">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-xs text-green-400 font-medium">30 FPS</span>
                </div>
              </div>
            )}
          </div>

          {/* Scanner Container - ✅ OPTIMIZED SIZE */}
          <div className="relative">
            <div className="relative aspect-square bg-black/50 rounded-2xl overflow-hidden border-2 border-white/10 shadow-inner">
              <div 
                id="qr-reader" 
                ref={scannerRef} 
                className="w-full h-full"
                style={{ minHeight: '350px' }} // ✅ Larger for better scanning
              />
              
              {/* Enhanced Scanning Overlay - ✅ LARGER TARGET AREA */}
              {isScanning && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  {/* Outer scanning frame - ✅ LARGER */}
                  <div className="w-80 h-80 border-4 border-purple-500/60 rounded-3xl animate-pulse"></div>
                  
                  {/* Inner focus area - ✅ LARGER */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-64 h-64 border-2 border-purple-300/80 rounded-2xl"></div>
                  </div>
                  
                  {/* Corner markers - ✅ MORE PROMINENT */}
                  <div className="absolute top-6 left-6 w-12 h-12 border-l-4 border-t-4 border-purple-400 rounded-tl-xl"></div>
                  <div className="absolute top-6 right-6 w-12 h-12 border-r-4 border-t-4 border-purple-400 rounded-tr-xl"></div>
                  <div className="absolute bottom-6 left-6 w-12 h-12 border-l-4 border-b-4 border-purple-400 rounded-bl-xl"></div>
                  <div className="absolute bottom-6 right-6 w-12 h-12 border-r-4 border-b-4 border-purple-400 rounded-br-xl"></div>
                  
                  {/* Scanning line effect - ✅ ANIMATED */}
                  <div className="absolute top-1/2 left-1/4 right-1/4 h-1 bg-gradient-to-r from-transparent via-purple-400 to-transparent animate-pulse"></div>
                  
                  {/* ✅ ADD CENTER DOT FOR BETTER TARGETING */}
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-purple-400 rounded-full animate-ping"></div>
                </div>
              )}

              {/* Processing Overlay */}
              {isProcessing && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm">
                  <div className="text-center">
                    <Loader2 className="h-12 w-12 animate-spin text-purple-400 mx-auto mb-3" />
                    <p className="text-white font-semibold">Processing...</p>
                    <p className="text-white/60 text-sm">Marking attendance</p>
                  </div>
                </div>
              )}

              {/* Success Overlay */}
              {status === 'success' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm">
                  <div className="text-center animate-fade-in">
                    <CheckCircle className="h-20 w-20 text-green-400 mb-4 animate-bounce" />
                    <p className="text-green-200 font-bold text-xl mb-2">Success!</p>
                    <p className="text-green-300 text-sm">Attendance marked</p>
                    <div className="flex items-center justify-center gap-1 mt-2">
                      <Zap className="h-4 w-4 text-yellow-400" />
                      <span className="text-yellow-200 text-xs">Auto-stopping scanner</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Ready State */}
              {!isScanning && !isProcessing && status === 'ready' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <Camera className="h-16 w-16 text-white/40 mb-4" />
                  <p className="text-white/60 text-lg font-medium">High-Speed Scanner Ready</p>
                  <p className="text-white/40 text-sm">Tap Start Scanning below</p>
                </div>
              )}

              {/* Error State */}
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
                {/* Start Scanning Button - ✅ ENHANCED */}
                <button
                  onClick={startScanning}
                  disabled={isProcessing}
                  className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 disabled:from-gray-500 disabled:to-gray-600 text-white font-semibold py-6 px-6 rounded-xl shadow-lg hover:shadow-purple-500/25 transition-all duration-200 text-lg disabled:opacity-50 disabled:cursor-not-allowed group"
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
                  <div className="flex gap-2">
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
                className="w-full bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-semibold py-6 px-6 rounded-xl shadow-lg transition-all duration-200 text-lg disabled:opacity-50"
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
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {scanHistory.map((scan) => (
                  <div key={scan.id} className={`flex items-center justify-between p-2 rounded-lg text-sm ${
                    scan.success 
                      ? 'bg-green-500/10 border border-green-400/20' 
                      : 'bg-red-500/10 border border-red-400/20'
                  }`}>
                    <div className="flex items-center gap-2">
                      {scan.success ? (
                        <CheckCircle className="h-4 w-4 text-green-400" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-red-400" />
                      )}
                      <div>
                        <p className={`font-medium ${
                          scan.success ? 'text-green-200' : 'text-red-200'
                        }`}>
                          {scan.courseName}
                        </p>
                        <p className="text-white/40 text-xs">
                          {new Date(scan.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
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

          {/* ✅ PERFORMANCE TIPS */}
          <div className="bg-blue-500/5 border border-blue-400/20 rounded-xl p-4">
            <h3 className="text-blue-200 font-medium mb-2 flex items-center gap-2">
              <Zap className="h-4 w-4" />
              High-Speed Tips
            </h3>
            <ul className="text-blue-200/80 text-sm space-y-1">
              <li>• Hold device steady for 1-2 seconds</li>
              <li>• Ensure good lighting on the QR code</li>
              <li>• Keep QR code within the scanning frame</li>
              <li>• Works best with back camera</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default QRScanner;