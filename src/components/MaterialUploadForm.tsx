import React, {useEffect, useMemo, useState} from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {COLORS} from '../theme/colors';
import {Course, PdfPage, StudyMaterial, Subject, User} from '../types';

interface MaterialUploadFormProps {
  currentUser: User;
  courses: Course[];
  subjects: Subject[];
  onPublish: (material: StudyMaterial) => void;
}

const TAGS: StudyMaterial['tag'][] = ['Notes', 'Book', 'PYQ', 'Lab Manual'];

export const MaterialUploadForm: React.FC<MaterialUploadFormProps> = ({
  currentUser,
  courses,
  subjects,
  onPublish,
}) => {
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState(courses[0]?.id ?? 'btech-cse');
  const [subjectId, setSubjectId] = useState('');
  const [semester, setSemester] = useState('Sem 3');
  const [fileSize, setFileSize] = useState('1.8 MB');
  const [pdfUrl, setPdfUrl] = useState('');
  const [tag, setTag] = useState<StudyMaterial['tag']>('Notes');
  const [description, setDescription] = useState('');
  const [pageHeading, setPageHeading] = useState('');
  const [pageBody, setPageBody] = useState('');
  const [extraPages, setExtraPages] = useState<PdfPage[]>([]);

  const filteredSubjects = useMemo(
    () => subjects.filter(s => s.courseId === courseId),
    [subjects, courseId],
  );

  useEffect(() => {
    if (
      filteredSubjects.length > 0 &&
      !filteredSubjects.some(s => s.id === subjectId)
    ) {
      setSubjectId(filteredSubjects[0].id);
    }
  }, [filteredSubjects, subjectId]);

  const handleAddExtraPage = () => {
    if (!pageHeading.trim() || !pageBody.trim()) {
      Alert.alert(
        'Page Incomplete',
        'Enter both a Page Heading and Page Content before saving this page.',
      );
      return;
    }
    const nextPage: PdfPage = {
      pageNumber: extraPages.length + 1,
      heading: pageHeading.trim(),
      body: pageBody.trim(),
    };
    setExtraPages(prev => [...prev, nextPage]);
    setPageHeading('');
    setPageBody('');
  };

  const handleSubmit = () => {
    if (title.trim().length < 3) {
      Alert.alert('Missing Title', 'Please enter a PDF study material title.');
      return;
    }
    const activeSubjectId = subjectId || filteredSubjects[0]?.id;
    if (!activeSubjectId) {
      Alert.alert('Missing Subject', 'Please select a subject first.');
      return;
    }
    if (description.trim().length < 5) {
      Alert.alert('Missing Description', 'Please add a short description.');
      return;
    }

    const pages: PdfPage[] = [...extraPages];
    if (pageHeading.trim() || pageBody.trim()) {
      pages.push({
        pageNumber: pages.length + 1,
        heading: pageHeading.trim() || title.trim(),
        body: pageBody.trim() || description.trim(),
      });
    }
    if (pages.length === 0) {
      pages.push({
        pageNumber: 1,
        heading: title.trim(),
        body: description.trim(),
        keyPoints: [`Uploaded by ${currentUser.name} (${currentUser.role}).`],
      });
    }

    const newMaterial: StudyMaterial = {
      id: `mat-${Date.now()}`,
      title: title.trim(),
      courseId,
      subjectId: activeSubjectId,
      semester: semester.trim() || 'Sem 1',
      author: currentUser.name,
      uploadedById: currentUser.id,
      fileSize: fileSize.trim() || '1.5 MB',
      totalPages: pages.length,
      pdfUrl: pdfUrl.trim() || undefined,
      description: description.trim(),
      uploadedBy: currentUser.name,
      createdAt: new Date().toISOString().slice(0, 10),
      tag,
      pages,
    };

    onPublish(newMaterial);
    setTitle('');
    setPdfUrl('');
    setDescription('');
    setPageHeading('');
    setPageBody('');
    setExtraPages([]);

    Alert.alert(
      'Study Material Uploaded!',
      `"${newMaterial.title}" is now live in the Library for Student readers.`,
    );
  };

  return (
    <View style={styles.formCard}>
      <Text style={styles.sectionTitle}>Upload New Study Material (PDF)</Text>
      <Text style={styles.uploaderLine}>
        Publishing as: {currentUser.name} ({currentUser.email})
      </Text>

      <Text style={styles.label}>PDF Title *</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="e.g. Compiler Design Unit 1-3 Notes"
        placeholderTextColor={COLORS.textMuted}
        style={styles.input}
      />

      <Text style={styles.label}>Course *</Text>
      <View style={styles.chipRow}>
        {courses.map(c => (
          <TouchableOpacity
            key={c.id}
            onPress={() => setCourseId(c.id)}
            style={[styles.chip, courseId === c.id && styles.chipActive]}>
            <Text
              style={[
                styles.chipText,
                courseId === c.id && styles.chipTextActive,
              ]}>
              {c.shortName}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Subject *</Text>
      <View style={styles.chipRow}>
        {filteredSubjects.map(s => (
          <TouchableOpacity
            key={s.id}
            onPress={() => setSubjectId(s.id)}
            style={[styles.chip, subjectId === s.id && styles.chipActive]}>
            <Text
              style={[
                styles.chipText,
                subjectId === s.id && styles.chipTextActive,
              ]}>
              {s.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Material Type</Text>
      <View style={styles.chipRow}>
        {TAGS.map(t => (
          <TouchableOpacity
            key={t}
            onPress={() => setTag(t)}
            style={[styles.chip, tag === t && styles.chipActive]}>
            <Text
              style={[styles.chipText, tag === t && styles.chipTextActive]}>
              {t}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.twoCol}>
        <View style={styles.col}>
          <Text style={styles.label}>Semester</Text>
          <TextInput
            value={semester}
            onChangeText={setSemester}
            placeholder="Sem 3"
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
          />
        </View>
        <View style={styles.col}>
          <Text style={styles.label}>File Size</Text>
          <TextInput
            value={fileSize}
            onChangeText={setFileSize}
            placeholder="2.0 MB"
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
          />
        </View>
      </View>

      <Text style={styles.label}>External PDF URL (Optional)</Text>
      <TextInput
        value={pdfUrl}
        onChangeText={setPdfUrl}
        placeholder="https://example.com/notes.pdf"
        placeholderTextColor={COLORS.textMuted}
        autoCapitalize="none"
        style={styles.input}
      />

      <Text style={styles.label}>Short Description *</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Summary of topics covered in this PDF..."
        placeholderTextColor={COLORS.textMuted}
        multiline
        style={[styles.input, styles.textArea]}
      />

      <View style={styles.pageBuilderBox}>
        <Text style={styles.builderTitle}>
          Built-in PDF Reader Pages ({extraPages.length} saved)
        </Text>
        <TextInput
          value={pageHeading}
          onChangeText={setPageHeading}
          placeholder="Page Heading (e.g. Chapter 1: Introduction)"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />
        <TextInput
          value={pageBody}
          onChangeText={setPageBody}
          placeholder="Write readable notes/content for this PDF page..."
          placeholderTextColor={COLORS.textMuted}
          multiline
          style={[styles.input, styles.textArea]}
        />
        <TouchableOpacity
          onPress={handleAddExtraPage}
          style={styles.secondaryBtn}>
          <Text style={styles.secondaryBtnText}>
            + Save Page & Add Next Page
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={handleSubmit} style={styles.publishBtn}>
        <Text style={styles.publishBtnText}>Publish Study Material PDF</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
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
  },
  uploaderLine: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
    marginTop: 3,
    marginBottom: 6,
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
  textArea: {
    minHeight: 74,
    textAlignVertical: 'top',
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
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  col: {
    flex: 1,
  },
  pageBuilderBox: {
    marginTop: 14,
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  builderTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginBottom: 8,
  },
  secondaryBtn: {
    marginTop: 8,
    backgroundColor: COLORS.primaryLight,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: COLORS.primary,
    fontSize: 12.5,
    fontWeight: '800',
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
