import React, {useEffect, useMemo, useState} from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {COLORS} from '../theme/colors';
import {Course, Subject, User, UserRole} from '../types';

export type AuthMode = 'login' | 'register';

interface AuthModalProps {
  visible: boolean;
  initialMode?: AuthMode;
  initialRegisterRole?: UserRole;
  courses: Course[];
  subjects: Subject[];
  users: User[];
  pendingMaterialTitle?: string;
  onClose: () => void;
  onAuthSuccess: (user: User, isNewUser?: boolean) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const AuthModal: React.FC<AuthModalProps> = ({
  visible,
  initialMode = 'login',
  initialRegisterRole = 'student',
  courses,
  subjects,
  users,
  pendingMaterialTitle,
  onClose,
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [registerRole, setRegisterRole] =
    useState<UserRole>(initialRegisterRole);
  const [step, setStep] = useState<'form' | 'otp'>('form');

  // Form fields
  const [loginEmail, setLoginEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState(
    courses[0]?.id ?? 'btech-cse',
  );
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>([]);

  // OTP state
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState('');
  const [pendingUser, setPendingUser] = useState<User | null>(null);

  const existingAdmin = useMemo(
    () => users.find(u => u.role === 'admin'),
    [users],
  );

  useEffect(() => {
    if (visible) {
      setMode(initialMode);
      setRegisterRole(initialRegisterRole);
      setStep('form');
      setError('');
      setOtpInput('');
      setGeneratedOtp('');
      setPendingUser(null);
      setCountdown(0);
    } else {
      setCountdown(0);
    }
  }, [visible, initialMode, initialRegisterRole]);

  useEffect(() => {
    if (countdown <= 0) {
      return;
    }
    const timer = setInterval(() => {
      setCountdown(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const courseSubjects = useMemo(
    () => subjects.filter(s => s.courseId === selectedCourseId),
    [subjects, selectedCourseId],
  );

  useEffect(() => {
    setSelectedSubjectIds(courseSubjects.slice(0, 2).map(s => s.id));
  }, [courseSubjects]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setStep('form');
    setError('');
    setOtpInput('');
    setGeneratedOtp('');
    setPendingUser(null);
  };

  const toggleSubject = (subjectId: string) => {
    setSelectedSubjectIds(prev =>
      prev.includes(subjectId)
        ? prev.filter(id => id !== subjectId)
        : [...prev, subjectId],
    );
  };

  const triggerEmailOtp = (targetUser: User) => {
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(code);
    setOtpInput('');
    setCountdown(30);
    setPendingUser(targetUser);
    setStep('otp');
    setError('');
  };

  const handleSendOtp = () => {
    setError('');

    if (mode === 'login') {
      const normalized = loginEmail.trim().toLowerCase();
      if (!EMAIL_REGEX.test(normalized)) {
        setError('Please enter a valid registered email address.');
        return;
      }
      const existing = users.find(u => u.email.toLowerCase() === normalized);
      if (!existing) {
        setError(
          'No account found with this email. Please register with your email first.',
        );
        return;
      }
      triggerEmailOtp(existing);
      return;
    }

    // Registration validation
    if (registerRole === 'admin' && existingAdmin) {
      setError(
        'Only one Admin account can be registered for the entire app.',
      );
      return;
    }
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    const normalizedEmail = regEmail.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      setError('Please enter a valid email address for registration & OTP.');
      return;
    }
    if (users.some(u => u.email.toLowerCase() === normalizedEmail)) {
      setError(
        'This email is already registered. Switch to Login with Email OTP.',
      );
      return;
    }
    if (registerRole === 'student' && selectedSubjectIds.length === 0) {
      setError('Select at least one subject for your course.');
      return;
    }

    const newUser: User = {
      id: `${registerRole}-${Date.now()}`,
      name: fullName.trim(),
      email: normalizedEmail,
      courseId: registerRole === 'student' ? selectedCourseId : '',
      subjectIds: registerRole === 'student' ? selectedSubjectIds : [],
      specialization:
        registerRole === 'author'
          ? specialization.trim() || 'Academic Author'
          : undefined,
      role: registerRole,
      verified: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    triggerEmailOtp(newUser);
  };

  const handleVerifyOtp = () => {
    if (otpInput.trim().length !== 4) {
      setError('Enter the 4-digit Email OTP.');
      return;
    }
    if (otpInput.trim() !== generatedOtp) {
      setError('Incorrect OTP. Check the Email OTP box above.');
      return;
    }
    if (!pendingUser) {
      return;
    }
    const isNew = mode === 'register';
    onAuthSuccess(pendingUser, isNew);
  };

  const handleResendOtp = () => {
    if (countdown > 0 || !pendingUser) {
      return;
    }
    triggerEmailOtp(pendingUser);
  };

  const adminLockedForRegister =
    mode === 'register' && registerRole === 'admin' && !!existingAdmin;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}>
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTextWrap}>
              <Text style={styles.headerTitle}>
                {step === 'otp'
                  ? 'Email OTP Security Check'
                  : 'StudyVault Account'}
              </Text>
              <Text style={styles.headerSubtitle}>
                {pendingMaterialTitle
                  ? `Verify via Email OTP to read "${pendingMaterialTitle}"`
                  : 'Register with Email • Login secured with Email OTP'}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Login / Register Mode Switch */}
          {step === 'form' && (
            <View style={styles.tabRow}>
              <TouchableOpacity
                testID="auth-tab-login"
                onPress={() => switchMode('login')}
                style={[styles.tabBtn, mode === 'login' && styles.tabBtnActive]}>
                <Text
                  style={[
                    styles.tabText,
                    mode === 'login' && styles.tabTextActive,
                  ]}>
                  Login (Email OTP)
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                testID="auth-tab-register"
                onPress={() => switchMode('register')}
                style={[
                  styles.tabBtn,
                  mode === 'register' && styles.tabBtnActive,
                ]}>
                <Text
                  style={[
                    styles.tabText,
                    mode === 'register' && styles.tabTextActive,
                  ]}>
                  Register w/ Email
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollBody}>
            {step === 'form' ? (
              mode === 'login' ? (
                <View>
                  <View style={styles.demoBox}>
                    <Text style={styles.demoTitle}>
                      Quick Demo Emails (OTP Security Check)
                    </Text>
                    <View style={styles.demoChipsRow}>
                      <TouchableOpacity
                        onPress={() => setLoginEmail('aarav@student.edu')}
                        style={styles.demoFillBtn}>
                        <Text style={styles.demoFillText}>
                          Student: aarav@student.edu
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => setLoginEmail('neha@author.edu')}
                        style={styles.demoFillBtn}>
                        <Text style={styles.demoFillText}>
                          Author: neha@author.edu
                        </Text>
                      </TouchableOpacity>
                      {existingAdmin && (
                        <TouchableOpacity
                          onPress={() => setLoginEmail(existingAdmin.email)}
                          style={[styles.demoFillBtn, styles.adminDemoBtn]}>
                          <Text style={styles.demoFillText}>
                            Admin: {existingAdmin.email}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>

                  <Text style={styles.label}>Registered Email Address *</Text>
                  <TextInput
                    testID="login-email-input"
                    value={loginEmail}
                    onChangeText={setLoginEmail}
                    placeholder="Enter your registered email"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={styles.input}
                  />
                  <Text style={styles.helperText}>
                    An OTP verification code will be sent to your email before
                    signing in.
                  </Text>
                </View>
              ) : (
                <View>
                  <Text style={styles.label}>Select Account Role *</Text>
                  <View style={styles.roleRow}>
                    {(
                      [
                        {
                          role: 'student',
                          title: '🎓 Student',
                          sub: 'Reader',
                        },
                        {
                          role: 'author',
                          title: '✍️ Author',
                          sub: 'Uploader',
                        },
                        {
                          role: 'admin',
                          title: '🛡️ Admin',
                          sub: existingAdmin ? 'Taken (1/1)' : 'Manager (0/1)',
                        },
                      ] as {role: UserRole; title: string; sub: string}[]
                    ).map(item => {
                      const active = registerRole === item.role;
                      return (
                        <TouchableOpacity
                          key={item.role}
                          testID={`role-option-${item.role}`}
                          onPress={() => {
                            setRegisterRole(item.role);
                            setError('');
                          }}
                          style={[
                            styles.roleCard,
                            active && styles.roleCardActive,
                          ]}>
                          <Text
                            style={[
                              styles.roleTitle,
                              active && styles.roleTitleActive,
                            ]}>
                            {item.title}
                          </Text>
                          <Text
                            style={[
                              styles.roleSub,
                              active && styles.roleSubActive,
                            ]}>
                            {item.sub}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {adminLockedForRegister ? (
                    <View style={styles.adminLimitBox}>
                      <Text style={styles.adminLimitTitle}>
                        🔒 Single Admin Limit Reached
                      </Text>
                      <Text style={styles.adminLimitText}>
                        Only ONE user can register as the App Manager (Admin).
                        Admin is already registered with{' '}
                        <Text style={styles.boldEmail}>
                          {existingAdmin?.email}
                        </Text>
                        .
                      </Text>
                      <TouchableOpacity
                        onPress={() => {
                          switchMode('login');
                          setLoginEmail(existingAdmin?.email ?? '');
                        }}
                        style={styles.switchLoginBtn}>
                        <Text style={styles.switchLoginBtnText}>
                          Go to Admin Login (Email OTP)
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <>
                      <Text style={styles.label}>Full Name *</Text>
                      <TextInput
                        testID="register-name-input"
                        value={fullName}
                        onChangeText={setFullName}
                        placeholder={
                          registerRole === 'admin'
                            ? 'e.g. App Manager Name'
                            : registerRole === 'author'
                              ? 'e.g. Prof. Rohan Mehta'
                              : 'e.g. Priya Singh'
                        }
                        placeholderTextColor={COLORS.textMuted}
                        style={styles.input}
                      />

                      <Text style={styles.label}>
                        Email Address (Used for Registration & Login OTP) *
                      </Text>
                      <TextInput
                        testID="register-email-input"
                        value={regEmail}
                        onChangeText={setRegEmail}
                        placeholder="name@college.edu"
                        placeholderTextColor={COLORS.textMuted}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        style={styles.input}
                      />

                      {registerRole === 'student' && (
                        <>
                          <Text style={styles.label}>Select Course *</Text>
                          <View style={styles.chipGrid}>
                            {courses.map(course => {
                              const active = selectedCourseId === course.id;
                              return (
                                <TouchableOpacity
                                  key={course.id}
                                  onPress={() => setSelectedCourseId(course.id)}
                                  style={[
                                    styles.selectChip,
                                    active && styles.selectChipActive,
                                  ]}>
                                  <Text
                                    style={[
                                      styles.selectChipText,
                                      active && styles.selectChipTextActive,
                                    ]}>
                                    {course.shortName}
                                  </Text>
                                </TouchableOpacity>
                              );
                            })}
                          </View>

                          <Text style={styles.label}>
                            Choose Subjects ({selectedSubjectIds.length}{' '}
                            selected) *
                          </Text>
                          <View style={styles.chipGrid}>
                            {courseSubjects.map(subject => {
                              const active = selectedSubjectIds.includes(
                                subject.id,
                              );
                              return (
                                <TouchableOpacity
                                  key={subject.id}
                                  onPress={() => toggleSubject(subject.id)}
                                  style={[
                                    styles.subjectChip,
                                    active && styles.subjectChipActive,
                                  ]}>
                                  <Text
                                    style={[
                                      styles.subjectChipText,
                                      active && styles.subjectChipTextActive,
                                    ]}>
                                    {active ? '✓ ' : '+ '}
                                    {subject.name}
                                  </Text>
                                </TouchableOpacity>
                              );
                            })}
                          </View>
                        </>
                      )}

                      {registerRole === 'author' && (
                        <>
                          <Text style={styles.label}>
                            Department / Specialization
                          </Text>
                          <TextInput
                            value={specialization}
                            onChangeText={setSpecialization}
                            placeholder="e.g. Data Structures & Cloud Computing"
                            placeholderTextColor={COLORS.textMuted}
                            style={styles.input}
                          />
                        </>
                      )}

                      {registerRole === 'admin' && (
                        <View style={styles.adminSlotNotice}>
                          <Text style={styles.adminSlotText}>
                            ⚠️ You are claiming the single Admin slot (1/1).
                            After verification, no other user can register as
                            Admin.
                          </Text>
                        </View>
                      )}
                    </>
                  )}
                </View>
              )
            ) : (
              <View>
                {/* Simulated Email OTP Inbox */}
                <View style={styles.emailBanner}>
                  <View style={styles.emailTopRow}>
                    <Text style={styles.emailBadge}>
                      ✉️ EMAIL OTP SECURITY CODE
                    </Text>
                    <TouchableOpacity onPress={() => setOtpInput(generatedOtp)}>
                      <Text style={styles.autoFillLink}>Auto-fill OTP</Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.emailMeta}>
                    To: {pendingUser?.email} ({pendingUser?.role.toUpperCase()})
                  </Text>
                  <Text style={styles.emailMessage}>
                    Your StudyVault security OTP is{' '}
                    <Text style={styles.emailCode}>{generatedOtp}</Text>
                  </Text>
                </View>

                <Text style={styles.label}>Enter 4-Digit Email OTP</Text>
                <TextInput
                  testID="otp-code-input"
                  value={otpInput}
                  onChangeText={text => setOtpInput(text.replace(/\D/g, ''))}
                  placeholder="• • • •"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="number-pad"
                  maxLength={4}
                  style={styles.otpField}
                />

                {error ? <Text style={styles.errorText}>{error}</Text> : null}

                <TouchableOpacity
                  testID="verify-otp-btn"
                  onPress={handleVerifyOtp}
                  style={styles.primaryBtn}>
                  <Text style={styles.primaryBtnText}>
                    Verify Email OTP & Continue
                  </Text>
                </TouchableOpacity>

                <View style={styles.otpFooterRow}>
                  <TouchableOpacity onPress={() => setStep('form')}>
                    <Text style={styles.linkText}>← Change Email</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    disabled={countdown > 0}
                    onPress={handleResendOtp}>
                    <Text
                      style={[
                        styles.linkText,
                        countdown > 0 && styles.disabledLink,
                      ]}>
                      {countdown > 0
                        ? `Resend OTP in ${countdown}s`
                        : 'Resend Email OTP'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {step === 'form' && error ? (
              <Text style={styles.errorText}>{error}</Text>
            ) : null}

            {step === 'form' && !adminLockedForRegister && (
              <TouchableOpacity
                testID="send-otp-btn"
                onPress={handleSendOtp}
                style={styles.primaryBtn}>
                <Text style={styles.primaryBtnText}>
                  {mode === 'register'
                    ? 'Send Email OTP & Register'
                    : 'Send Security OTP to Email'}
                </Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.58)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '92%',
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
    paddingRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
    lineHeight: 18,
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
    color: COLORS.textSecondary,
    fontWeight: '700',
  },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 14,
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    padding: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: COLORS.card,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.primary,
    fontWeight: '800',
  },
  scrollBody: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 20,
  },
  demoBox: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#D6DBFF',
  },
  demoTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
    marginBottom: 8,
  },
  demoChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  demoFillBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  adminDemoBtn: {
    backgroundColor: COLORS.darkBg,
  },
  demoFillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  roleRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  roleCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  roleCardActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  roleTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.text,
  },
  roleTitleActive: {
    color: COLORS.primary,
  },
  roleSub: {
    fontSize: 10.5,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 2,
  },
  roleSubActive: {
    color: COLORS.primaryDark,
  },
  adminLimitBox: {
    backgroundColor: COLORS.dangerLight,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
    marginTop: 6,
  },
  adminLimitTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#991B1B',
  },
  adminLimitText: {
    fontSize: 12.5,
    color: '#7F1D1D',
    lineHeight: 18,
    marginTop: 4,
  },
  boldEmail: {
    fontWeight: '800',
  },
  switchLoginBtn: {
    marginTop: 12,
    backgroundColor: COLORS.darkBg,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  switchLoginBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  adminSlotNotice: {
    backgroundColor: COLORS.accentLight,
    borderRadius: 10,
    padding: 10,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  adminSlotText: {
    fontSize: 12,
    color: '#92400E',
    fontWeight: '600',
    lineHeight: 17,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: COLORS.text,
    backgroundColor: '#FAFBFF',
    marginBottom: 6,
  },
  helperText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  selectChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bg,
  },
  selectChipActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  selectChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  selectChipTextActive: {
    color: '#FFFFFF',
  },
  subjectChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#FFF',
  },
  subjectChipActive: {
    borderColor: COLORS.success,
    backgroundColor: COLORS.successLight,
  },
  subjectChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  subjectChipTextActive: {
    color: '#065F46',
    fontWeight: '700',
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 8,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 14,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  emailBanner: {
    backgroundColor: COLORS.successLight,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    marginBottom: 14,
  },
  emailTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  emailBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: '#065F46',
    letterSpacing: 0.6,
  },
  autoFillLink: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    textDecorationLine: 'underline',
  },
  emailMeta: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#047857',
    marginBottom: 4,
  },
  emailMessage: {
    fontSize: 13.5,
    color: '#064E3B',
    lineHeight: 19,
  },
  emailCode: {
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 2,
  },
  otpField: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 14,
    textAlign: 'center',
    color: COLORS.text,
    backgroundColor: '#FAFBFF',
  },
  otpFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  disabledLink: {
    color: COLORS.textMuted,
  },
});
