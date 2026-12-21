import axios from 'axios';
import { ensureFreshAccessToken, refreshOidcToken } from './oidcAuth';

// Get API URLs from environment variables
const CHAT_API_HOST = import.meta.env.VITE_CHAT_API_URL;
const DOC_LOG_API_HOST = import.meta.env.VITE_DOC_LOG_API_URL;

// Validate API URLs
if (!CHAT_API_HOST) {
  console.error('Chat API URL not configured. Please check VITE_CHAT_API_URL in .env file');
}

if (!DOC_LOG_API_HOST) {
  console.error('DOC Log API URL not configured. Please check VITE_DOC_LOG_API_URL in .env file');
}

// Chat API instance
const chatApi = axios.create({
  baseURL: CHAT_API_HOST,
  timeout: 60000,  // Set timeout to 60 seconds
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: false
});

// Log API instance
const docLogApi = axios.create({
  baseURL: DOC_LOG_API_HOST,
  timeout: 60000,  // Set timeout to 60 seconds
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: false
});

// Add request interceptor
chatApi.interceptors.request.use(async (config) => {
  const token = await ensureFreshAccessToken();
  const user = getCurrentUser();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (user?.id) {
    config.headers['X-User-Id'] = user.id;
  }
  if (user?.role) {
    config.headers['X-User-Role'] = user.role;
  }
  return config;
});

export const getAuthConfig = async () => {
  const response = await chatApi.get('/auth/config');
  return response.data;
};

docLogApi.interceptors.request.use(async (config) => {
  const token = await ensureFreshAccessToken();
  const user = getCurrentUser();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (user?.id) {
    config.headers['X-User-Id'] = user.id;
  }
  if (user?.role) {
    config.headers['X-User-Role'] = user.role;
  }
  return config;
});

// Add response interceptor to handle custom headers
chatApi.interceptors.response.use((response) => {
  // Extract custom headers from response
  const customHeaders = {
    'X-Session-Id': response.headers['x-session-id'] || response.headers['X-Session-Id'],
    'X-Request-Id': response.headers['x-request-id'] || response.headers['X-Request-Id'],
    'X-User-Id': response.headers['x-user-id'] || response.headers['X-User-Id']
  };

  console.log('Response headers:', response.headers);
  console.log('Extracted custom headers:', customHeaders);
  
  // Add custom headers to response object
  response.customHeaders = customHeaders;
  
  return response;
}, async (error) => {
  const original = error?.config;
  if (error?.response?.status === 401 && original && !original._oidcRetried) {
    original._oidcRetried = true;
    const newToken = await refreshOidcToken();
    if (newToken) {
      original.headers = original.headers || {};
      original.headers.Authorization = `Bearer ${newToken}`;
      return chatApi(original);
    }
  }
  return Promise.reject(error);
});
docLogApi.interceptors.response.use((response) => {
  // Extract custom headers from response
  const customHeaders = {
    'X-Session-Id': response.headers['x-session-id'] || response.headers['X-Session-Id'],
    'X-Request-Id': response.headers['x-request-id'] || response.headers['X-Request-Id'],
    'X-User-Id': response.headers['x-user-id'] || response.headers['X-User-Id']
  };

  console.log('Response headers:', response.headers);
  console.log('Extracted custom headers:', customHeaders);
  
  // Add custom headers to response object
  response.customHeaders = customHeaders;
  
  return response;
});

export const getCurrentUser = () => {
  const userStr = localStorage.getItem('user');
  if (!userStr) {
    return null;
  }
  return JSON.parse(userStr);
};

