import { useState, useEffect } from 'react';
import { getItem, setItem as saveItem } from '../utils/storage';

export const useAsyncStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(initialValue);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoredValue();
  }, [key]);

  const loadStoredValue = async () => {
    try {
      const value = await getItem(key);
      if (value !== null) {
        setStoredValue(value);
      }
    } catch (error) {
      console.error('Error loading stored value:', error);
    } finally {
      setLoading(false);
    }
  };

  const setValue = async (value) => {
    try {
      setStoredValue(value);
      await saveItem(key, value);
    } catch (error) {
      console.error('Error storing value:', error);
    }
  };

  return [storedValue, setValue, loading];
};