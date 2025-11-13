import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { createPost } from '../services/api';
import { getItem, setItem, removeItem } from '../utils/storage';

const AddPostScreen = () => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const titleInputRef = useRef(null);
  const bodyInputRef = useRef(null);
  const navigation = useNavigation();
  const { theme } = useTheme();

  useEffect(() => {
    loadDraft();
  }, []);

  const loadDraft = async () => {
    const draft = await getItem('@draft_post');
    if (draft) {
      setTitle(draft.title || '');
      setBody(draft.body || '');
    }
  };

  const saveDraft = async () => {
    if (title || body) {
      await setItem('@draft_post', { title, body });
      Alert.alert('Draft Saved', 'Your post has been saved as a draft');
    }
  };

  const charactersLeft = useMemo(() => {
    return {
      title: 100 - title.length,
      body: 500 - body.length,
    };
  }, [title, body]);

  const handleSubmit = async () => {
    if (!title.trim() || !body.trim()) {
      Alert.alert('Error', 'Please fill in both fields');
      return;
    }

    setSubmitting(true);
    const result = await createPost({ title, body, userId: 1 });
    setSubmitting(false);

    if (result.success) {
      Alert.alert('Success', `Post created with ID: ${result.data.id}`, [
        {
          text: 'OK',
          onPress: () => {
            setTitle('');
            setBody('');
            removeItem('@draft_post');
            navigation.goBack();
          },
        },
      ]);
    } else {
      Alert.alert('Error', 'Failed to create post');
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.formContainer}>
        <Text style={[styles.formTitle, { color: theme.text }]}>
          ✍️ Create New Post
        </Text>

        <View
          style={[
            styles.inputContainer,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.label, { color: theme.text }]}>Title</Text>
          <TextInput
            ref={titleInputRef}
            style={[styles.input, { color: theme.text }]}
            placeholder="Enter post title..."
            placeholderTextColor={theme.textSecondary}
            value={title}
            onChangeText={setTitle}
            maxLength={100}
          />
          <Text style={[styles.charCount, { color: theme.textSecondary }]}>
            {charactersLeft.title} characters left
          </Text>
        </View>

        <View
          style={[
            styles.inputContainer,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.label, { color: theme.text }]}>Body</Text>
          <TextInput
            ref={bodyInputRef}
            style={[styles.input, styles.textArea, { color: theme.text }]}
            placeholder="Write your post content..."
            placeholderTextColor={theme.textSecondary}
            value={body}
            onChangeText={setBody}
            multiline
            maxLength={500}
          />
          <Text style={[styles.charCount, { color: theme.textSecondary }]}>
            {charactersLeft.body} characters left
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.submitButton, { backgroundColor: theme.primary }]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>Publish Post</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.draftButton, { borderColor: theme.border }]}
          onPress={saveDraft}
        >
          <Text style={[styles.draftButtonText, { color: theme.primary }]}>
            Save as Draft
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  formContainer: {
    padding: 15,
  },
  formTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  inputContainer: {
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  input: {
    fontSize: 16,
    padding: 10,
    borderRadius: 8,
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    marginTop: 5,
    textAlign: 'right',
  },
  submitButton: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  draftButton: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
  },
  draftButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AddPostScreen;