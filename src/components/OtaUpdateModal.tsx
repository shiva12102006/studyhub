import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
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
  const [checking, setChecking] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [checkResult, setCheckResult] = useState<OtaCheckResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) {
      return;
    }
    setError('');
    getOtaStatus()
      .then(s => {
        setStatus(s);
        setManifestUrl(s.manifestUrl ?? '');
      })
      .catch(() => {});
  }, [visible]);

  const handleSaveAndCheck = async () => {
    setError('');
    setChecking(true);
    try {
      await saveManifestUrl(manifestUrl);
      const result = await checkForOtaUpdate(manifestUrl);
      setCheckResult(result);
      onUpdateFound?.(result.hasUpdate);
    } catch (e: unknown) {
      const message =
        e instanceof Error ? e.message : 'Unable to check OTA updates.';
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
        e instanceof Error ? e.message : 'OTA installation failed.';
      setError(message);
      setInstalling(false);
    }
  };

  const handleRollback = () => {
    Alert.alert(
      'Reset to Built-in APK',
      'Revert from the downloaded OTA bundle back to the original APK bundle?',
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
            <View style={styles.headerTextWrap}>
              <Text style={styles.headerTitle}>Git OTA Update Center</Text>
              <Text style={styles.headerSub}>
                Pull latest JS updates from Git without rebuilding APK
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
              <Text style={styles.statusLabel}>CURRENT RUNNING BUNDLE</Text>
              <Text style={styles.statusVersion}>
                {activeVersion
                  ? `v${activeVersion} (OTA Live)`
                  : `v${status?.appVersion ?? '1.0'} (APK Built-in)`}
              </Text>
              <Text style={styles.statusMeta}>
                Source:{' '}
                {activeVersion
                  ? 'Downloaded OTA Bundle'
                  : 'Embedded Release Assets'}
              </Text>
              {activeVersion ? (
                <TouchableOpacity
                  onPress={handleRollback}
                  style={styles.rollbackBtn}>
                  <Text style={styles.rollbackText}>
                    ↺ Reset to Built-in APK
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {/* Manifest URL Input */}
            <Text style={styles.label}>OTA Manifest URL (GitHub / LAN)</Text>
            <TextInput
              value={manifestUrl}
              onChangeText={setManifestUrl}
              placeholder="https://raw.githubusercontent.com/user/repo/ota-updates/ota-manifest.json"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.input}
            />
            <Text style={styles.hint}>
              Tip: Push to GitHub main (auto-publishes to ota-updates branch) OR
              run `npm run ota:serve` after `git pull` and paste your Wi-Fi URL.
            </Text>

            <TouchableOpacity
              disabled={checking || installing}
              onPress={handleSaveAndCheck}
              style={styles.primaryBtn}>
              {checking ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryBtnText}>
                  Save URL & Check for Update
                </Text>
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
                      🚀 Update Available: v{checkResult.manifest.version}
                    </Text>
                    {checkResult.manifest.commit ? (
                      <Text style={styles.updateMeta}>
                        Git Commit: {checkResult.manifest.commit}
                      </Text>
                    ) : null}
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
                          Download & Apply OTA Update
                        </Text>
                      )}
                    </TouchableOpacity>
                  </>
                ) : (
                  <Text style={styles.upToDateText}>
                    ✓ {checkResult.reason || 'App is up to date!'}
                  </Text>
                )}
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
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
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
  label: {
    fontSize: 13,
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
  hint: {
    fontSize: 11.5,
    color: COLORS.textSecondary,
    lineHeight: 17,
    marginTop: 6,
  },
  primaryBtn: {
    marginTop: 14,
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
  updateMeta: {
    fontSize: 12,
    fontWeight: '700',
    color: '#047857',
    marginTop: 3,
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
});
