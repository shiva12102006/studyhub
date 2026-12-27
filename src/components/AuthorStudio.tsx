import React, {useMemo, useState} from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {COLORS} from '../theme/colors';
import {Course, StudyMaterial, Subject, User} from '../types';
import {MaterialUploadForm} from './MaterialUploadForm';

interface AuthorStudioProps {
  currentUser: User | null;
  courses: Course[];
  subjects: Subject[];
  materials: StudyMaterial[];
  onRequestAuthorAuth: (mode: 'login' | 'register') => void;
  onAddMaterial: (material: StudyMaterial) => void;
  onDeleteMaterial: (materialId: string) => void;
  onPreviewMaterial: (material: StudyMaterial) => void;
}

export const AuthorStudio: React.FC<AuthorStudioProps> = ({
  currentUser,
  courses,
  subjects,
  materials,
  onRequestAuthorAuth,
  onAddMaterial,
  onDeleteMaterial,
  onPreviewMaterial,
}) => {
  const [section, setSection] = useState<'upload' | 'my-uploads'>('upload');

  const myUploads = useMemo(() => {
    if (!currentUser) {
      return [];
    }
    return materials.filter(m => m.uploadedById === currentUser.id);
  }, [materials, currentUser]);

  if (!currentUser || (currentUser.role !== 'author' && currentUser.role !== 'admin')) {
    return (
      <View style={styles.lockedContainer}>
        <View style={styles.lockedCard}>
          <Image
            source={require('../assets/studyvault-logo.png')}
            style={styles.brandLogo}
            resizeMode="contain"
          />
          <Text style={styles.title}>Author Upload Studio</Text>
          <Text style={styles.subtitle}>
            Authors register with their Email and verify login via OTP to upload
            PDF notes, books, and lab manuals for students.
          </Text>
          <TouchableOpacity
            onPress={() => onRequestAuthorAuth('register')}
            style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>Register as Author (Email)</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onRequestAuthorAuth('login')}
            style={styles.outlineBtn}>
            <Text style={styles.outlineBtnText}>
              Author Login (Email OTP)
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      <View style={styles.profileBanner}>
        <View>
          <Text style={styles.bannerTitle}>✍️ {currentUser.name}</Text>
          <Text style={styles.bannerSub}>
            {currentUser.specialization || 'Verified Author'} •{' '}
            {myUploads.length} Uploaded PDF{myUploads.length === 1 ? '' : 's'}
          </Text>
        </View>
      </View>

      <View style={styles.segmentRow}>
        <TouchableOpacity
          onPress={() => setSection('upload')}
          style={[
            styles.segmentBtn,
            section === 'upload' && styles.segmentBtnActive,
          ]}>
          <Text
            style={[
              styles.segmentText,
              section === 'upload' && styles.segmentTextActive,
            ]}>
            + Upload Material
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setSection('my-uploads')}
          style={[
            styles.segmentBtn,
            section === 'my-uploads' && styles.segmentBtnActive,
          ]}>
          <Text
            style={[
              styles.segmentText,
              section === 'my-uploads' && styles.segmentTextActive,
            ]}>
            My Uploads ({myUploads.length})
          </Text>
        </TouchableOpacity>
      </View>

      {section === 'upload' ? (
        <MaterialUploadForm
          currentUser={currentUser}
          courses={courses}
          subjects={subjects}
          onPublish={mat => {
            onAddMaterial(mat);
            setSection('my-uploads');
          }}
        />
      ) : myUploads.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No uploads yet</Text>
          <Text style={styles.emptySub}>
            Switch to "+ Upload Material" to publish your first study PDF.
          </Text>
        </View>
      ) : (
        myUploads.map(item => {
          const crs = courses.find(c => c.id === item.courseId);
          const sub = subjects.find(s => s.id === item.subjectId);
          return (
            <View key={item.id} style={styles.uploadCard}>
              <View style={styles.uploadInfo}>
                <Text style={styles.uploadTitle}>{item.title}</Text>
                <Text style={styles.uploadMeta}>
                  {crs?.shortName} • {sub?.name} • {item.totalPages} pages
                </Text>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity
                  onPress={() => onPreviewMaterial(item)}
                  style={styles.openBtn}>
                  <Text style={styles.openBtnText}>Read</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() =>
                    Alert.alert('Delete Upload', `Delete "${item.title}"?`, [
                      {text: 'Cancel', style: 'cancel'},
                      {
                        text: 'Delete',
                        style: 'destructive',
                        onPress: () => onDeleteMaterial(item.id),
                      },
                    ])
                  }
                  style={styles.deleteBtn}>
                  <Text style={styles.deleteBtnText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  lockedContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  lockedCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  brandLogo: {
    width: 140,
    height: 92,
    marginBottom: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 18,
  },
  primaryBtn: {
    width: '100%',
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  outlineBtn: {
    width: '100%',
    backgroundColor: COLORS.bg,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  outlineBtnText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 13.5,
  },
  profileBanner: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#D6DBFF',
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  bannerSub: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  segmentRow: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 12,
    padding: 4,
    marginBottom: 14,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: 'center',
  },
  segmentBtnActive: {
    backgroundColor: COLORS.card,
  },
  segmentText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  segmentTextActive: {
    color: COLORS.primary,
  },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  emptySub: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  uploadCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  uploadInfo: {
    flex: 1,
    paddingRight: 10,
  },
  uploadTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  uploadMeta: {
    fontSize: 11.5,
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  openBtn: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
  },
  openBtnText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  deleteBtn: {
    backgroundColor: COLORS.dangerLight,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
  },
  deleteBtnText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '800',
  },
});
