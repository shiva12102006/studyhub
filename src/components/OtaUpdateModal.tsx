import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  checkForOtaUpdate,
  getOtaStatus,
  installAndReloadOta,
  OtaCheckResult,
  OtaNativeStatus,
  rollbackOtaAndReload,
  saveManifestUrl,
} from '../services/otaService';
import {COLORS} from '../theme/colors';

interface OtaUpdateModalProps {
  visible: boolean;
  onClose: () => void;
  onUpdateFound?: (hasUpdate: boolean) => void;
}

export const OtaUpdateModal: React.FC<OtaUpdateModalProps> = ({
  visible,
  onClose,
  onUpdateFound,
}) => {
  const [status, setStatus] = useState<OtaNativeStatus | null>(null);
  const [manifestUrl, setManifestUrl] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [checking, setChecking] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [checkResult, setCheckResult] = useState<OtaCheckResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) {
      return;
    }
    setError('');
    setShowAdvanced(false);
    getOtaStatus()
      .then(s => {
        setStatus(s);
        setManifestUrl(s.manifestUrl ?? '');
      })
      .catch(() => {});
  }, [visible]);

  const handleCheckUpdate = async () => {
    setError('');
    setChecking(true);
    try {
      if (showAdvanced && manifestUrl.trim()) {
        await saveManifestUrl(manifestUrl);
      }
      const result = await checkForOtaUpdate(manifestUrl);
      setCheckResult(result);
      onUpdateFound?.(result.hasUpdate);
    } catch (e: unknown) {
      const message =
        e instanceof Error ? e.message : 'Unable to check for updates.';
      setError(message);
    } finally {
      setChecking(false);
    }
  };

  const handleInstall = async () => {
    if (!checkResult?.manifest) {
      return;
    }
    setError('');
    setInstalling(true);
    try {
      await installAndReloadOta(checkResult.manifest);
    } catch (e: unknown) {
      const message =
        e instanceof Error ? e.message : 'Update installation failed.';
      setError(message);
      setInstalling(false);
    }
  };

  const handleRollback = () => {
    Alert.alert(
      'Reset to Default Version',
      'Revert to the original installed app version?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Reset & Reload',
          style: 'destructive',
          onPress: () => {
            rollbackOtaAndReload().catch(() => {});
          },
        },
      ],
    );
  };

  const activeVersion = status?.activeVersion;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Image
              source={require('../assets/studyvault-icon.png')}
              style={styles.headerLogo}
              resizeMode="contain"
            />
            <View style={styles.headerTextWrap}>
              <Text style={styles.headerTitle}>App Updates</Text>
              <Text style={styles.headerSub}>
                Check for and install the latest StudyVault updates
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.body}
            showsVerticalScrollIndicator={false}>
            {/* Current Status Card */}
            <View style={styles.statusCard}>
              <Text style={styles.statusLabel}>INSTALLED VERSION</Text>
              <Text style={styles.statusVersion}>
                {activeVersion
                  ? `v${activeVersion}`
                  : `v${status?.appVersion ?? '1.0'}`}
              </Text>
              <Text style={styles.statusMeta}>
                {activeVersion
                  ? 'Running latest over-the-air update'
                  : 'Running base release build'}
              </Text>
              {activeVersion ? (
                <TouchableOpacity
                  onPress={handleRollback}
                  style={styles.rollbackBtn}>
                  <Text style={styles.rollbackText}>
                    ↺ Reset to Default Version
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>

            <TouchableOpacity
              disabled={checking || installing}
              onPress={handleCheckUpdate}
              style={styles.primaryBtn}>
              {checking ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryBtnText}>Check for Updates</Text>
              )}
            </TouchableOpacity>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            {checkResult ? (
              <View
                style={[
                  styles.resultCard,
                  checkResult.hasUpdate
                    ? styles.resultCardUpdate
                    : styles.resultCardCurrent,
                ]}>
                {checkResult.hasUpdate && checkResult.manifest ? (
                  <>
                    <Text style={styles.updateTitle}>
                      Update Available: v{checkResult.manifest.version}
                    </Text>
                    {checkResult.manifest.notes ? (
                      <Text style={styles.updateNotes}>
                        {checkResult.manifest.notes}
                      </Text>
                    ) : null}
                    <TouchableOpacity
                      disabled={installing}
                      onPress={handleInstall}
                      style={styles.installBtn}>
                      {installing ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <Text style={styles.installBtnText}>
                          Download & Install Update
                        </Text>
                      )}
                    </TouchableOpacity>
                  </>
                ) : (
                  <Text style={styles.upToDateText}>
                    ✓ {checkResult.reason || 'Your app is up to date.'}
                  </Text>
                )}
              </View>
            ) : null}

            <TouchableOpacity
              onPress={() => setShowAdvanced(prev => !prev)}
              style={styles.advancedToggle}>
              <Text style={styles.advancedToggleText}>
                {showAdvanced ? 'Hide Server Settings' : 'Server Settings'}
              </Text>
            </TouchableOpacity>

            {showAdvanced ? (
              <View style={styles.advancedBox}>
                <Text style={styles.label}>Update Server URL</Text>
                <TextInput
                  value={manifestUrl}
                  onChangeText={setManifestUrl}
                  placeholder="https://..."
                  placeholderTextColor={COLORS.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.input}
                />
              </View>
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '88%',
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerLogo: {
    width: 38,
    height: 38,
    borderRadius: 10,
    marginRight: 12,
  },
  headerTextWrap: {
    flex: 1,
    paddingRight: 10,
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
  },
  headerSub: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  body: {
    padding: 20,
  },
  statusCard: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#D6DBFF',
  },
  statusLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.primaryDark,
    letterSpacing: 0.6,
  },
  statusVersion: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.text,
    marginTop: 4,
  },
  statusMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  rollbackBtn: {
    marginTop: 10,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.dangerLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  rollbackText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.danger,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 10,
  },
  resultCard: {
    marginTop: 14,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
  },
  resultCardUpdate: {
    backgroundColor: COLORS.successLight,
    borderColor: '#A7F3D0',
  },
  resultCardCurrent: {
    backgroundColor: COLORS.bg,
    borderColor: COLORS.border,
  },
  updateTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#065F46',
  },
  updateNotes: {
    fontSize: 12.5,
    color: '#064E3B',
    marginTop: 6,
    lineHeight: 18,
  },
  installBtn: {
    marginTop: 12,
    backgroundColor: '#059669',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  installBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  upToDateText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  advancedToggle: {
    marginTop: 16,
    alignItems: 'center',
  },
  advancedToggleText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  advancedBox: {
    marginTop: 10,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.text,
    backgroundColor: '#FAFBFF',
  },
});