export const getDocumentIndexLogs = async (page, pageSize, filters = {}) => {
  try {
    const user = getCurrentUser();
    if (!user) {
      return {
        items: [],
        total: 0
      };
    }

    const { dateRange, ...otherFilters } = filters;
    
    // Handle date range conversion from local to UTC
    let fromDate, toDate;
    if (dateRange?.start) {
      fromDate = new Date(dateRange.start);
      fromDate.setHours(0, 0, 0, 0);
    }
    
    if (dateRange?.end) {
      toDate = new Date(dateRange.end);
      toDate.setDate(toDate.getDate() + 1);
      toDate.setHours(0, 0, 0, 0);
      toDate = new Date(toDate.getTime() - 1);
    }

    // Create params object with correct parameter names
    const params = {
      page,
      page_size: pageSize
    };

    // Only add filters if they have valid values
    if (otherFilters.source?.trim()) {
      params.source = otherFilters.source;
    }

    if (otherFilters.sourceType && otherFilters.sourceType !== 'all') {
      params.source_type = otherFilters.sourceType;
    }

    if (otherFilters.status && otherFilters.status !== 'all') {
      params.status = otherFilters.status;
    }

    if (otherFilters.createdBy?.trim()) {
      params.created_by = otherFilters.createdBy;
    }

    // Always add date range if present
    if (dateRange?.start) {
      params.from_date = fromDate.toISOString();
    }

    if (dateRange?.end) {
      params.to_date = toDate.toISOString();
    }

    console.log('Request params:', params); // Add logging to debug

    const response = await docLogApi.get('/embedding/docs', { 
      params,
      headers: {
        'X-User-Id': user.id
      }
    });

    // Transform UTC dates to local timezone in the response
    const items = Array.isArray(response.data) ? response.data : (response.data.items || []);
    const transformedData = items.map(doc => ({
      ...doc,
      created_at: new Date(doc.created_at).toLocaleString(),
      modified_at: new Date(doc.modified_at).toLocaleString()
    }));

    return {
      items: transformedData,
      total: Array.isArray(response.data) ? response.data.length : (response.data.total || 0)
    };
  } catch (error) {
    console.error('Error fetching document logs:', error);
    throw error;
  }
};

