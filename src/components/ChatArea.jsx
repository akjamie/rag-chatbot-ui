import { useEffect, useRef, useState } from 'react';
import { Alert, Avatar, Box, Button, IconButton, MenuItem, Paper, Popover, Select, Snackbar, TextField, Tooltip, Typography } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import ThumbUpAltIcon from '@mui/icons-material/ThumbUpAlt';
import ThumbDownAltIcon from '@mui/icons-material/ThumbDownAlt';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import TuneIcon from '@mui/icons-material/Tune';
import RichMessageContent from './RichMessageContent';
import SourcesBar from './SourcesBar';
import { getChatHistory, streamChatQuery, updateMessageLike } from '../services/api';
import { keyframes, styled } from '@mui/material/styles';
import UserAvatar from './UserAvatar';
import ExecutionPathPill from './ExecutionPathPill';
import EvidenceDrawer from './EvidenceDrawer';
import ThinkingIndicator from './ThinkingIndicator';
import StreamErrorCard from './StreamErrorCard';
import ExecutionTracePanel from './ExecutionTracePanel';
import { getInitialDebugMode, subscribeDebugMode } from '../utils/debugMode';
import { extractTraceAndRefusal } from '../utils/citations';
import StopCircleOutlinedIcon from '@mui/icons-material/StopCircleOutlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';

const typingAnimation = keyframes`
  0% { opacity: .2; }
  20% { opacity: 1; }
  100% { opacity: .2; }
`;

// Create a styled wrapper component instead
const StyledChatArea = styled(Box)(({ theme }) => ({
  '& .typing-dot': {
    animation: `${typingAnimation} 1.4s infinite`,
    '&:nth-of-type(2)': {
      animationDelay: '.2s',
    },
    '&:nth-of-type(3)': {
      animationDelay: '.4s',
    }
  }
}));

