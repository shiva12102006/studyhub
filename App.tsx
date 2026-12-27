import React, {useEffect, useMemo, useState} from 'react';
import {
  Alert,
  FlatList,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import {AdminDashboard} from './src/components/AdminDashboard';
import {AuthModal, AuthMode} from './src/components/AuthModal';
import {AuthorStudio} from './src/components/AuthorStudio';
import {MaterialCard} from './src/components/MaterialCard';
import {OtaUpdateModal} from './src/components/OtaUpdateModal';
import {PdfReaderModal} from './src/components/PdfReaderModal';
import {SplashScreen} from './src/components/SplashScreen';
import {
  INITIAL_COURSES,
  INITIAL_MATERIALS,
  INITIAL_SUBJECTS,
  INITIAL_USERS,
} from './src/data/seedData';
import {checkForOtaUpdate} from './src/services/otaService';
import {COLORS} from './src/theme/colors';
import {Course, StudyMaterial, Subject, User, UserRole} from './src/types';

type MainTab = 'library' | 'my-study' | 'author' | 'admin';

const StudyVaultApp: React.FC = () => {
  const [courses] = useState<Course[]>(INITIAL_COURSES);
  const [subjects, setSubjects] = useState<Subject[]>(INITIAL_SUBJECTS);
  const [materials, setMaterials] = useState<StudyMaterial[]>(INITIAL_MATERIALS);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<MainTab>('library');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('all');
  const [selectedSubjectFilter, setSelectedSubjectFilter] =
    useState<string>('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  // Reader & Auth Modals
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [readerMaterial, setReaderMaterial] = useState<StudyMaterial | null>(
    null,
  );
  const [pendingMaterial, setPendingMaterial] = useState<StudyMaterial | null>(
    null,
  );
  const [authVisible, setAuthVisible] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<AuthMode>('login');
  const [authInitialRole, setAuthInitialRole] = useState<UserRole>('student');
  const [otaModalVisible, setOtaModalVisible] = useState(false);
  const [otaUpdateAvailable, setOtaUpdateAvailable] = useState(false);

  useEffect(() => {
    let active = true;
    checkForOtaUpdate()
      .then(result => {
        if (active && result.hasUpdate) {
          setOtaUpdateAvailable(true);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const courseMap = useMemo(() => {
    const map: Record<string, Course> = {};
    courses.forEach(c => {
      map[c.id] = c;
    });
    return map;
  }, [courses]);

  const subjectMap = useMemo(() => {
    const map: Record<string, Subject> = {};
    subjects.forEach(s => {
      map[s.id] = s;
    });
    return map;
  }, [subjects]);

  const visibleSubjectsForFilter = useMemo(() => {
    if (selectedCourseFilter === 'all') {
      return subjects;
    }
    return subjects.filter(s => s.courseId === selectedCourseFilter);
  }, [subjects, selectedCourseFilter]);

  const filteredLibraryMaterials = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return materials.filter(item => {
      if (
        selectedCourseFilter !== 'all' &&
        item.courseId !== selectedCourseFilter
      ) {
        return false;
      }
      if (
        selectedSubjectFilter !== 'all' &&
        item.subjectId !== selectedSubjectFilter
      ) {
        return false;
      }
      if (!query) {
        return true;
      }
      const subName = subjectMap[item.subjectId]?.name.toLowerCase() ?? '';
      const crsName = courseMap[item.courseId]?.shortName.toLowerCase() ?? '';
      return (
        item.title.toLowerCase().includes(query) ||
        item.author.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        subName.includes(query) ||
        crsName.includes(query)
      );
    });
  }, [
    materials,
    selectedCourseFilter,
    selectedSubjectFilter,
    searchQuery,
    subjectMap,
    courseMap,
  ]);

  const myStudyMaterials = useMemo(() => {
    if (!currentUser) {
      return [];
    }
    if (onlyBookmarked) {
      return materials.filter(m => bookmarks.includes(m.id));
    }
    if (currentUser.role !== 'student') {
      return materials;
    }
    return materials.filter(
      m =>
        m.courseId === currentUser.courseId &&
        currentUser.subjectIds.includes(m.subjectId),
    );
  }, [currentUser, materials, bookmarks, onlyBookmarked]);

  const openAuthModal = (
    mode: AuthMode = 'login',
    role: UserRole = 'student',
    materialToUnlock: StudyMaterial | null = null,
  ) => {
    setPendingMaterial(materialToUnlock);
    setAuthInitialMode(mode);
    setAuthInitialRole(role);
    setAuthVisible(true);
  };

  const handleOpenMaterial = (material: StudyMaterial) => {
    if (!currentUser || !currentUser.verified) {
      Alert.alert(
        'Email OTP Verification Required',
        `Please register with your Email or login with Email OTP to open "${material.title}".`,
        [
          {text: 'Cancel', style: 'cancel'},
          {
            text: 'Register w/ Email',
            onPress: () => openAuthModal('register', 'student', material),
          },
          {
            text: 'Login (Email OTP)',
            onPress: () => openAuthModal('login', 'student', material),
          },
        ],
      );
      return;
    }
    setReaderMaterial(material);
  };

  const handleAuthSuccess = (verifiedUser: User, isNewUser?: boolean) => {
    if (isNewUser) {
      if (
        verifiedUser.role === 'admin' &&
        users.some(u => u.role === 'admin')
      ) {
        Alert.alert(
          'Admin Limit Reached',
          'Only one Admin account can be registered for the app.',
        );
        return;
      }
      setUsers(prev => [...prev, verifiedUser]);
    }
    setCurrentUser(verifiedUser);
    setAuthVisible(false);

    if (verifiedUser.role === 'student') {
      setSelectedCourseFilter(verifiedUser.courseId);
      setSelectedSubjectFilter('all');
    }

    if (pendingMaterial) {
      const target = pendingMaterial;
      setPendingMaterial(null);
      setReaderMaterial(target);
    } else if (verifiedUser.role === 'author') {
      setActiveTab('author');
    } else if (verifiedUser.role === 'admin') {
      setActiveTab('admin');
    }
  };

  const handleToggleBookmark = (id: string) => {
    if (!currentUser) {
      openAuthModal('login', 'student', null);
      return;
    }
    setBookmarks(prev =>
      prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id],
    );
  };

  const handleToggleStudentSubject = (subjectId: string) => {
    if (!currentUser || currentUser.role !== 'student') {
      return;
    }
    const exists = currentUser.subjectIds.includes(subjectId);
    if (exists && currentUser.subjectIds.length === 1) {
      Alert.alert('Minimum 1 Subject', 'Keep at least one subject active.');
      return;
    }
    const updatedSubjects = exists
      ? currentUser.subjectIds.filter(id => id !== subjectId)
      : [...currentUser.subjectIds, subjectId];
    const updatedUser = {...currentUser, subjectIds: updatedSubjects};
    setCurrentUser(updatedUser);
    setUsers(prev =>
      prev.map(u => (u.id === updatedUser.id ? updatedUser : u)),
    );
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setReaderMaterial(null);
    setSelectedCourseFilter('all');
    setSelectedSubjectFilter('all');
    setActiveTab('library');
  };

  const handleSelectCourseFilter = (courseId: string) => {
    setSelectedCourseFilter(courseId);
    setSelectedSubjectFilter('all');
  };

  const renderLibraryTab = () => (
    <FlatList
      data={filteredLibraryMaterials}
      keyExtractor={item => item.id}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.listContent}
      ListHeaderComponent={
        <View>
          {/* Guest Lock Banner */}
          {!currentUser ? (
            <View style={styles.guestBanner}>
              <Image
                source={require('./src/assets/guest-banner-bg.jpg')}
                resizeMode="cover"
                style={styles.guestBannerImage}
              />
              <View style={styles.guestBannerOverlay}>
                <Text style={styles.guestBannerTitle}>
                  PDFs Locked in Guest Mode
                </Text>
                <View style={styles.guestBtnRow}>
                  <TouchableOpacity
                    onPress={() => openAuthModal('register', 'student')}
                    style={styles.guestPrimaryBtn}>
                    <Text style={styles.guestPrimaryBtnText}>
                      Register
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => openAuthModal('login', 'student')}
                    style={styles.guestSecondaryBtn}>
                    <Text style={styles.guestSecondaryBtnText}>
                      Login
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.welcomeStrip}>
              <Text style={styles.welcomeText}>
                ✓ Email OTP Verified •{' '}
                {currentUser.role === 'admin'
                  ? 'App Manager (Sole Admin)'
                  : currentUser.role === 'author'
                    ? `Author Uploader (${currentUser.email})`
                    : `Student Reader • ${
                        courseMap[currentUser.courseId]?.shortName ?? ''
                      } (${currentUser.subjectIds.length} Subjects)`}
              </Text>
            </View>
          )}

          {/* Search Bar */}
          <View style={styles.searchWrap}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search PDFs, subjects, authors..."
              placeholderTextColor={COLORS.textMuted}
              style={styles.searchInput}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Text style={styles.clearSearch}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Course Filter Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}>
            <TouchableOpacity
              onPress={() => handleSelectCourseFilter('all')}
              style={[
                styles.filterChip,
                selectedCourseFilter === 'all' && styles.filterChipActive,
              ]}>
              <Text
                style={[
                  styles.filterChipText,
                  selectedCourseFilter === 'all' &&
                    styles.filterChipTextActive,
                ]}>
                All Courses
              </Text>
            </TouchableOpacity>

            {courses.map(course => {
              const active = selectedCourseFilter === course.id;
              return (
                <TouchableOpacity
                  key={course.id}
                  onPress={() => handleSelectCourseFilter(course.id)}
                  style={[
                    styles.filterChip,
                    active && styles.filterChipActive,
                  ]}>
                  <Text
                    style={[
                      styles.filterChipText,
                      active && styles.filterChipTextActive,
                    ]}>
                    {course.shortName}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Subject Filter Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}>
            <TouchableOpacity
              onPress={() => setSelectedSubjectFilter('all')}
              style={[
                styles.subChip,
                selectedSubjectFilter === 'all' && styles.subChipActive,
              ]}>
              <Text
                style={[
                  styles.subChipText,
                  selectedSubjectFilter === 'all' && styles.subChipTextActive,
                ]}>
                All Subjects
              </Text>
            </TouchableOpacity>

            {visibleSubjectsForFilter.map(subject => {
              const active = selectedSubjectFilter === subject.id;
              return (
                <TouchableOpacity
                  key={subject.id}
                  onPress={() => setSelectedSubjectFilter(subject.id)}
                  style={[styles.subChip, active && styles.subChipActive]}>
                  <Text
                    style={[
                      styles.subChipText,
                      active && styles.subChipTextActive,
                    ]}>
                    {subject.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <Text style={styles.resultCount}>
            Showing {filteredLibraryMaterials.length} study PDF
            {filteredLibraryMaterials.length === 1 ? '' : 's'}
          </Text>
        </View>
      }
      renderItem={({item}) => (
        <MaterialCard
          material={item}
          course={courseMap[item.courseId]}
          subject={subjectMap[item.subjectId]}
          isLocked={!currentUser || !currentUser.verified}
          isBookmarked={bookmarks.includes(item.id)}
          isUserSubject={
            currentUser?.role === 'student' &&
            currentUser.subjectIds.includes(item.subjectId)
          }
          onPress={() => handleOpenMaterial(item)}
          onToggleBookmark={() => handleToggleBookmark(item.id)}
        />
      )}
      ListEmptyComponent={
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>No PDFs match your filter</Text>
          <Text style={styles.emptySub}>
            Try clearing search or switching course/subject filters.
          </Text>
        </View>
      }
    />
  );

  const renderMyStudyTab = () => {
    if (!currentUser) {
      return (
        <View style={styles.centeredWrap}>
          <View style={styles.lockedStudyCard}>
            <Image
              source={require('./src/assets/studyvault-logo.png')}
              style={styles.lockedBrandLogo}
              resizeMode="contain"
            />
            <Text style={styles.lockedTitle}>Student Reader Shelf</Text>
            <Text style={styles.lockedDesc}>
              Students register with their Email, pick their Course & Subjects,
              and verify login via Email OTP to read personalized PDFs.
            </Text>
            <TouchableOpacity
              onPress={() => openAuthModal('register', 'student')}
              style={styles.fullPrimaryBtn}>
              <Text style={styles.fullPrimaryBtnText}>
                Register as Student (Email)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => openAuthModal('login', 'student')}
              style={styles.fullOutlineBtn}>
              <Text style={styles.fullOutlineBtnText}>
                Already Registered? Login w/ Email OTP
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    const userCourseSubjects = subjects.filter(
      s => s.courseId === currentUser.courseId,
    );

    return (
      <FlatList
        data={myStudyMaterials}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <View style={styles.profileCard}>
              <Text style={styles.profileName}>{currentUser.name}</Text>
              <Text style={styles.profileMeta}>
                {currentUser.role === 'admin'
                  ? `App Manager (Admin) • ${currentUser.email}`
                  : currentUser.role === 'author'
                    ? `Author Uploader • ${currentUser.email}`
                    : `${courseMap[currentUser.courseId]?.name ?? ''} • ${
                        currentUser.email
                      }`}
              </Text>

              {currentUser.role === 'student' && (
                <View style={styles.mySubSection}>
                  <Text style={styles.mySubLabel}>
                    Tap subjects to customize your reading shelf:
                  </Text>
                  <View style={styles.mySubChips}>
                    {userCourseSubjects.map(sub => {
                      const active = currentUser.subjectIds.includes(sub.id);
                      return (
                        <TouchableOpacity
                          key={sub.id}
                          onPress={() => handleToggleStudentSubject(sub.id)}
                          style={[
                            styles.mySubChip,
                            active && styles.mySubChipActive,
                          ]}>
                          <Text
                            style={[
                              styles.mySubChipText,
                              active && styles.mySubChipTextActive,
                            ]}>
                            {active ? '✓ ' : '+ '}
                            {sub.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}
            </View>

            <View style={styles.shelfToggleRow}>
              <TouchableOpacity
                onPress={() => setOnlyBookmarked(false)}
                style={[
                  styles.shelfToggleBtn,
                  !onlyBookmarked && styles.shelfToggleActive,
                ]}>
                <Text
                  style={[
                    styles.shelfToggleText,
                    !onlyBookmarked && styles.shelfToggleTextActive,
                  ]}>
                  {currentUser.role === 'student'
                    ? `My Subjects (${myStudyMaterials.length})`
                    : `All PDFs (${myStudyMaterials.length})`}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setOnlyBookmarked(true)}
                style={[
                  styles.shelfToggleBtn,
                  onlyBookmarked && styles.shelfToggleActive,
                ]}>
                <Text
                  style={[
                    styles.shelfToggleText,
                    onlyBookmarked && styles.shelfToggleTextActive,
                  ]}>
                  ★ Bookmarks ({bookmarks.length})
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        }
        renderItem={({item}) => (
          <MaterialCard
            material={item}
            course={courseMap[item.courseId]}
            subject={subjectMap[item.subjectId]}
            isLocked={false}
            isBookmarked={bookmarks.includes(item.id)}
            isUserSubject={currentUser.subjectIds.includes(item.subjectId)}
            onPress={() => handleOpenMaterial(item)}
            onToggleBookmark={() => handleToggleBookmark(item.id)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>
              {onlyBookmarked
                ? 'No Bookmarked PDFs Yet'
                : 'No PDFs for selected subjects yet'}
            </Text>
            <Text style={styles.emptySub}>
              {onlyBookmarked
                ? 'Tap ☆ on any PDF card to save it here.'
                : 'Enable more subjects above or check All Courses in Library.'}
            </Text>
          </View>
        }
      />
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" />

      {/* Top App Header */}
      <View style={styles.topHeader}>
        <Image
          source={require('./src/assets/studyvault-header-logo.png')}
          style={styles.headerBrandLogo}
          resizeMode="contain"
        />

        <View style={styles.headerRightGroup}>
          <TouchableOpacity
            testID="header-ota-btn"
            onPress={() => setOtaModalVisible(true)}
            style={[
              styles.otaBtn,
              otaUpdateAvailable && styles.otaBtnReady,
            ]}>
            <Text style={styles.otaBtnText}>
              {otaUpdateAvailable ? 'Update!' : 'Updates'}
            </Text>
          </TouchableOpacity>

          {currentUser ? (
            <View style={styles.userActions}>
              <View style={styles.userBadge}>
                <Text style={styles.userBadgeText} numberOfLines={1}>
                  {currentUser.role === 'admin'
                    ? '🛡️ Admin'
                    : currentUser.role === 'author'
                      ? `✍️ ${currentUser.name.split(' ')[0]}`
                      : `🎓 ${currentUser.name.split(' ')[0]}`}
                </Text>
              </View>
              <TouchableOpacity
                testID="header-logout-btn"
                onPress={handleLogout}
                style={styles.logoutBtn}>
                <Text style={styles.logoutText}>Logout</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              testID="header-login-btn"
              onPress={() => openAuthModal('login', 'student')}
              style={styles.headerLoginBtn}>
              <Text style={styles.headerLoginText}>Email Login</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Main Content */}
      <View style={styles.body}>
        {activeTab === 'library' && renderLibraryTab()}
        {activeTab === 'my-study' && renderMyStudyTab()}
        {activeTab === 'author' && (
          <AuthorStudio
            currentUser={currentUser}
            courses={courses}
            subjects={subjects}
            materials={materials}
            onRequestAuthorAuth={mode => openAuthModal(mode, 'author')}
            onAddMaterial={newMat => setMaterials(prev => [newMat, ...prev])}
            onDeleteMaterial={id =>
              setMaterials(prev => prev.filter(m => m.id !== id))
            }
            onPreviewMaterial={mat => setReaderMaterial(mat)}
          />
        )}
        {activeTab === 'admin' && (
          <AdminDashboard
            currentUser={currentUser}
            users={users}
            courses={courses}
            subjects={subjects}
            materials={materials}
            onRequestAdminAuth={mode => openAuthModal(mode, 'admin')}
            onAddMaterial={newMat => setMaterials(prev => [newMat, ...prev])}
            onDeleteMaterial={id =>
              setMaterials(prev => prev.filter(m => m.id !== id))
            }
            onAddSubject={newSub => setSubjects(prev => [...prev, newSub])}
            onPreviewMaterial={mat => setReaderMaterial(mat)}
          />
        )}
      </View>

      {/* Bottom Tab Navigation */}
      <View style={styles.bottomBar}>
        {(
          [
            {key: 'library', icon: '📖', label: 'Library'},
            {key: 'my-study', icon: '🎓', label: 'My Study'},
            {key: 'author', icon: '✍️', label: 'Author'},
            {key: 'admin', icon: '🛡️', label: 'Admin'},
          ] as {key: MainTab; icon: string; label: string}[]
        ).map(tab => {
          const active = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              testID={`nav-tab-${tab.key}`}
              onPress={() => setActiveTab(tab.key)}
              style={[styles.navItem, active && styles.navItemActive]}>
              <Text style={styles.navIcon}>{tab.icon}</Text>
              <Text style={[styles.navLabel, active && styles.navLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Modals */}
      <AuthModal
        visible={authVisible}
        initialMode={authInitialMode}
        initialRegisterRole={authInitialRole}
        courses={courses}
        subjects={subjects}
        users={users}
        pendingMaterialTitle={pendingMaterial?.title}
        onClose={() => {
          setAuthVisible(false);
          setPendingMaterial(null);
        }}
        onAuthSuccess={handleAuthSuccess}
      />

      <PdfReaderModal
        visible={!!readerMaterial}
        material={readerMaterial}
        subjectName={
          readerMaterial ? subjectMap[readerMaterial.subjectId]?.name : undefined
        }
        isBookmarked={
          readerMaterial ? bookmarks.includes(readerMaterial.id) : false
        }
        onToggleBookmark={handleToggleBookmark}
        onClose={() => setReaderMaterial(null)}
      />

      <OtaUpdateModal
        visible={otaModalVisible}
        onClose={() => setOtaModalVisible(false)}
        onUpdateFound={setOtaUpdateAvailable}
      />
    </SafeAreaView>
  );
};

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <SafeAreaProvider>
      <View style={styles.rootWrap}>
        <StudyVaultApp />
        {showSplash ? (
          <SplashScreen durationMs={5000} onFinish={() => setShowSplash(false)} />
        ) : null}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  rootWrap: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.darkBg,
  },
  topHeader: {
    backgroundColor: COLORS.darkBg,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerBrandLogo: {
    width: 148,
    height: 32,
  },
  headerRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  otaBtn: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#334155',
  },
  otaBtnReady: {
    backgroundColor: '#059669',
    borderColor: '#10B981',
  },
  otaBtnText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
  },
  headerLoginBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 10,
  },
  headerLoginText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  userActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  userBadge: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    maxWidth: 115,
  },
  userBadgeText: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '700',
  },
  logoutBtn: {
    backgroundColor: '#334155',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  logoutText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '700',
  },
  body: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  listContent: {
    padding: 16,
    paddingBottom: 28,
  },
  guestBanner: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 14,
    minHeight: 132,
    justifyContent: 'flex-end',
    backgroundColor: COLORS.darkBg,
  },
  guestBannerImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  guestBannerOverlay: {
    padding: 16,
    paddingTop: 34,
    backgroundColor: 'rgba(15, 23, 42, 0.34)',
  },
  guestBannerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  guestBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  guestPrimaryBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  guestPrimaryBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  guestSecondaryBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  guestSecondaryBtnText: {
    color: COLORS.primary,
    fontSize: 12.5,
    fontWeight: '800',
  },
  welcomeStrip: {
    backgroundColor: COLORS.successLight,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  welcomeText: {
    color: '#065F46',
    fontSize: 12,
    fontWeight: '700',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  clearSearch: {
    fontSize: 15,
    color: COLORS.textMuted,
    paddingHorizontal: 4,
  },
  filterRow: {
    gap: 8,
    paddingBottom: 10,
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  subChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#E2E8F0',
  },
  subChipActive: {
    backgroundColor: COLORS.darkBg,
  },
  subChipText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  subChipTextActive: {
    color: '#FFFFFF',
  },
  resultCount: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 10,
  },
  emptyBox: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 10,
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
  centeredWrap: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  lockedStudyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  lockedBrandLogo: {
    width: 140,
    height: 92,
    marginBottom: 10,
  },
  lockedTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
  },
  lockedDesc: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 18,
  },
  fullPrimaryBtn: {
    width: '100%',
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  fullPrimaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  fullOutlineBtn: {
    width: '100%',
    backgroundColor: COLORS.bg,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  fullOutlineBtnText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 13.5,
  },
  profileCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  profileName: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  profileMeta: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  mySubSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  mySubLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  mySubChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  mySubChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bg,
  },
  mySubChipActive: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.success,
  },
  mySubChipText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  mySubChipTextActive: {
    color: '#065F46',
    fontWeight: '700',
  },
  shelfToggleRow: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 12,
    padding: 4,
    marginBottom: 12,
  },
  shelfToggleBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
  },
  shelfToggleActive: {
    backgroundColor: COLORS.card,
  },
  shelfToggleText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  shelfToggleTextActive: {
    color: COLORS.primary,
  },
  bottomBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: 12,
  },
  navItemActive: {
    backgroundColor: COLORS.primaryLight,
  },
  navIcon: {
    fontSize: 18,
  },
  navLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  navLabelActive: {
    color: COLORS.primary,
  },
});
