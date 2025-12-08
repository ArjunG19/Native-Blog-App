import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const PostSkeleton = () => {
  const { theme } = useTheme();
  const animatedValue = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [animatedValue]);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <View
      style={[
        styles.skeletonCard,
        { backgroundColor: theme.card, borderColor: theme.border },
      ]}
    >
      <View style={styles.skeletonHeader}>
        <Animated.View
          style={[
            styles.skeletonBadge,
            { backgroundColor: theme.border, opacity },
          ]}
        />
      </View>
      <Animated.View
        style={[
          styles.skeletonTitle,
          { backgroundColor: theme.border, opacity },
        ]}
      />
      <Animated.View
        style={[
          styles.skeletonBody,
          { backgroundColor: theme.border, opacity },
        ]}
      />
      <Animated.View
        style={[
          styles.skeletonBody,
          { backgroundColor: theme.border, opacity, width: '60%' },
        ]}
      />
      <Animated.View
        style={[
          styles.skeletonReadMore,
          { backgroundColor: theme.border, opacity },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  skeletonCard: {
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
  },
  skeletonHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  skeletonBadge: {
    width: 50,
    height: 24,
    borderRadius: 8,
  },
  skeletonTitle: {
    height: 22,
    borderRadius: 4,
    marginBottom: 10,
    width: '80%',
  },
  skeletonBody: {
    height: 16,
    borderRadius: 4,
    marginBottom: 8,
    width: '100%',
  },
  skeletonReadMore: {
    height: 14,
    borderRadius: 4,
    width: 100,
    marginTop: 4,
  },
});

export default PostSkeleton;

