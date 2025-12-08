import { useState, useEffect, useCallback } from 'react';
import { getPosts } from '../services/api';
import { getItem, setItem } from '../utils/storage';

export const usePosts = (searchQuery = '', filterUserId = null, sortBy = 'id') => {
  const [posts, setPosts] = useState([]);
  const [allPosts, setAllPosts] = useState([]); // Store all fetched posts
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);
  const limit = 10;

  const fetchPosts = useCallback(async (pageNum = 1, append = false) => {
    if (pageNum === 1) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }
    setError(null);

    const result = await getPosts(pageNum, limit);

    if (result.success) {
      if (append) {
        setAllPosts(prev => {
          const newPosts = [...prev, ...result.data];
          // Save to cache asynchronously
          setItem('@posts_cache', newPosts).catch(() => {});
          return newPosts;
        });
      } else {
        setAllPosts(result.data);
        await setItem('@posts_cache', result.data);
      }
      setHasMore(result.hasMore);
      setTotal(result.total);
    } else {
      setError(result.error);
      // Try loading from cache
      const cachedPosts = await getItem('@posts_cache');
      if (cachedPosts) {
        setAllPosts(cachedPosts);
      }
    }

    setLoading(false);
    setLoadingMore(false);
  }, [limit]);

  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore) {
      setPage(prevPage => {
        const nextPage = prevPage + 1;
        fetchPosts(nextPage, true);
        return nextPage;
      });
    }
  }, [loadingMore, hasMore, fetchPosts]);

  const refetch = useCallback(() => {
    setPage(1);
    setAllPosts([]);
    fetchPosts(1, false);
  }, [fetchPosts]);

  // Filter and search posts
  useEffect(() => {
    let filtered = [...allPosts];

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        post =>
          post.title.toLowerCase().includes(query) ||
          post.body.toLowerCase().includes(query)
      );
    }

    // Apply user filter
    if (filterUserId) {
      filtered = filtered.filter(post => post.userId === filterUserId);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'id':
        default:
          return a.id - b.id;
      }
    });

    setPosts(filtered);
  }, [allPosts, searchQuery, filterUserId, sortBy]);

  useEffect(() => {
    fetchPosts(1, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { 
    posts, 
    loading, 
    loadingMore,
    error, 
    hasMore,
    total,
    refetch,
    loadMore
  };
};