function ChatArea({ selectedChat, onNewSession, user }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [currentSession, setCurrentSession] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [streamStatus, setStreamStatus] = useState('');
  const [streamStage, setStreamStage] = useState('');
  const [debugMode, setDebugMode] = useState(getInitialDebugMode);
  const [activeCitation, setActiveCitation] = useState(null);
  const [settingsAnchorEl, setSettingsAnchorEl] = useState(null);
  const [preferences, setPreferences] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('rag_user_preferences') || '{}');
      return {
        style: saved.style || 'auto',
        language: saved.language || 'auto',
      };
    } catch {
      return { style: 'auto', language: 'auto' };
    }
  });

  const updatePreference = (key, value) => {
    setPreferences((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem('rag_user_preferences', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    return subscribeDebugMode(setDebugMode);
  }, []);
  const abortControllerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  const handleStopStreaming = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsLoading(false);
      setStreamStatus('');
      setStreamStage('');
    }
  };
  const [toast, setToast] = useState({
    open: false,
    message: '',
    severity: 'error'
  });

  // Debug log for selectedChat
  useEffect(() => {
    console.log('Selected chat changed:', selectedChat);
  }, [selectedChat]);

  // Debug current session changes
  useEffect(() => {
    console.log('Current session updated:', currentSession);
  }, [currentSession]);

  // Watch for selectedChat changes or deletion and abort any active stream
  useEffect(() => {
    const handleChatChange = async () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
        setIsLoading(false);
        setStreamStatus('');
      }
      // Clear messages first
      setMessages([]);
      setInput('');
      setCurrentSession(null);

      // If there's a selected chat, load it
      if (selectedChat?.session_id?.trim()) {
        setCurrentSession({
          session_id: selectedChat.session_id,
          user_id: user.id
        });
        await loadChatHistory(selectedChat.session_id);
      }
    };

    handleChatChange();
  }, [selectedChat, user.id]);

  const loadChatHistory = async (chatSessionId) => {
    if (!chatSessionId?.trim()) return;

    try {
      setIsLoading(true);
      const history = await getChatHistory(chatSessionId);

      if (history?.messages) {
        const formattedMessages = history.messages.map(msg => {
          try {
            let parsed = {
              answer: typeof msg.response === 'string' ? msg.response : String(msg.response ?? ''),
              suggested_questions: Array.isArray(msg.suggested_questions) ? msg.suggested_questions : [],
              citations: Array.isArray(msg.citations) ? msg.citations : [],
              metadata: msg.metadata && typeof msg.metadata === 'object' ? msg.metadata : { output_format: 'text' },
            };

            // Safe fallback only for legacy rows that stored JSON inside msg.response
            if (
              typeof msg.response === 'string' &&
              msg.response.trim().startsWith('{') &&
              msg.response.trim().endsWith('}') &&
              parsed.citations.length === 0
            ) {
              try {
                const legacy = JSON.parse(msg.response);
                if (legacy && typeof legacy === 'object' && typeof legacy.answer === 'string') {
                  parsed = {
                    answer: legacy.answer,
                    suggested_questions: Array.isArray(legacy.suggested_questions) ? legacy.suggested_questions : parsed.suggested_questions,
                    citations: Array.isArray(legacy.citations) ? legacy.citations : parsed.citations,
                    metadata: legacy.metadata || parsed.metadata,
                  };
                }
              } catch {
                // Keep plain text answer if not valid JSON
              }
            }

            // Clean up the answer if needed
            if (typeof parsed.answer === 'string') {
              parsed.answer = parsed.answer
                .replace(/\\n/g, '\n')       // Convert escaped newlines back
                .replace(/\\r/g, '')         // Remove carriage returns
                .replace(/\\\\/g, '\\')      // Fix double escaped backslashes
                .replace(/\\'/g, "'")        // Fix escaped single quotes
                .replace(/\\"/g, '"')        // Fix escaped double quotes
                .trim();                     // Remove extra whitespace
            }

            // Ensure arrays are properly handled
            const suggested_questions = Array.isArray(parsed.suggested_questions)
              ? parsed.suggested_questions
              : [];

            const citations = Array.isArray(parsed.citations)
              ? parsed.citations
              : [];

            const { metadata, trace_summary, confidence, refusal } = extractTraceAndRefusal(parsed);
            let trace_steps = Array.isArray(metadata?.trace_steps) ? metadata.trace_steps : [];
            if (trace_steps.length === 0 && Array.isArray(metadata?.tool_outputs) && metadata.tool_outputs.length > 0) {
              trace_steps = metadata.tool_outputs.map((t) => ({
                node: 'retriever',
                phase: 'end',
                tool: t.tool || 'document_retriever',
                input: t.input,
                output: t.output,
              }));
            }
            return {
              user_input: msg.user_input,
              response: parsed.answer || msg.response,
              request_id: msg.request_id,
              session_id: chatSessionId,
              liked: msg.liked,
              suggested_questions,
              citations,
              metadata,
              trace_summary,
              trace_steps,
              confidence,
              refusal,
              output_format: metadata?.output_format || 'text'
            };
          } catch (e) {
            console.error('Error processing message:', e, 'Original message:', msg);
            // Return the original response if parsing fails
            return {
              user_input: msg.user_input,
              response: typeof msg.response === 'string' ? msg.response : String(msg.response),
              request_id: msg.request_id,
              session_id: chatSessionId,
              liked: msg.liked,
              suggested_questions: [],
              citations: [],
              output_format: 'text'
            };
          }
        });

        console.log('Formatted messages:', formattedMessages);
        setMessages(formattedMessages);
        setCurrentSession({
          session_id: chatSessionId,
          user_id: user.id
        });
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
      setToast({
        open: true,
        message: 'Failed to load chat history: ' + (error.response?.data?.detail?.[0]?.msg || error.message),
        severity: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async (retryMessage, originalRequestId) => {
    if (!retryMessage && !input.trim()) return;

    const userMessage = retryMessage || input;
    if (!retryMessage) {
      setInput('');
    }

    // Generate a temporary request ID for the new message (reuse on retry)
    const isRetry = Boolean(retryMessage && originalRequestId);
    const tempRequestId = isRetry ? originalRequestId : `temp_${Date.now()}`;

    // For new chat (no session), append or retry in place so failed turns are preserved
    if (!currentSession?.session_id && isRetry) {
      setMessages(prev => prev.map(msg =>
        msg.request_id === originalRequestId && msg.error
          ? {
            ...msg,
            response: null,
            httpStatus: null,
            error: false,
            errorStage: null,
            trace_steps: [],
            request_id: tempRequestId
          }
          : msg
      ));
    } else if (!currentSession?.session_id) {
      setMessages(prev => [...prev, {
        user_input: userMessage,
        response: null,
        request_id: tempRequestId,
        session_id: null,
        error: false
      }]);
    } else {
      // For existing chat or retry
      if (isRetry) {
        setMessages(prev => prev.map(msg =>
          msg.request_id === originalRequestId && msg.error
            ? {
              ...msg,
              response: null,
              httpStatus: null,
              error: false,
              errorStage: null,
              trace_steps: [],
              request_id: tempRequestId
            }
            : msg
        ));
      } else {
        setMessages(prev => [...prev, {
          user_input: userMessage,
          response: null,
          request_id: tempRequestId,
          session_id: currentSession?.session_id,
          error: false
        }]);
      }
    }

    setStreamStatus('');
    setStreamStage('');
    setIsLoading(true);
    const controller = new AbortController();
    if (abortControllerRef?.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = controller;

    let streamErrorStage = '';
    let currentStage = '';

    try {
      const headers = {
        'X-User-Id': user.id,
        'X-Session-Id': currentSession?.session_id || ''
      };

      let streamedAnswer = '';
      let streamError = null;
      let sessionInitialized = Boolean(currentSession?.session_id);

      const ensureNewSession = (sessionId) => {
        if (!sessionInitialized && sessionId) {
          sessionInitialized = true;
          const newSession = { session_id: sessionId, user_id: user.id };
          setCurrentSession(newSession);
          onNewSession?.(newSession);
        }
      };

      const streamMeta = await streamChatQuery(
        userMessage,
        headers,
        {
          onStatus: (statusEvt) => {
            setStreamStatus(statusEvt?.label || statusEvt?.step || '');
            if (statusEvt?.step) {
              currentStage = statusEvt.step;
              setStreamStage(statusEvt.step);
            }
          },
          onTrace: (traceEvt) => {
            if (!traceEvt || typeof traceEvt !== 'object') return;
            setMessages(prev => prev.map(msg =>
              msg.request_id === tempRequestId
                ? { ...msg, trace_steps: [...(msg.trace_steps || []), traceEvt] }
                : msg
            ));
          },
          onCitations: (citations) => {
            setMessages(prev => prev.map(msg =>
              msg.request_id === tempRequestId
                ? { ...msg, citations: Array.isArray(citations) ? citations : [] }
                : msg
            ));
          },
          onToken: (delta) => {
            streamedAnswer += delta;
            setMessages(prev => prev.map(msg =>
              msg.request_id === tempRequestId
                ? { ...msg, response: streamedAnswer }
                : msg
            ));
          },
          onFinal: (finalEvt) => {
            const parsed = finalEvt?.data || {};
            const sessionId = finalEvt?.customHeaders?.['X-Session-Id'] || currentSession?.session_id;
            const responseRequestId = finalEvt?.customHeaders?.['X-Request-Id'] || tempRequestId;

            ensureNewSession(sessionId);

            const { metadata, trace_summary, confidence, refusal } = extractTraceAndRefusal(parsed);
            setMessages(prev => prev.map(msg =>
              msg.request_id === tempRequestId
                ? {
                  ...msg,
                  response: parsed.answer ?? streamedAnswer,
                  request_id: responseRequestId,
                  session_id: sessionId,
                  suggested_questions: Array.isArray(parsed.suggested_questions) ? parsed.suggested_questions : [],
                  citations: Array.isArray(parsed.citations) ? parsed.citations : msg.citations || [],
                  trace_summary,
                  confidence,
                  refusal,
                  metadata,
                  error: false,
                  stopped: false,
                  httpStatus: 200,
                  output_format: metadata?.output_format || 'text'
                }
                : msg
            ));
          },
          onError: (errEvt) => {
            streamError = errEvt?.error_message || 'Streaming error occurred.';
            streamErrorStage = errEvt?.stage || errEvt?.step || '';
          },
        },
        controller.signal,
        { debug: debugMode, preferences }
      );

      if (streamError) {
        throw new Error(streamError);
      }

      ensureNewSession(streamMeta?.customHeaders?.['X-Session-Id'] || currentSession?.session_id);

    } catch (error) {
      if (error.name === 'AbortError') {
        setStreamStatus('');
        setMessages(prev => prev.map(msg =>
          msg.request_id === tempRequestId
            ? { ...msg, stopped: true }
            : msg
        ));
        return;
      }
      const httpStatus = error.status || error.response?.status || 500;
      let errorMessage;

      // Handle structured error response
      if (error.response?.data?.error_message) {
        errorMessage = error.response.data.error_message;
        // If error message includes request ID, extract the main message
        if (errorMessage.includes('Request ID:')) {
          errorMessage = errorMessage.split('(Request ID:')[0].trim();
        }
      } else if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail;
      } else {
        errorMessage = error.message || 'Request failed';
      }

      setMessages(prev => prev.map(msg =>
        msg.request_id === tempRequestId
          ? {
            ...msg,
            response: errorMessage,
            httpStatus: httpStatus,
            error: true,
            errorStage: streamErrorStage || currentStage || null,
            suggested_questions: [],
            citations: []
          }
          : msg
      ));
    } finally {
      setStreamStatus('');
      setStreamStage('');
      setIsLoading(false);
    }
  };

  const handleSuggestedQuestion = (question) => {
    handleSend(question);
  };

  const handleCopyResponse = (text) => {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    setToast({
      open: true,
      message: 'Response copied to clipboard',
      severity: 'success'
    });
  };

  const handleLike = async (messageId, liked) => {
    try {
      if (!messageId) {
        console.error('No message ID provided');
        return;
      }

      // Find the message in our messages array
      const message = messages.find(msg => msg.request_id === messageId);
      if (!message) {
        console.error('Message not found');
        return;
      }

      // Get the session ID from multiple possible sources
      const messageSessionId = message.session_id || currentSession?.session_id;

      if (!messageSessionId) {
        console.error('No session ID found for message');
        setToast({
          open: true,
          message: 'Unable to update like status: No session ID found',
          severity: 'error'
        });
        return;
      }

      console.log('Updating like status:', {
        sessionId: messageSessionId,
        messageId: messageId,
        liked: liked
      });

      // Call the API to update the like status
      await updateMessageLike(messageSessionId, messageId, liked);

      // Update the message in our local state
      setMessages(prev => prev.map(msg =>
        msg.request_id === messageId
          ? { ...msg, liked }
          : msg
      ));

      // Show success toast
      setToast({
        open: true,
        message: `Message ${liked ? 'liked' : 'disliked'} successfully`,
        severity: 'success'
      });

    } catch (error) {
      console.error('Error updating like status:', error);
      setToast({
        open: true,
        message: 'Failed to update like status: ' + (error.response?.data?.message || error.message),
        severity: 'error'
      });
    }
  };

  const renderResponse = (message, isLastStreaming = false) => {
    const hasLiveTrace = debugMode && Array.isArray(message.trace_steps) && message.trace_steps.length > 0;
    if (!message.response && !message.error && !hasLiveTrace) return null;

    const isError = message.error || message.httpStatus >= 400;
    console.log('Message status:', { isError, httpStatus: message.httpStatus });

    return (
      <Box sx={{ display: 'flex', mb: 2.5 }}>
        <Box sx={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 1.5,
          width: '100%',
          minWidth: 0
        }}>
          <Avatar
            sx={{
              bgcolor: theme => theme.palette.mode === 'dark' ? 'rgba(20, 184, 166, 0.14)' : 'rgba(14, 124, 102, 0.09)',
              color: isError ? 'error.main' : 'primary.main',
              width: 30,
              height: 30,
              flexShrink: 0,
              mt: 0.25
            }}
          >
            <AutoAwesomeOutlinedIcon sx={{ fontSize: 16 }} />
          </Avatar>
          {isError ? (
            <Box sx={{ flex: 1, minWidth: 0, maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: 1 }}>
              {debugMode && message.trace_steps?.length > 0 && (
                <ExecutionTracePanel traceSteps={message.trace_steps} debugMode={debugMode} isStreaming={isLastStreaming} />
              )}
              <StreamErrorCard
                message={message.response}
                stage={message.errorStage || streamStage}
                onRetry={() => handleSend(message.user_input, message.request_id)}
              />
            </Box>
          ) : (
            <Box
              sx={{
                pt: 0.25,
                pb: 0.5,
                flex: 1,
                minWidth: 0,
                maxWidth: '100%',
              }}
            >
              {debugMode && message.trace_steps?.length > 0 && (
                <ExecutionTracePanel traceSteps={message.trace_steps} debugMode={debugMode} isStreaming={isLastStreaming} />
              )}
              <Box
                sx={{
                  lineHeight: 1.75,
                  fontSize: '0.9375rem',
                  minWidth: 0,
                  maxWidth: '100%',
                  overflowWrap: 'anywhere',
                  wordBreak: 'break-word',
                  '& p': { mt: 0, mb: 1.4, '&:last-child': { mb: 0 } },
                  '& h1, & h2, & h3, & h4': {
                    fontWeight: 700,
                    letterSpacing: '-0.015em',
                    mt: 2,
                    mb: 0.75,
                    lineHeight: 1.35,
                    '&:first-of-type': { mt: 0 },
                  },
                  '& h1': { fontSize: '1.15rem' },
                  '& h2': { fontSize: '1.04rem', borderBottom: '1px solid', borderColor: 'divider', pb: 0.4 },
                  '& h3': { fontSize: '0.96rem' },
                  '& ul, & ol': { pl: 2.5, mt: 0.5, mb: 1.25 },
                  '& li': { mb: 0.45, '& > p': { mb: 0.4 } },
                  '& blockquote': {
                    m: 0,
                    my: 1.25,
                    pl: 1.75,
                    py: 0.5,
                    borderLeft: '3px solid',
                    borderColor: 'primary.main',
                    bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(20, 184, 166, 0.06)' : 'rgba(14, 124, 102, 0.04)'),
                    borderRadius: '0 8px 8px 0',
                    color: 'text.secondary',
                  },
                  '& code': {
                    fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                    fontSize: '0.84em',
                    px: 0.6,
                    py: 0.15,
                    borderRadius: '5px',
                    bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(148, 163, 184, 0.14)' : '#F3F4F6'),
                  },
                  '& pre': {
                    my: 1.25,
                    p: 1.5,
                    borderRadius: '10px',
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#0b1120' : '#F8FAFC'),
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    overflowX: 'auto',
                    maxWidth: '100%',
                    '& code': { p: 0, bgcolor: 'transparent', fontSize: '0.82rem' },
                  },
                  '& table': {
                    width: '100%',
                    borderCollapse: 'collapse',
                    my: 1.5,
                    fontSize: '0.86rem',
                    display: 'block',
                    overflowX: 'auto',
                  },
                  '& th, & td': {
                    border: '1px solid',
                    borderColor: 'divider',
                    px: 1.25,
                    py: 0.75,
                    textAlign: 'left',
                    verticalAlign: 'top',
                  },
                  '& th': {
                    fontWeight: 700,
                    bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.7)' : '#F9FAFB'),
                  },
                  '& hr': {
                    border: 'none',
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    my: 1.75,
                  },
                }}
              >
                {debugMode && (
                  <ExecutionPathPill
                    traceSummary={message.trace_summary || message.metadata?.trace_summary}
                    confidence={message.confidence ?? message.metadata?.confidence}
                  />
                )}

                {!message.response && hasLiveTrace && isLoading ? (
                  <Box sx={{ mt: 1 }}>
                    <ThinkingIndicator statusLabel={streamStatus} />
                  </Box>
                ) : (message.refusal || message.metadata?.refusal) ? (
                  <Alert
                    severity="warning"
                    variant="outlined"
                    sx={{ mb: 1.5, borderRadius: 1.5, borderColor: 'divider' }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      {(message.refusal || message.metadata?.refusal)?.code || 'INSUFFICIENT_EVIDENCE'}
                    </Typography>
                    <Typography variant="body2">
                      {(message.refusal || message.metadata?.refusal)?.reason || message.response}
                    </Typography>
                  </Alert>
                ) : (
                  <RichMessageContent
                    content={message.response}
                    isStreaming={isLastStreaming}
                    citations={message.citations}
                    onSelectCitation={setActiveCitation}
                  />
                )}

                <SourcesBar
                  citations={message.citations}
                  onSelectCitation={setActiveCitation}
                />

                {message.stopped && (
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                    Generation stopped
                  </Typography>
                )}

                <Box sx={{ mt: 1.5, display: 'flex', gap: 0.75, alignItems: 'center' }}>
                  <Tooltip title="Copy response">
                    <IconButton
                      size="small"
                      aria-label="Copy response"
                      onClick={() => handleCopyResponse(message.response)}
                      sx={{
                        padding: '4px',
                        '& .MuiSvgIcon-root': { fontSize: '0.9rem' }
                      }}
                    >
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <IconButton
                    size="small"
                    aria-label="Like message"
                    onClick={() => handleLike(message.request_id, true)}
                    color={message.liked === true ? 'primary' : 'default'}
                    sx={{
                      padding: '4px',  // Make button smaller
                      '& .MuiSvgIcon-root': {
                        fontSize: '0.9rem'  // Make icon smaller
                      }
                    }}
                  >
                    <ThumbUpAltIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    aria-label="Dislike message"
                    onClick={() => handleLike(message.request_id, false)}
                    color={message.liked === false ? 'error' : 'default'}
                    sx={{
                      padding: '4px',  // Make button smaller
                      '& .MuiSvgIcon-root': {
                        fontSize: '0.9rem'  // Make icon smaller
                      }
                    }}
                  >
                    <ThumbDownAltIcon fontSize="small" />
                  </IconButton>
                  {(() => {
                    const totalMs = Number(
                      message?.trace_summary?.total_ms ??
                      message?.metadata?.trace_summary?.total_ms ??
                      0
                    );
                    if (!Number.isFinite(totalMs) || totalMs <= 0) return null;
                    if (!debugMode && totalMs < 2000) return null;
                    return (
                      <Typography
                        component="span"
                        variant="caption"
                        data-testid="message-duration"
                        sx={{
                          ml: 0.75,
                          color: 'text.secondary',
                          fontSize: '0.72rem',
                          fontVariantNumeric: 'tabular-nums',
                          userSelect: 'none',
                        }}
                      >
                        {(totalMs / 1000).toFixed(1)}s
                      </Typography>
                    );
                  })()}
                </Box>
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    );
  };

  const handleCloseToast = (event, reason) => {
    if (reason === 'clickaway') return;
    setToast(prev => ({ ...prev, open: false }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isLoading && input.trim()) {
      handleSend();
    }
  };

  // Improved scroll to bottom function
  const scrollToBottom = () => {
    if (messagesEndRef.current && typeof messagesEndRef.current.scrollIntoView === 'function') {
      messagesEndRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'end'
      });
    }
  };

  // Scroll on new messages or loading state changes
  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();  // Prevent default to avoid new line
      if (!isLoading && input.trim()) {
        handleSend();
      }
    }
  };

  // Add logging when messages state updates
  useEffect(() => {
    console.log('Messages updated:', messages);
  }, [messages]);

  // Add cleanup effect when component unmounts
  useEffect(() => {
    return () => {
      setMessages([]);
      setInput('');
      setCurrentSession(null);
      setIsLoading(false);
    };
  }, []);

  return (
    <StyledChatArea sx={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      bgcolor: 'background.default',
      position: 'relative'
    }}>
      <Box
        sx={{
          px: { xs: 2, md: 3 },
          py: 1.25,
          borderBottom: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
          flexShrink: 0
        }}
      >
        <Box
          sx={{
            maxWidth: 780,
            width: '100%',
            mx: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
              AI Chat
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Grounded in your knowledge base
            </Typography>
          </Box>
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              fontSize: '0.72rem',
              display: { xs: 'none', sm: 'block' }
            }}
          >
            Grounded answers
          </Typography>
        </Box>
      </Box>
      <Box
        ref={messagesContainerRef}
        sx={{
          flexGrow: 1,
          overflow: 'auto',
          px: { xs: 2, md: 3 },
          py: 3,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          '&::-webkit-scrollbar': {
            width: '6px',
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            background: theme => theme.palette.mode === 'dark' ? '#4b5563' : '#cbd5e1',
            borderRadius: '3px',
          }
        }}
      >
        <Box sx={{ maxWidth: 780, width: '100%', mx: 'auto', minWidth: 0, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        {messages.length === 0 && !isLoading && (
          <Box
            sx={{
              my: 'auto',
              py: 6,
              px: 2,
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: '14px',
                bgcolor: theme => theme.palette.mode === 'dark' ? 'rgba(20, 184, 166, 0.16)' : 'rgba(14, 124, 102, 0.1)',
                color: 'primary.main',
                display: 'grid',
                placeItems: 'center',
                mb: 2,
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <AutoAwesomeOutlinedIcon sx={{ fontSize: 24 }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: '-0.02em', mb: 1 }}>
              Ask your knowledge base
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 480, mb: 3.5 }}>
              Find reliable answers grounded in your documents, with verifiable citations.
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
                gap: 1.5,
                width: '100%',
                maxWidth: 740,
              }}
            >
              {[
                {
                  title: 'Explore your setup',
                  prompt: 'Which reranker model and Qdrant collection does Acme Inference use?'
                },
                {
                  title: 'Browse documents',
                  prompt: 'What documents are currently indexed in the knowledge base?'
                },
                {
                  title: 'Understand retrieval',
                  prompt: 'How do RAG retrieval and reranking improve answer quality?'
                }
              ].map((starter) => (
                <Paper
                  key={starter.prompt}
                  component="button"
                  type="button"
                  onClick={() => handleSuggestedQuestion(starter.prompt)}
                  elevation={0}
                  sx={{
                    p: 2,
                    textAlign: 'left',
                    borderRadius: '12px',
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    cursor: 'pointer',
                    transition: 'all 150ms ease',
                    '&:hover': {
                      borderColor: 'primary.main',
                      bgcolor: theme => theme.palette.mode === 'dark' ? 'rgba(20, 184, 166, 0.08)' : 'rgba(14, 124, 102, 0.04)',
                      transform: 'translateY(-1px)',
                    },
                  }}
                >
                  <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 700, display: 'block', mb: 0.75 }}>
                    {starter.title}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary', lineHeight: 1.45, fontSize: '0.82rem' }}>
                    {starter.prompt}
                  </Typography>
                </Paper>
              ))}
            </Box>
          </Box>
        )}

        {messages.map((message, index) => (
          <Box key={index}>
            {/* User Message */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                mb: 2,
              }}
            >
              <Box sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1.25,
                maxWidth: { xs: '90%', sm: '75%' }
              }}>
                <Paper
                  elevation={0}
                  sx={{
                    px: 2,
                    py: 1.15,
                    bgcolor: theme => theme.palette.mode === 'dark'
                      ? 'rgba(20, 184, 166, 0.14)'
                      : '#EEF6F4',
                    border: '1px solid',
                    borderColor: theme => theme.palette.mode === 'dark'
                      ? 'rgba(20, 184, 166, 0.28)'
                      : '#D5E9E3',
                    color: 'text.primary',
                    borderRadius: '16px 16px 4px 16px'
                  }}
                >
                  <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                    {message.user_input}
                  </Typography>
                </Paper>
                <UserAvatar
                  name={user?.name || 'User'}
                  sx={{
                    width: 32,
                    height: 32,
                    flexShrink: 0,
                    mt: 0.25
                  }}
                />
              </Box>
            </Box>

            {/* AI Response, Live Trace, or Early Stop */}
            {(message.response || message.error || (debugMode && message.trace_steps?.length > 0))
              ? renderResponse(message, isLoading && index === messages.length - 1)
              : message.stopped && (
                  <Box sx={{ ml: '44px', mb: 2 }}>
                    <Alert
                      severity="info"
                      variant="outlined"
                      action={
                        <Button size="small" onClick={() => handleSend(message.user_input, message.request_id)}>
                          Retry
                        </Button>
                      }
                    >
                      Generation stopped before a response was received.
                    </Alert>
                  </Box>
                )}

            {/* Suggested Questions: only under the latest completed answer; collapses once the next question is sent */}
            {!isLoading &&
              index === messages.length - 1 &&
              !message.error &&
              !message.stopped &&
              message.suggested_questions?.length > 0 && (
              <Box
                data-testid="keep-exploring-panel"
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  ml: '42px',
                  mt: 2.25,
                  mb: 3,
                  maxWidth: 680,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                    fontWeight: 600,
                    fontSize: '0.67rem',
                    letterSpacing: '0.07em',
                    textTransform: 'uppercase',
                    mb: 0.5,
                  }}
                >
                  Keep exploring
                </Typography>
                {message.suggested_questions.slice(0, 2).map((question, idx) => (
                  <Button
                    key={idx}
                    variant="text"
                    size="small"
                    onClick={() => handleSuggestedQuestion(question)}
                    sx={{
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      borderRadius: 0,
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      color: 'text.primary',
                      bgcolor: 'transparent',
                      textTransform: 'none',
                      fontSize: '0.82rem',
                      fontWeight: 400,
                      py: 0.75,
                      px: 0.25,
                      lineHeight: 1.35,
                      gap: 0.75,
                      '&:hover': {
                        color: 'primary.main',
                        bgcolor: 'transparent',
                      },
                    }}
                  >
                    <Typography component="span" sx={{ color: 'text.secondary', fontSize: '0.78rem', flexShrink: 0 }}>
                      ↗
                    </Typography>
                    <span>{question}</span>
                  </Button>
                ))}
              </Box>
            )}
          </Box>
        ))}

        {/* Show loading indicator only while waiting for first token (and no live trace bubble yet) */}
        {isLoading && !messages[messages.length - 1]?.response && !(debugMode && messages[messages.length - 1]?.trace_steps?.length > 0) && (
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
            <Avatar
              sx={{
                bgcolor: theme => theme.palette.mode === 'dark' ? '#1E293B' : '#EFF6FF',
                color: theme => theme.palette.mode === 'dark' ? '#60A5FA' : '#2563EB',
                width: 32,
                height: 32,
                fontSize: '0.75rem',
                fontWeight: 600,
                border: 1,
                borderColor: theme => theme.palette.mode === 'dark' ? '#334155' : '#BFDBFE'
              }}
            >
              AI
            </Avatar>
            <ThinkingIndicator statusLabel={streamStatus} />
          </Box>
        )}

        <div ref={messagesEndRef} style={{ height: 1 }} />
        </Box>
      </Box>

      <EvidenceDrawer
        open={Boolean(activeCitation)}
        citation={activeCitation}
        onClose={() => setActiveCitation(null)}
      />

      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          px: { xs: 2, md: 3 },
          pb: 2,
          pt: 1,
          bgcolor: 'transparent'
        }}
      >
        <Box sx={{ maxWidth: 780, width: '100%', mx: 'auto' }}>
          <Box
            data-testid="user-preferences-bar"
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.75, px: 0.5 }}
          >
            {(() => {
              const styleLabels = { auto: 'Auto', concise: 'Concise', detailed: 'Detailed', executive: 'Executive' };
              const langLabels = { auto: 'Auto', en: 'English', 'zh-CN': 'Chinese' };
              const summary = `${styleLabels[preferences.style] || 'Auto'} · ${langLabels[preferences.language] || 'Auto'}`;
              return (
                <>
                  <Button
                    size="small"
                    variant="outlined"
                    aria-label="Answer settings"
                    aria-expanded={Boolean(settingsAnchorEl)}
                    onClick={(e) => setSettingsAnchorEl(e.currentTarget)}
                    startIcon={<TuneIcon sx={{ fontSize: 14 }} />}
                    sx={{
                      height: 26,
                      px: 1.25,
                      borderRadius: '999px',
                      borderColor: 'divider',
                      bgcolor: 'background.paper',
                      color: 'text.secondary',
                      fontSize: '0.73rem',
                      fontWeight: 500,
                      textTransform: 'none',
                      '&:hover': {
                        borderColor: 'primary.main',
                        color: 'text.primary',
                        bgcolor: 'background.paper',
                      },
                    }}
                  >
                    Answer settings · {summary}
                  </Button>
                  <Popover
                    open={Boolean(settingsAnchorEl)}
                    anchorEl={settingsAnchorEl}
                    onClose={() => setSettingsAnchorEl(null)}
                    anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
                    transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                    slotProps={{
                      paper: {
                        sx: {
                          p: 2,
                          mb: 1,
                          minWidth: 230,
                          borderRadius: '12px',
                          border: '1px solid',
                          borderColor: 'divider',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 1.5,
                        },
                      },
                    }}
                  >
                    <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.76rem' }}>
                      Answer settings
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                        Response style
                      </Typography>
                      <Select
                        size="small"
                        value={preferences.style}
                        onChange={(e) => updatePreference('style', e.target.value)}
                        aria-label="Response style"
                        sx={{ height: 32, fontSize: '0.8rem', borderRadius: '8px' }}
                      >
                        <MenuItem value="auto">Style: Auto</MenuItem>
                        <MenuItem value="concise">Style: Concise</MenuItem>
                        <MenuItem value="detailed">Style: Detailed</MenuItem>
                        <MenuItem value="executive">Style: Executive</MenuItem>
                      </Select>
                    </Box>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                        Output language
                      </Typography>
                      <Select
                        size="small"
                        value={preferences.language}
                        onChange={(e) => updatePreference('language', e.target.value)}
                        aria-label="Output language"
                        sx={{ height: 32, fontSize: '0.8rem', borderRadius: '8px' }}
                      >
                        <MenuItem value="auto">Lang: Auto</MenuItem>
                        <MenuItem value="en">Lang: English</MenuItem>
                        <MenuItem value="zh-CN">Lang: Chinese</MenuItem>
                      </Select>
                    </Box>
                  </Popover>
                </>
              );
            })()}
          </Box>
          <TextField
            fullWidth
            multiline
            maxRows={4}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message here... (Ask anything about your knowledge base)"
            variant="outlined"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '16px',
                bgcolor: 'background.paper',
                boxShadow: theme => theme.palette.mode === 'dark'
                  ? '0 8px 24px rgba(0, 0, 0, 0.35)'
                  : '0 4px 20px rgba(15, 23, 42, 0.06)',
                '& fieldset': {
                  borderColor: 'divider',
                },
                '&:hover fieldset': {
                  borderColor: 'primary.main'
                },
                '&.Mui-focused fieldset': {
                  borderColor: 'primary.main',
                  borderWidth: '1.5px'
                }
              },
              '& .MuiInputBase-input': {
                px: 2,
                py: 1.5
              }
            }}
            InputProps={{
              endAdornment: (
                <Box sx={{ display: 'flex', gap: 1, mr: 0.5, alignItems: 'center' }}>
                  {isLoading ? (
                    <Button
                      type="button"
                      size="small"
                      variant="outlined"
                      aria-label="Stop generating"
                      onClick={handleStopStreaming}
                      startIcon={<StopCircleOutlinedIcon sx={{ fontSize: 16 }} />}
                      sx={{
                        borderRadius: '999px',
                        px: 1.5,
                        py: 0.45,
                        textTransform: 'none',
                        fontWeight: 600,
                        fontSize: '0.78rem',
                        whiteSpace: 'nowrap',
                        borderColor: 'error.main',
                        color: 'error.main',
                        bgcolor: (theme) =>
                          theme.palette.mode === 'dark'
                            ? 'rgba(239, 68, 68, 0.12)'
                            : 'rgba(239, 68, 68, 0.06)',
                        '&:hover': {
                          borderColor: 'error.dark',
                          bgcolor: (theme) =>
                            theme.palette.mode === 'dark'
                              ? 'rgba(239, 68, 68, 0.2)'
                              : 'rgba(239, 68, 68, 0.12)',
                        },
                      }}
                    >
                      Stop generating
                    </Button>
                  ) : (
                    <IconButton
                      type="submit"
                      aria-label="Send message"
                      disabled={!input.trim() || isLoading}
                      sx={{
                        bgcolor: 'primary.main',
                        color: '#ffffff',
                        '&:hover': {
                          bgcolor: 'primary.dark'
                        },
                        '&.Mui-disabled': {
                          bgcolor: theme => theme.palette.mode === 'dark'
                            ? 'rgba(255, 255, 255, 0.12)'
                            : 'rgba(15, 23, 42, 0.08)',
                          color: theme => theme.palette.mode === 'dark'
                            ? 'rgba(255, 255, 255, 0.3)'
                            : 'rgba(15, 23, 42, 0.3)'
                        }
                      }}
                    >
                      <SendIcon fontSize="small" />
                    </IconButton>
                  )}
                </Box>
              )
            }}
          />
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'block', textAlign: 'center', mt: 0.75, fontSize: '0.7rem', minHeight: 16 }}
          >
            {isLoading ? 'Draft your next message while waiting' : 'Enter to send · Shift+Enter for new line'}
          </Typography>
        </Box>
      </Box>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        sx={{
          position: 'absolute',
          top: '24px !important',
          left: '50% !important',
          transform: 'translateX(-50%)',
          width: 'auto',
          maxWidth: '80%'
        }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toast.severity}
          variant="filled"
          elevation={6}
          sx={{
            width: '100%',
            minWidth: '300px',
            borderRadius: '8px',
            boxShadow: theme => theme.palette.mode === 'dark'
              ? '0 4px 12px rgba(0, 0, 0, 0.5)'
              : '0 4px 12px rgba(0, 0, 0, 0.15)',
            '& .MuiAlert-icon': {
              fontSize: '20px'
            },
            '& .MuiAlert-message': {
              fontSize: '0.9375rem',
              padding: '2px 0'
            },
            '& .MuiAlert-action': {
              padding: '0 0px'
            }
          }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </StyledChatArea>
  );
}

export default ChatArea; 