import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useStudent } from '../contexts/StudentContext';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Colors from '../constants/Colors';

const { width, height } = Dimensions.get('window');

const QRScanner = () => {
  const [scanned, setScanned] = useState(false);
  const [scanning, setScanning] = useState(false);
  const router = useRouter();
  const { scanQRCode } = useStudent();

  const handleMockScan = async () => {
    if (scanned || scanning) return;

    setScanned(true);
    setScanning(true);

    try {
      // Mock QR data
      const qrData = {
        courseId: 'MOCK_COURSE_123',
        timestamp: new Date().toISOString(),
      };

      await scanQRCode(qrData);
      
      Alert.alert(
        'Success!',
        'Attendance marked successfully!',
        [
          {
            text: 'OK',
            onPress: () => {
              setScanned(false);
              setScanning(false);
              router.back();
            },
          },
        ]
      );
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.message || 'Failed to mark attendance',
        [
          {
            text: 'Try Again',
            onPress: () => {
              setScanned(false);
              setScanning(false);
            },
          },
        ]
      );
    }
  };

  const handleScanAgain = () => {
    setScanned(false);
    setScanning(false);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={Colors.gradient.background}
        style={StyleSheet.absoluteFill}
      />
      
      {!scanned ? (
        <>
          {/* Mock Camera View */}
          <View style={styles.mockCamera}>
            <View style={styles.cameraOverlay}>
              <Text style={styles.cameraText}>📷 Camera View</Text>
              <Text style={styles.cameraSubtext}>QR Scanner would be active here</Text>
            </View>
          </View>
          
          {/* Overlay */}
          <View style={styles.overlay}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.headerTitle}>Scan QR Code</Text>
              <Text style={styles.headerSubtitle}>Point your camera at the QR code</Text>
            </View>

            {/* Scanner Frame */}
            <View style={styles.scannerFrame}>
              <View style={styles.corner} />
              <View style={[styles.corner, styles.cornerTopRight]} />
              <View style={[styles.corner, styles.cornerBottomLeft]} />
              <View style={[styles.corner, styles.cornerBottomRight]} />
            </View>

            {/* Instructions */}
            <View style={styles.instructions}>
              <Card style={styles.instructionCard}>
                <CardContent>
                  <View style={styles.instructionItem}>
                    <Ionicons name="checkmark-circle" size={20} color={Colors.success.main} />
                    <Text style={styles.instructionText}>Ensure good lighting</Text>
                  </View>
                  <View style={styles.instructionItem}>
                    <Ionicons name="checkmark-circle" size={20} color={Colors.success.main} />
                    <Text style={styles.instructionText}>Keep QR code steady</Text>
                  </View>
                  <View style={styles.instructionItem}>
                    <Ionicons name="checkmark-circle" size={20} color={Colors.success.main} />
                    <Text style={styles.instructionText}>Scan during class time</Text>
                  </View>
                </CardContent>
              </Card>
            </View>

            {/* Mock Scan Button */}
            <Button
              title="Mock Scan QR Code"
              onPress={handleMockScan}
              style={styles.mockScanButton}
            />

            {/* Cancel Button */}
            <Button
              title="Cancel"
              onPress={() => router.back()}
              variant="outline"
              style={styles.cancelButton}
            />
          </View>
        </>
      ) : (
        <View style={styles.resultContainer}>
          <Card style={styles.resultCard}>
            <CardContent>
              {scanning ? (
                <>
                  <Ionicons name="hourglass" size={48} color={Colors.warning.main} style={styles.resultIcon} />
                  <Text style={styles.resultTitle}>Processing...</Text>
                  <Text style={styles.resultText}>Please wait while we mark your attendance</Text>
                </>
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={48} color={Colors.success.main} style={styles.resultIcon} />
                  <Text style={styles.resultTitle}>Success!</Text>
                  <Text style={styles.resultText}>Your attendance has been marked</Text>
                  <Button
                    title="Scan Another"
                    onPress={handleScanAgain}
                    style={styles.scanAgainButton}
                  />
                </>
              )}
            </CardContent>
          </Card>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mockCamera: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraOverlay: {
    alignItems: 'center',
  },
  cameraText: {
    fontSize: 24,
    color: '#fff',
    marginBottom: 8,
  },
  cameraSubtext: {
    fontSize: 16,
    color: '#ccc',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 60,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: Colors.text.secondary,
  },
  scannerFrame: {
    width: width * 0.7,
    height: width * 0.7,
    alignSelf: 'center',
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: Colors.primary.main,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    top: 0,
    left: 0,
  },
  cornerTopRight: {
    right: 0,
    left: 'auto',
    borderRightWidth: 4,
    borderLeftWidth: 0,
  },
  cornerBottomLeft: {
    bottom: 0,
    top: 'auto',
    borderBottomWidth: 4,
    borderTopWidth: 0,
  },
  cornerBottomRight: {
    bottom: 0,
    right: 0,
    left: 'auto',
    top: 'auto',
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderTopWidth: 0,
    borderLeftWidth: 0,
  },
  instructions: {
    marginBottom: 20,
  },
  instructionCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  instructionText: {
    fontSize: 14,
    color: Colors.text.primary,
    marginLeft: 12,
  },
  mockScanButton: {
    marginBottom: 12,
  },
  cancelButton: {
    marginBottom: 40,
  },
  resultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  resultCard: {
    width: '100%',
    maxWidth: 400,
  },
  resultIcon: {
    alignSelf: 'center',
    marginBottom: 16,
  },
  resultTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  resultText: {
    fontSize: 16,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  scanAgainButton: {
    marginTop: 8,
  },
});

export default QRScanner; 