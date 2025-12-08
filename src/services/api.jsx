import axios from 'axios';

const BASE_URL = 'https://jsonplaceholder.typicode.com';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getPosts = async (page = 1, limit = 10) => {
  try {
    // JSONPlaceholder doesn't support pagination natively, so we'll fetch all and paginate client-side
    // In a real app, you'd use: `/posts?_page=${page}&_limit=${limit}`
    const response = await api.get('/posts');
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedData = response.data.slice(startIndex, endIndex);
    
    return { 
      success: true, 
      data: paginatedData,
      hasMore: endIndex < response.data.length,
      total: response.data.length
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const getPostById = async (id) => {
  try {
    const response = await api.get(`/posts/${id}`);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const createPost = async (postData) => {
  try {
    const response = await api.post('/posts', postData);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};