export const getChatHistories = async (userId = null) => {
  try {
    // If userId is not provided, try to get it from localStorage
    if (!userId) {
      const user = JSON.parse(localStorage.getItem('user'));
      userId = user?.id;
    }

    if (!userId) {
      throw new Error('User ID is required');
    }

    const response = await chatApi.get(`/chat/histories/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error getting chat histories:', error);
    throw error;
  }
};

export const getChatHistory = async (sessionId) => {
  try {
    if (!sessionId?.trim()) {
      throw new Error('Invalid session ID');
    }

    const user = getCurrentUser();
    const response = await chatApi.get(`/chat/histories/${user.id}/${sessionId}`);
    return response.data;
  } catch (error) {
    console.error('Error getting chat history:', error);
    throw error;
  }
};

export const deleteChatHistory = async (sessionId) => {
  try {
    const user = getCurrentUser();
    const response = await chatApi.delete(`/chat/histories/${user.id}/${sessionId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting chat history:', error);
    throw error;
  }
};

export const sendChatQuery = async (userInput, headers = {}) => {
  try {
    const response = await chatApi.post('/chat/completion', { user_input: userInput },
        {
          headers: {
            ...headers,
            // Request server to expose all headers
            'Access-Control-Request-Headers': '*'
          },
          withCredentials: true
        }
    );
    return response;
  } catch (error) {
    console.error('Error sending chat query:', error);
    throw error;
  }
};

/**
 * Stream typed SSE events (status, citations, token, final, error, done) via fetch + ReadableStream.
 */
export const streamChatQuery = async (
  userInput,
  headers = {},
  callbacks = {},
  signal = undefined,
  options = {}
) => {
  const token = await ensureFreshAccessToken();
  const user = getCurrentUser();
  const reqId =
    headers['X-Request-Id'] ||
    (typeof crypto !== 'undefined' && crypto.randomUUID
      ? `req_${crypto.randomUUID()}`
      : `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
  const idemKey = headers['Idempotency-Key'] || reqId;
  const reqHeaders = {
    'Content-Type': 'application/json',
    Accept: 'text/event-stream',
    ...headers,
    'X-Request-Id': reqId,
    'Idempotency-Key': idemKey,
  };
  if (token) {
    reqHeaders.Authorization = `Bearer ${token}`;
  }
  if (user?.id && !reqHeaders['X-User-Id']) {
    reqHeaders['X-User-Id'] = user.id;
  }

  const bodyPayload = { user_input: userInput };
  if (options?.debug !== undefined) {
    bodyPayload.debug = Boolean(options.debug);
  }
  if (options?.preferences && typeof options.preferences === 'object') {
    bodyPayload.preferences = options.preferences;
  }

  const baseUrl = (CHAT_API_HOST || '').replace(/\/$/, '');
  const response = await fetch(`${baseUrl}/chat/stream`, {
    method: 'POST',
    headers: reqHeaders,
    body: JSON.stringify(bodyPayload),
    signal,
  });

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('token');
    }
    let detail = '';
    try {
      const payload = await response.json();
      detail = payload?.error_message || payload?.detail || payload?.message || '';
    } catch {
      // Ignore non-JSON error body
    }
    const err = new Error(
      response.status === 401
        ? 'Session expired. Please sign in again.'
        : detail && typeof detail === 'string'
          ? detail
          : response.status >= 500
            ? 'Service temporarily unavailable. Please ensure the backend and database are running, then retry.'
            : `Request failed (HTTP ${response.status})`
    );
    err.status = response.status;
    throw err;
  }

  const customHeaders = {
    'X-Session-Id': response.headers?.get?.('x-session-id') || response.headers?.get?.('X-Session-Id'),
    'X-Request-Id': response.headers?.get?.('x-request-id') || response.headers?.get?.('X-Request-Id'),
    'X-User-Id': response.headers?.get?.('x-user-id') || response.headers?.get?.('X-User-Id'),
  };

  if (!response.body) {
    throw new Error('Stream response body is empty.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let sawTerminalEvent = false;

  const dispatchFrame = (rawFrame) => {
    const lines = rawFrame.split(/\r?\n/);
    let eventName = 'message';
    const dataLines = [];
    for (const line of lines) {
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trim());
      }
    }
    if (dataLines.length === 0) return;
    const rawData = dataLines.join('\n');
    if (rawData === '[DONE]' || eventName === 'done') {
      callbacks.onDone?.({ customHeaders });
      return;
    }
    let parsed;
    try {
      parsed = JSON.parse(rawData);
    } catch {
      parsed = rawData;
    }
    if (eventName === 'status') {
      callbacks.onStatus?.(parsed);
    } else if (eventName === 'trace') {
      callbacks.onTrace?.(parsed);
    } else if (eventName === 'citations') {
      callbacks.onCitations?.(parsed?.citations || []);
    } else if (eventName === 'token') {
      callbacks.onToken?.(parsed?.delta ?? parsed?.content ?? '');
    } else if (eventName === 'final') {
      sawTerminalEvent = true;
      callbacks.onFinal?.({ ...(parsed || {}), customHeaders });
    } else if (eventName === 'error') {
      sawTerminalEvent = true;
      callbacks.onError?.(parsed);
    }
  };

  let doneReading = false;
  while (!doneReading) {
    const { value, done } = await reader.read();
    if (done) {
      doneReading = true;
      break;
    }
    buffer += decoder.decode(value, { stream: true });
    const frames = buffer.split(/\r?\n\r?\n/);
    buffer = frames.pop() || '';
    for (const frame of frames) {
      if (frame.trim()) {
        dispatchFrame(frame);
      }
    }
  }
  if (buffer.trim()) {
    dispatchFrame(buffer);
  }

  if (!sawTerminalEvent && !signal?.aborted) {
    throw new Error('Stream ended unexpectedly before completion.');
  }

  return { customHeaders };
};

export const uploadDocument = async (formData, userId) => {
  try {
    // Log FormData contents for debugging
    console.log('FormData contents:');
    for (let pair of formData.entries()) {
      console.log(`${pair[0]}: ${typeof pair[1] === 'object' ? 'File/Blob' : pair[1]}`);
    }

    const response = await docLogApi.post('/embedding/docs/upload', 
      formData,
      {
        headers: {
          'X-User-Id': userId,
          'Content-Type': 'multipart/form-data'
        }
      }
    );

    return response.data;
  } catch (error) {
    console.error('Upload error:', error);
    if (error.response?.data?.detail) {
      throw new Error(error.response.data.detail);
    }
    throw error;
  }
};

export const deleteDocumentIndexLog = async (logId) => {
  const user = getCurrentUser();
  await docLogApi.delete(`/embedding/docs/${logId}`, {
    headers: {
      'X-User-Id': user.id
    }
  });
  return { success: true };
};

export const recertifyDocument = async (id, payload = {}) => {
  const response = await docLogApi.post(
    `/api/documents/${encodeURIComponent(id)}/recertify`,
    payload
  );
  return response.data;
};

export const reindexDocument = async (id) => {
  const response = await docLogApi.post(
    `/api/documents/${encodeURIComponent(id)}/reindex`,
    {}
  );
  return response.data;
};

export const quarantineDocument = async (id, reason = '') => {
  const response = await docLogApi.post(
    `/api/documents/${encodeURIComponent(id)}/quarantine`,
    { reason }
  );
  return response.data;
};

export const updateMessageLike = async (sessionId, messageId, liked) => {
  try {
    const user = getCurrentUser();
    const response = await chatApi.patch(
        `/chat/histories/${user.id}/${sessionId}/${messageId}/like`,
        { liked }
    );
    return response.data;
  } catch (error) {
    console.error('Error updating message like:', error);
    throw error;
  }
}; 