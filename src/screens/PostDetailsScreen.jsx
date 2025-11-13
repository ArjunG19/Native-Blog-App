import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { getPostById } from '../services/api';
import { getItem, setItem } from '../utils/storage';

const PostDetailsScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { postId } = route.params;
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const { theme } = useTheme();
  const mountedRef = useRef(true);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    fetchPostDetails();
    checkFavorite();
  }, [postId]);

  const fetchPostDetails = async () => {
    const result = await getPostById(postId);
    if (mountedRef.current) {
      if (result.success) {
        setPost(result.data);
      } else {
        Alert.alert('Error', 'Failed to load post details');
      }
      setLoading(false);
    }
  };

  const checkFavorite = async () => {
    const favorites = await getItem('@favorites');
    if (favorites && mountedRef.current) {
      setIsFavorite(favorites.includes(postId));
    }
  };

  const toggleFavorite = async () => {
    let favorites = (await getItem('@favorites')) || [];

    if (isFavorite) {
      favorites = favorites.filter((id) => id !== postId);
    } else {
      favorites.push(postId);
    }

    await setItem('@favorites', favorites);
    setIsFavorite(!isFavorite);
    Alert.alert(
      'Success',
      isFavorite ? 'Removed from favorites' : 'Added to favorites'
    );
  };

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.detailsContainer}>
        <View style={[styles.detailsCard, { backgroundColor: theme.card }]}>
          <View style={styles.detailsHeader}>
            <View style={[styles.postBadge, { backgroundColor: theme.primary }]}>
              <Text style={styles.postBadgeText}>#{post.id}</Text>
            </View>
            <TouchableOpacity onPress={toggleFavorite}>
              <Text style={styles.favoriteIcon}>{isFavorite ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.detailsTitle, { color: theme.text }]}>
            {post.title}
          </Text>
          <Text style={[styles.detailsBody, { color: theme.textSecondary }]}>
            {post.body}
          </Text>

          <View style={[styles.detailsMeta, { borderTopColor: theme.border }]}>
            <Text style={[styles.metaText, { color: theme.textSecondary }]}>
              User ID: {post.userId}
            </Text>
            <Text style={[styles.metaText, { color: theme.textSecondary }]}>
              Post ID: {post.id}
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailsContainer: {
    padding: 15,
  },
  detailsCard: {
    padding: 20,
    borderRadius: 12,
  },
  detailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  postBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  postBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  favoriteIcon: {
    fontSize: 28,
  },
  detailsTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    lineHeight: 32,
  },
  detailsBody: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 20,
  },
  detailsMeta: {
    borderTopWidth: 1,
    paddingTop: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaText: {
    fontSize: 14,
  },
});

export default PostDetailsScreen;