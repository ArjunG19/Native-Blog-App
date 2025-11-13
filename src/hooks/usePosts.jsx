import { useState, useEffect } from 'react';
import { getPosts } from '../services/api';
import { getItem, setItem } from '../utils/storage';

export const usePosts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPosts = async () => {
    setLoading(true);
    setError(null);

    const result = await getPosts();

    if (result.success) {
      const limitedPosts = result.data.slice(0, 20);
      setPosts(limitedPosts);
      await setItem('@posts_cache', limitedPosts);
    } else {
      setError(result.error);
      // Try loading from cache
      const cachedPosts = await getItem('@posts_cache');
      if (cachedPosts) {
        setPosts(cachedPosts);
      }
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  return { posts, loading, error, refetch: fetchPosts };
};
