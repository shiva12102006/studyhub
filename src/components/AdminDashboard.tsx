import React, {useState} from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {COLORS} from '../theme/colors';
import {Course, StudyMaterial, Subject, User} from '../types';
import {MaterialUploadForm} from './MaterialUploadForm';

interface AdminDashboardProps {
  currentUser: User | null;
  users: User[];
  courses: Course[];
  subjects: Subject[];
  materials: StudyMaterial[];
  onRequestAdminAuth: (mode: 'login' | 'register') => void;
  onAddMaterial: (material: StudyMaterial) => void;
  onDeleteMaterial: (materialId: string) => void;
  onAddSubject: (subject: Subject) => void;
  onPreviewMaterial: (material: StudyMaterial) => void;
}

type AdminSection = 'users' | 'manage' | 'add-pdf' | 'add-subject';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  users,
  courses,
  subjects,
  materials,
  onRequestAdminAuth,
  onAddMaterial,
  onDeleteMaterial,
  onAddSubject,
  onPreviewMaterial,
}) => {
  const [section, setSection] = useState<AdminSection>('users');

  // Add Subject state
  const [newSubCourseId, setNewSubCourseId] = useState(
    courses[0]?.id ?? 'btech-cse',
  );
  const [newSubName, setNewSubName] = useState('');
  const [newSubCode, setNewSubCode] = useState('');

  const registeredAdmin = users.find(u => u.role === 'admin');
  const studentsCount = users.filter(u => u.role === 'student').length;
  const authorsCount = users.filter(u => u.role === 'author').length;

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <View style={styles.lockedContainer}>
        <View style={styles.lockedCard}>
          <Image
            source={require('../assets/studyvault-logo.png')}
            style={styles.brandLogo}
            resizeMode="contain"
          />
          <Text style={styles.lockedTitle}>App Manager (Admin)</Text>
          <Text style={styles.lockedSub}>
            {registeredAdmin
              ? `Only ONE Admin is permitted for the entire app. Currently registered to ${registeredAdmin.email}. Login with Email + OTP to manage all users, authors, and materials.`
              : 'No Admin is registered yet (0/1). Register the single App Manager account using your Email + OTP to control the entire app.'}
          </Text>

          {registeredAdmin ? (
            <TouchableOpacity
              onPress={() => onRequestAdminAuth('login')}
              style={styles.adminLoginBtn}>
              <Text style={styles.adminLoginBtnText}>
                Admin Login (Email OTP)
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => onRequestAdminAuth('register')}
              style={styles.adminLoginBtn}>
              <Text style={styles.adminLoginBtnText}>
                Register the 1 App Admin (Email OTP)
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  }

  const handleCreateSubject = () => {
    if (newSubName.trim().length < 2 || newSubCode.trim().length < 2) {
      Alert.alert('Incomplete', 'Enter both Subject Name and Subject Code.');
      return;
    }
    const created: Subject = {
      id: `sub-${Date.now()}`,
      name: newSubName.trim(),
      code: newSubCode.trim().toUpperCase(),
      courseId: newSubCourseId,
    };
    onAddSubject(created);
    setNewSubName('');
    setNewSubCode('');
    Alert.alert(
      'Subject Added',
      `${created.name} (${created.code}) is now available across the app.`,
    );
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      {/* App Manager Stats Strip */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{materials.length}</Text>
          <Text style={styles.statLabel}>PDFs</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{studentsCount}</Text>
          <Text style={styles.statLabel}>Students</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{authorsCount}</Text>
          <Text style={styles.statLabel}>Authors</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>1/1</Text>
          <Text style={styles.statLabel}>Admin</Text>
        </View>
      </View>

      {/* Section Switcher */}
      <View style={styles.segmentRow}>
        {(
          [
            {key: 'users', label: `Users (${users.length})`},
            {key: 'manage', label: `All PDFs (${materials.length})`},
            {key: 'add-pdf', label: '+ PDF'},
            {key: 'add-subject', label: '+ Subject'},
          ] as {key: AdminSection; label: string}[]
        ).map(item => {
          const active = section === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              onPress={() => setSection(item.key)}
              style={[styles.segmentBtn, active && styles.segmentBtnActive]}>
              <Text
                style={[
                  styles.segmentText,
                  active && styles.segmentTextActive,
                ]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {section === 'users' && (
        <View>
          <View style={styles.singleAdminBanner}>
            <Text style={styles.singleAdminText}>
              Admin Account Active (1/1): {currentUser.email}
            </Text>
          </View>
          {users.map(u => {
            const crs = courses.find(c => c.id === u.courseId);
            return (
              <View key={u.id} style={styles.userCard}>
                <View style={styles.userTopRow}>
                  <Text style={styles.userName}>{u.name}</Text>
                  <View
                    style={[
                      styles.roleBadge,
                      u.role === 'admin'
                        ? styles.badgeAdmin
                        : u.role === 'author'
                          ? styles.badgeAuthor
                          : styles.badgeStudent,
                    ]}>
                    <Text
                      style={[
                        styles.roleBadgeText,
                        u.role === 'admin' && styles.roleBadgeTextAdmin,
                      ]}>
                      {u.role.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <Text style={styles.userEmail}>✉️ {u.email}</Text>
                <Text style={styles.userMeta}>
                  {u.role === 'student'
                    ? `Course: ${crs?.shortName ?? '-'} • ${u.subjectIds.length} Subjects`
                    : u.role === 'author'
                      ? `Uploader • ${u.specialization || 'Faculty'}`
                      : 'Whole App Manager (Sole Admin)'}
                </Text>
              </View>
            );
          })}
        </View>
      )}

      {section === 'manage' && (
        <View>
          {materials.map(item => {
            const sub = subjects.find(s => s.id === item.subjectId);
            const crs = courses.find(c => c.id === item.courseId);
            return (
              <View key={item.id} style={styles.manageCard}>
                <View style={styles.manageInfo}>
                  <Text style={styles.manageTitle}>{item.title}</Text>
                  <Text style={styles.manageMeta}>
                    {crs?.shortName} • {sub?.name} • By {item.uploadedBy}
                  </Text>
                </View>
                <View style={styles.manageActions}>
                  <TouchableOpacity
                    onPress={() => onPreviewMaterial(item)}
                    style={styles.previewBtn}>
                    <Text style={styles.previewBtnText}>Open</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() =>
                      Alert.alert(
                        'Delete Material',
                        `Remove "${item.title}"?`,
                        [
                          {text: 'Cancel', style: 'cancel'},
                          {
                            text: 'Delete',
                            style: 'destructive',
                            onPress: () => onDeleteMaterial(item.id),
                          },
                        ],
                      )
                    }
                    style={styles.deleteBtn}>
                    <Text style={styles.deleteBtnText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {section === 'add-pdf' && (
        <MaterialUploadForm
          currentUser={currentUser}
          courses={courses}
          subjects={subjects}
          onPublish={onAddMaterial}
        />
      )}

      {section === 'add-subject' && (
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Add New Subject to Course</Text>
          <Text style={styles.label}>Select Course</Text>
          <View style={styles.chipRow}>
            {courses.map(c => (
              <TouchableOpacity
                key={c.id}
                onPress={() => setNewSubCourseId(c.id)}
                style={[
                  styles.chip,
                  newSubCourseId === c.id && styles.chipActive,
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    newSubCourseId === c.id && styles.chipTextActive,
                  ]}>
                  {c.shortName}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Subject Name *</Text>
          <TextInput
            value={newSubName}
            onChangeText={setNewSubName}
            placeholder="e.g. Compiler Design"
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
          />

          <Text style={styles.label}>Subject Code *</Text>
          <TextInput
            value={newSubCode}
            onChangeText={setNewSubCode}
            placeholder="e.g. CS601"
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="characters"
            style={styles.input}
          />

          <TouchableOpacity
            onPress={handleCreateSubject}
            style={styles.publishBtn}>
            <Text style={styles.publishBtnText}>Create Subject</Text>
          </TouchableOpacity>
        </View>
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
  lockedTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  lockedSub: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 18,
  },
  adminLoginBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  adminLoginBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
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
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
  },
  segmentBtnActive: {
    backgroundColor: COLORS.card,
  },
  segmentText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  segmentTextActive: {
    color: COLORS.primary,
  },
  singleAdminBanner: {
    backgroundColor: COLORS.successLight,
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  singleAdminText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#065F46',
  },
  userCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  userTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userName: {
    fontSize: 14.5,
    fontWeight: '800',
    color: COLORS.text,
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeAdmin: {
    backgroundColor: COLORS.darkBg,
  },
  badgeAuthor: {
    backgroundColor: COLORS.primaryLight,
  },
  badgeStudent: {
    backgroundColor: COLORS.successLight,
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  roleBadgeTextAdmin: {
    color: '#FFFFFF',
  },
  userEmail: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  userMeta: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 3,
    fontWeight: '600',
  },
  manageCard: {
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
  manageInfo: {
    flex: 1,
    paddingRight: 10,
  },
  manageTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  manageMeta: {
    fontSize: 11.5,
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  manageActions: {
    flexDirection: 'row',
    gap: 8,
  },
  previewBtn: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
  },
  previewBtnText: {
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
  formCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 8,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 10,
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: '#FAFBFF',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bg,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  publishBtn: {
    marginTop: 16,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  publishBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
});
