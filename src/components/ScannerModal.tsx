import React, { useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  TextInput,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { COLORS, SPACING } from '../theme/tokens';

export interface ScannerModalProps {
  readonly visible: boolean;
  readonly initialMode: 'photo' | 'barcode';
  readonly isBusy: boolean;
  readonly errorMessage: string | null;
  readonly onClose: () => void;
  readonly onSubmitBarcode: (barcode: string) => void;
  readonly onSubmitImageBase64: (base64: string, mimeType: string) => void;
}

export function ScannerModal({
  visible,
  initialMode,
  isBusy,
  errorMessage,
  onClose,
  onSubmitBarcode,
  onSubmitImageBase64,
}: ScannerModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [barcodeInput, setBarcodeInput] = useState('8000500037560');
  const [cameraActive, setCameraActive] = useState(false);
  const cameraRef = useRef<CameraView | null>(null);

  const handlePickGalleryPhoto = async () => {
    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      base64: true,
      quality: 0.75,
    });

    if (!picked.canceled && picked.assets[0]?.base64) {
      const asset = picked.assets[0];
      onSubmitImageBase64(asset.base64!, asset.mimeType ?? 'image/jpeg');
    }
  };

  const handleSnapCameraPhoto = async () => {
    if (!cameraRef.current) return;
    const photo = await cameraRef.current.takePictureAsync({
      base64: true,
      quality: 0.7,
    });
    if (photo?.base64) {
      onSubmitImageBase64(photo.base64, 'image/jpeg');
    }
  };

  const handleEnableCamera = async () => {
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) return;
    }
    setCameraActive(true);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {initialMode === 'photo'
                ? '📸 Scan Italian Ingredient Label'
                : '🔍 Scan or Enter Italian Barcode'}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close scanner"
              onPress={onClose}
              style={styles.closeBtn}
            >
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>

          {initialMode === 'barcode' ? (
            <View style={styles.body}>
              <Text style={styles.helperText}>
                Enter any Italian EAN-13 barcode (e.g. Nutella 8000500037560) or scan with camera:
              </Text>
              <View style={styles.barcodeRow}>
                <TextInput
                  value={barcodeInput}
                  onChangeText={setBarcodeInput}
                  placeholder="8000500037560"
                  keyboardType="numeric"
                  style={styles.input}
                  accessibilityLabel="EAN Barcode number"
                />
                <Pressable
                  accessibilityRole="button"
                  disabled={isBusy}
                  onPress={() => onSubmitBarcode(barcodeInput)}
                  style={styles.primaryBtn}
                >
                  <Text style={styles.primaryBtnText}>Lookup</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.body}>
              <Text style={styles.helperText}>
                Upload a clear photo of the Italian ingredients list (and any Vegano / Halal / DOP marks):
              </Text>
              <Pressable
                accessibilityRole="button"
                disabled={isBusy}
                onPress={handlePickGalleryPhoto}
                style={styles.primaryBtn}
              >
                <Text style={styles.primaryBtnText}>Choose Photo from Gallery / File</Text>
              </Pressable>
            </View>
          )}

          {!cameraActive ? (
            <Pressable
              accessibilityRole="button"
              onPress={handleEnableCamera}
              style={styles.secondaryBtn}
            >
              <Text style={styles.secondaryBtnText}>Open Live Camera</Text>
            </Pressable>
          ) : (
            <View style={styles.cameraBox}>
              <CameraView
                ref={cameraRef}
                style={styles.cameraPreview}
                facing="back"
                onBarcodeScanned={
                  initialMode === 'barcode' && !isBusy
                    ? ({ data }) => {
                        if (data) onSubmitBarcode(data);
                      }
                    : undefined
                }
              />
              {initialMode === 'photo' ? (
                <Pressable
                  accessibilityRole="button"
                  disabled={isBusy}
                  onPress={handleSnapCameraPhoto}
                  style={styles.captureBtn}
                >
                  <Text style={styles.primaryBtnText}>Take Photo Now</Text>
                </Pressable>
              ) : null}
            </View>
          )}

          {isBusy ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={COLORS.brandPrimary} />
              <Text style={styles.loadingText}>Analyzing Italian product...</Text>
            </View>
          ) : null}

          {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: SPACING.lg,
    gap: SPACING.md,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  closeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: COLORS.surfaceMuted,
  },
  closeText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  body: {
    gap: SPACING.sm,
  },
  helperText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  barcodeRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  primaryBtn: {
    backgroundColor: COLORS.brandPrimary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: COLORS.textPrimary,
    fontWeight: '600',
    fontSize: 13,
  },
  cameraBox: {
    gap: SPACING.sm,
  },
  cameraPreview: {
    height: 220,
    borderRadius: 10,
    overflow: 'hidden',
  },
  captureBtn: {
    backgroundColor: COLORS.brandPrimary,
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  loadingText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  errorText: {
    fontSize: 13,
    color: '#B91C1C',
    fontWeight: '600',
  },
});
