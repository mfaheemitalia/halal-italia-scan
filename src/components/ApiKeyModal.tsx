import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { COLORS, SPACING } from '../theme/tokens';

export interface ApiKeyModalProps {
  readonly visible: boolean;
  readonly currentKey: string;
  readonly onSave: (key: string) => void;
  readonly onClose: () => void;
}

export function ApiKeyModal({ visible, currentKey, onSave, onClose }: ApiKeyModalProps) {
  const [draft, setDraft] = useState(currentKey);

  useEffect(() => {
    setDraft(currentKey);
  }, [currentKey, visible]);

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>Gemini Vision API Key (Photo OCR)</Text>
          <Text style={styles.desc}>
            Barcode lookups (Open Food Facts Italy) and pasted Italian ingredient checks work 100% free with no key. Add a Gemini API key to extract Italian text directly from packaging photos. Stored locally on your device only.
          </Text>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="AIzaSy..."
            secureTextEntry
            autoCapitalize="none"
            style={styles.input}
            accessibilityLabel="Gemini API Key"
          />
          <View style={styles.actions}>
            <Pressable accessibilityRole="button" onPress={onClose} style={styles.cancelBtn}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                onSave(draft);
                onClose();
              }}
              style={styles.saveBtn}
            >
              <Text style={styles.saveText}>Save Key</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: SPACING.lg,
    gap: SPACING.md,
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  desc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: SPACING.sm,
  },
  cancelBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: COLORS.surfaceMuted,
  },
  cancelText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  saveBtn: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: COLORS.brandPrimary,
  },
  saveText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
