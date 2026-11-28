import React, {useEffect, useState} from 'react';
import {
  Alert,
  Linking,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {COLORS} from '../theme/colors';
import {ReaderTheme, StudyMaterial} from '../types';

interface PdfReaderModalProps {
  visible: boolean;
  material: StudyMaterial | null;
  subjectName?: string;
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onClose: () => void;
}

const THEME_PALETTE: Record<
  ReaderTheme,
  {bg: string; sheet: string; text: string; muted: string; border: string}
> = {
  light: {
    bg: '#E2E8F0',
    sheet: '#FFFFFF',
    text: '#0F172A',
    muted: '#475569',
    border: '#CBD5E1',
  },
  sepia: {
    bg: '#E7DEC8',
    sheet: '#FBF5E6',
    text: '#3D2C1E',
    muted: '#6E5A47',
    border: '#D9CBB0',
  },
  dark: {
    bg: '#090D16',
    sheet: '#161F30',
    text: '#E2E8F0',
    muted: '#94A3B8',
    border: '#2A364F',
  },
};

export const PdfReaderModal: React.FC<PdfReaderModalProps> = ({
  visible,
  material,
  subjectName,
  isBookmarked,
  onToggleBookmark,
  onClose,
}) => {
  const [pageIndex, setPageIndex] = useState(0);
  const [fontScale, setFontScale] = useState(1);
  const [readerTheme, setReaderTheme] = useState<ReaderTheme>('light');

  useEffect(() => {
    if (visible) {
      setPageIndex(0);
    }
  }, [visible, material?.id]);

  if (!material) {
    return null;
  }

  const pages = material.pages.length > 0 ? material.pages : [
    {
      pageNumber: 1,
      heading: material.title,
      body: material.description,
    },
  ];
  const currentPage = pages[Math.min(pageIndex, pages.length - 1)];
  const palette = THEME_PALETTE[readerTheme];

  const handleOpenExternalPdf = async () => {
    if (!material.pdfUrl) {
      return;
    }
    try {
      const supported = await Linking.canOpenURL(material.pdfUrl);
      if (supported) {
        await Linking.openURL(material.pdfUrl);
      } else {
        Alert.alert('Cannot open URL', material.pdfUrl);
      }
    } catch {
      Alert.alert('Error', 'Could not open external PDF link.');
    }
  };

  return (
    <Modal visible={visible} animationType="slide">
      <SafeAreaView style={[styles.container, {backgroundColor: palette.bg}]}>
        {/* Top Reader Toolbar */}
        <View style={styles.toolbar}>
          <TouchableOpacity onPress={onClose} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Close</Text>
          </TouchableOpacity>

          <View style={styles.toolbarCenter}>
            <Text style={styles.toolbarTitle} numberOfLines={1}>
              {material.title}
            </Text>
            <Text style={styles.toolbarSub} numberOfLines={1}>
              {subjectName ?? material.subjectId} • Page {pageIndex + 1} /{' '}
              {pages.length}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => onToggleBookmark(material.id)}
            style={styles.iconBtn}>
            <Text style={styles.starIcon}>
              {isBookmarked ? '★' : '☆'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Secondary Controls: Theme, Zoom, External URL */}
        <View style={styles.controlsBar}>
          <View style={styles.controlGroup}>
            {(['light', 'sepia', 'dark'] as ReaderTheme[]).map(mode => (
              <TouchableOpacity
                key={mode}
                onPress={() => setReaderTheme(mode)}
                style={[
                  styles.modeChip,
                  readerTheme === mode && styles.modeChipActive,
                ]}>
                <Text
                  style={[
                    styles.modeChipText,
                    readerTheme === mode && styles.modeChipTextActive,
                  ]}>
                  {mode.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.controlGroup}>
            <TouchableOpacity
              onPress={() => setFontScale(s => Math.max(0.85, +(s - 0.1).toFixed(2)))}
              style={styles.zoomBtn}>
              <Text style={styles.zoomText}>A-</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setFontScale(s => Math.min(1.4, +(s + 0.1).toFixed(2)))}
              style={styles.zoomBtn}>
              <Text style={styles.zoomText}>A+</Text>
            </TouchableOpacity>
            {material.pdfUrl ? (
              <TouchableOpacity
                onPress={handleOpenExternalPdf}
                style={styles.extBtn}>
                <Text style={styles.extBtnText}>↗ PDF Link</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {/* A4-style Document Page */}
        <ScrollView
          contentContainerStyle={styles.pageScroll}
          showsVerticalScrollIndicator={false}>
          <View
            style={[
              styles.pdfSheet,
              {backgroundColor: palette.sheet, borderColor: palette.border},
            ]}>
            <View style={styles.sheetTopMeta}>
              <Text style={[styles.sheetTag, {color: palette.muted}]}>
                {material.tag.toUpperCase()} • {material.semester}
              </Text>
              <Text style={[styles.sheetPageNo, {color: palette.muted}]}>
                Page {currentPage.pageNumber} of {pages.length}
              </Text>
            </View>

            <Text
              style={[
                styles.heading,
                {color: palette.text, fontSize: 19 * fontScale},
              ]}>
              {currentPage.heading}
            </Text>

            <Text
              style={[
                styles.bodyText,
                {
                  color: palette.text,
                  fontSize: 14.5 * fontScale,
                  lineHeight: 23 * fontScale,
                },
              ]}>
              {currentPage.body}
            </Text>

            {currentPage.codeSnippet ? (
              <View style={styles.codeBox}>
                <Text style={styles.codeLabel}>EXAMPLE / SYNTAX</Text>
                <Text
                  style={[styles.codeText, {fontSize: 12.5 * fontScale}]}>
                  {currentPage.codeSnippet}
                </Text>
              </View>
            ) : null}

            {currentPage.keyPoints && currentPage.keyPoints.length > 0 ? (
              <View style={styles.keyBox}>
                <Text style={styles.keyBoxTitle}>Key Exam Takeaways</Text>
                {currentPage.keyPoints.map((point, idx) => (
                  <Text
                    key={idx}
                    style={[
                      styles.keyPoint,
                      {fontSize: 13 * fontScale, lineHeight: 20 * fontScale},
                    ]}>
                    • {point}
                  </Text>
                ))}
              </View>
            ) : null}

            <View style={styles.sheetFooter}>
              <Text style={[styles.footerNote, {color: palette.muted}]}>
                StudyVault PDF Reader • {material.author}
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* Bottom Page Navigator */}
        <View style={styles.bottomNav}>
          <TouchableOpacity
            disabled={pageIndex === 0}
            onPress={() => setPageIndex(p => Math.max(0, p - 1))}
            style={[
              styles.pageNavBtn,
              pageIndex === 0 && styles.pageNavBtnDisabled,
            ]}>
            <Text style={styles.pageNavText}>◀ Prev</Text>
          </TouchableOpacity>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.pageDotsRow}>
            {pages.map((p, idx) => (
              <TouchableOpacity
                key={p.pageNumber}
                onPress={() => setPageIndex(idx)}
                style={[
                  styles.pagePill,
                  idx === pageIndex && styles.pagePillActive,
                ]}>
                <Text
                  style={[
                    styles.pagePillText,
                    idx === pageIndex && styles.pagePillTextActive,
                  ]}>
                  {idx + 1}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity
            disabled={pageIndex >= pages.length - 1}
            onPress={() => setPageIndex(p => Math.min(pages.length - 1, p + 1))}
            style={[
              styles.pageNavBtn,
              pageIndex >= pages.length - 1 && styles.pageNavBtnDisabled,
            ]}>
            <Text style={styles.pageNavText}>Next ▶</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.darkBg,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  backBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#1E293B',
  },
  backBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 13,
  },
  toolbarCenter: {
    flex: 1,
    marginHorizontal: 12,
  },
  toolbarTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  toolbarSub: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
  },
  iconBtn: {
    padding: 6,
  },
  starIcon: {
    fontSize: 22,
    color: COLORS.accent,
  },
  controlsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  controlGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  modeChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#334155',
  },
  modeChipActive: {
    backgroundColor: COLORS.primary,
  },
  modeChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#CBD5E1',
  },
  modeChipTextActive: {
    color: '#FFFFFF',
  },
  zoomBtn: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#334155',
  },
  zoomText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  extBtn: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: COLORS.pdfRed,
  },
  extBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  pageScroll: {
    padding: 16,
    paddingBottom: 32,
  },
  pdfSheet: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 20,
    minHeight: 500,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 3},
    elevation: 4,
  },
  sheetTopMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 10,
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148, 163, 184, 0.35)',
  },
  sheetTag: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  sheetPageNo: {
    fontSize: 11,
    fontWeight: '700',
  },
  heading: {
    fontWeight: '800',
    marginBottom: 14,
    lineHeight: 26,
  },
  bodyText: {
    fontWeight: '400',
    marginBottom: 16,
  },
  codeBox: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
  },
  codeLabel: {
    color: '#38BDF8',
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 6,
    letterSpacing: 0.8,
  },
  codeText: {
    color: '#E2E8F0',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    lineHeight: 19,
  },
  keyBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 10,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.accent,
    marginBottom: 16,
  },
  keyBoxTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#92400E',
    marginBottom: 6,
  },
  keyPoint: {
    color: '#78350F',
    marginBottom: 4,
    fontWeight: '500',
  },
  sheetFooter: {
    marginTop: 'auto',
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: 'rgba(148, 163, 184, 0.3)',
    alignItems: 'center',
  },
  footerNote: {
    fontSize: 11,
    fontWeight: '600',
  },
  bottomNav: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.darkBg,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  pageNavBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  pageNavBtnDisabled: {
    backgroundColor: '#334155',
    opacity: 0.55,
  },
  pageNavText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12.5,
  },
  pageDotsRow: {
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 6,
  },
  pagePill: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pagePillActive: {
    backgroundColor: COLORS.accent,
  },
  pagePillText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
  },
  pagePillTextActive: {
    color: '#0F172A',
    fontWeight: '900',
  },
});
