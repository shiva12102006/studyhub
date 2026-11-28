import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {COLORS} from '../theme/colors';
import {Course, StudyMaterial, Subject} from '../types';

interface MaterialCardProps {
  material: StudyMaterial;
  course?: Course;
  subject?: Subject;
  isLocked: boolean;
  isBookmarked: boolean;
  isUserSubject?: boolean;
  onPress: () => void;
  onToggleBookmark: () => void;
}

export const MaterialCard: React.FC<MaterialCardProps> = ({
  material,
  course,
  subject,
  isLocked,
  isBookmarked,
  isUserSubject,
  onPress,
  onToggleBookmark,
}) => {
  return (
    <TouchableOpacity
      testID={`material-card-${material.id}`}
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.card, isLocked && styles.cardLocked]}>
      <View style={styles.topRow}>
        {/* PDF File Icon Thumbnail */}
        <View style={styles.pdfIconBox}>
          <Text style={styles.pdfBadgeText}>PDF</Text>
          <Text style={styles.pdfSizeText}>{material.fileSize}</Text>
        </View>

        <View style={styles.metaWrap}>
          <View style={styles.pillRow}>
            <View style={styles.coursePill}>
              <Text style={styles.coursePillText}>
                {course?.shortName ?? material.courseId}
              </Text>
            </View>
            <View style={styles.tagPill}>
              <Text style={styles.tagPillText}>{material.tag}</Text>
            </View>
            {isUserSubject && (
              <View style={styles.matchPill}>
                <Text style={styles.matchPillText}>My Subject</Text>
              </View>
            )}
          </View>

          <Text style={styles.title} numberOfLines={2}>
            {material.title}
          </Text>

          <Text style={styles.subjectLine} numberOfLines={1}>
            {subject ? `${subject.name} (${subject.code})` : material.subjectId}{' '}
            • {material.semester}
          </Text>
        </View>

        <TouchableOpacity
          onPress={onToggleBookmark}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
          style={styles.bookmarkBtn}>
          <Text style={styles.bookmarkIcon}>
            {isBookmarked ? '★' : '☆'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.description} numberOfLines={2}>
        {material.description}
      </Text>

      <View style={styles.footer}>
        <Text style={styles.authorText}>
          By {material.author} • {material.totalPages} Pages
        </Text>

        {isLocked ? (
          <View style={styles.lockBadge}>
            <Text style={styles.lockBadgeText}>🔒 Login w/ OTP to Open</Text>
          </View>
        ) : (
          <View style={styles.readBadge}>
            <Text style={styles.readBadgeText}>Read PDF →</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 2},
    elevation: 2,
  },
  cardLocked: {
    borderColor: '#FDE68A',
    backgroundColor: '#FFFDF8',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  pdfIconBox: {
    width: 52,
    height: 62,
    borderRadius: 12,
    backgroundColor: COLORS.pdfRedLight,
    borderWidth: 1,
    borderColor: '#FECDD3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  pdfBadgeText: {
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.pdfRed,
    letterSpacing: 0.5,
  },
  pdfSizeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#9F1239',
    marginTop: 2,
  },
  metaWrap: {
    flex: 1,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 5,
  },
  coursePill: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  coursePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
  },
  tagPill: {
    backgroundColor: COLORS.bg,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tagPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  matchPill: {
    backgroundColor: COLORS.successLight,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  matchPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#065F46',
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    lineHeight: 20,
  },
  subjectLine: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  bookmarkBtn: {
    paddingLeft: 8,
  },
  bookmarkIcon: {
    fontSize: 20,
    color: COLORS.accent,
  },
  description: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginTop: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  authorText: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  lockBadge: {
    backgroundColor: COLORS.accentLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  lockBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#92400E',
  },
  readBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 8,
  },
  readBadgeText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
