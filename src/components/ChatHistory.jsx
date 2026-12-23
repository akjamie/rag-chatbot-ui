import React, { useEffect, useState } from 'react';
import { 
  List, 
  ListItem, 
  ListItemText, 
  IconButton, 
  Box, 
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
  Snackbar,
  Alert,
  Typography,
  Menu,
  MenuItem,
  Divider,
  Chip,
  Switch
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { deleteChatHistory } from '../services/api.js';
import { clearOidcSession } from '../services/oidcAuth.js';
import { getInitialDebugMode, setStoredDebugMode, subscribeDebugMode } from '../utils/debugMode';
import UserAvatar from './UserAvatar';

const LANGFUSE_URL = import.meta.env.VITE_LANGFUSE_URL || 'http://localhost:3000';

function ChatHistory({ histories = [], user, onSelectChat, onDeleteHistory, currentSession, onNewChat }) {
  const [deleteDialog, setDeleteDialog] = useState({ open: false, sessionId: null });
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const [userMenuAnchor, setUserMenuAnchor] = useState(null);
  const [debugMode, setDebugMode] = useState(getInitialDebugMode);
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    return subscribeDebugMode(setDebugMode);
  }, []);

  const handleToggleDebugMode = () => {
    const next = !debugMode;
    setDebugMode(next);
    setStoredDebugMode(next);
  };

  const handleLogout = () => {
    setUserMenuAnchor(null);
    clearOidcSession();
    window.location.href = '/login';
  };

  useEffect(() => {
    const interval = setInterval(() => {
      onDeleteHistory();
    }, 15000);

    return () => clearInterval(interval);
  }, [onDeleteHistory]);

  const handleDeleteClick = (e, sessionId) => {
    e.stopPropagation();
    setDeleteDialog({ open: true, sessionId });
  };

  const handleDeleteConfirm = async () => {
    try {
      await deleteChatHistory(deleteDialog.sessionId);
      setDeleteDialog({ open: false, sessionId: null });
      setToast({ 
        open: true, 
        message: 'Chat session deleted successfully', 
        severity: 'success' 
      });
      onDeleteHistory();
    } catch (error) {
      console.error('Error deleting chat history:', error);
      setToast({ 
        open: true, 
        message: 'Failed to delete chat session', 
        severity: 'error' 
      });
    }
  };

  const handleCloseDialog = () => {
    setDeleteDialog({ open: false, sessionId: null });
  };

  const handleCloseToast = (event, reason) => {
    if (reason === 'clickaway') return;
    setToast({ ...toast, open: false });
  };

  const handleSelectChat = (history) => {
    console.log('Selecting chat:', history);
    if (history?.session_id?.trim()) {
      onSelectChat(history);
    } else {
      console.error('Invalid session_id:', history);
    }
  };

  const handleNewChat = () => {
    // Clear current chat first
    onSelectChat(null);
    
    // Small delay to ensure state is cleared before creating new chat
    setTimeout(() => {
      if (onNewChat) {
        onNewChat();
      }
    }, 0);
  };

  if (!Array.isArray(histories)) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography color="text.secondary">No chat history available</Typography>
      </Box>
    );
  }

  return (
    <Box 
      sx={{ 
        height: '100%', 
        display: 'flex',
        flexDirection: 'column',
        position: 'relative'
      }}
    >
      <Button
        variant="newChat"
        startIcon={<AddIcon />}
        onClick={handleNewChat}
        sx={{ m: 2, mb: 1.5, borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}
      >
        New chat
      </Button>
      <Typography
        variant="caption"
        sx={{
          px: 2.25,
          pb: 0.75,
          fontSize: '0.68rem',
          fontWeight: 700,
          letterSpacing: '0.06em',
          color: 'text.secondary',
          textTransform: 'uppercase',
        }}
      >
        Recent chats
      </Typography>
      <List sx={{ overflow: 'auto', flexGrow: 1, pt: 0 }}>
        {histories.length === 0 ? (
          <ListItem>
            <ListItemText 
              primary="No chat history"
              primaryTypographyProps={{ color: 'text.secondary', fontSize: '0.84rem' }}
            />
          </ListItem>
        ) : (
          histories.map((history) => (
            <ListItem 
              key={history.session_id}
              component="div"
              onClick={() => handleSelectChat(history)}
              selected={currentSession?.session_id === history.session_id}
              sx={{ 
                cursor: 'pointer',
                borderRadius: '8px',
                mx: 1,
                mb: 0.5,
                width: 'auto',
                '&.Mui-selected': {
                  bgcolor: theme => theme.palette.mode === 'dark' 
                    ? 'rgba(20, 184, 166, 0.16)'
                    : 'rgba(14, 124, 102, 0.09)',
                  color: 'primary.main',
                },
                '&:hover': {
                  bgcolor: theme => theme.palette.mode === 'dark'
                    ? 'rgba(148, 163, 184, 0.08)'
                    : 'rgba(15, 23, 42, 0.04)',
                },
                position: 'relative',
                pr: 1,
                '& .MuiIconButton-root': {
                  opacity: 0,
                  transition: 'opacity 150ms ease'
                },
                '&:hover .MuiIconButton-root, &:focus-within .MuiIconButton-root': {
                  opacity: 1
                }
              }}
            >
              <ListItemText 
                primary={history.title || 'New Chat'} 
                sx={{
                  minWidth: 0,
                  '& .MuiListItemText-primary': {
                    fontSize: '0.9375rem',
                    fontWeight: currentSession?.session_id === history.session_id ? 600 : 400,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }
                }}
              />
              <Tooltip title="Delete chat">
                <IconButton
                  size="small"
                  aria-label={`Delete ${history.title || 'chat'}`}
                  onClick={(e) => handleDeleteClick(e, history.session_id)}
                  sx={{ color: 'text.secondary', '&:hover': { color: 'error.main' } }}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </ListItem>
          ))
        )}
      </List>

      <Box
        onClick={(e) => setUserMenuAnchor(e.currentTarget)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setUserMenuAnchor(e.currentTarget);
          }
        }}
        sx={{
          px: 2,
          py: 1.5,
          borderTop: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          flexShrink: 0,
          cursor: 'pointer',
          '&:hover': { bgcolor: 'action.hover' },
        }}
      >
        <UserAvatar name={user?.name || 'Team user'} sx={{ width: 30, height: 30, fontSize: '0.75rem' }} />
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" noWrap sx={{ fontWeight: 600, fontSize: '0.82rem', lineHeight: 1.25 }}>
            {user?.name || 'Team user'}
          </Typography>
          <Typography variant="caption" noWrap sx={{ color: 'text.secondary', fontSize: '0.7rem', display: 'block' }}>
            {user?.role === 'admin' ? 'Admin' : 'Workspace member'}
          </Typography>
        </Box>
      </Box>
      <Menu
        anchorEl={userMenuAnchor}
        open={Boolean(userMenuAnchor)}
        onClose={() => setUserMenuAnchor(null)}
        PaperProps={{ sx: { minWidth: 230, borderRadius: '10px', mt: -0.5 } }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="body2" fontWeight={700} noWrap>
            {user?.name || 'Team user'}
          </Typography>
          {user?.email && (
            <Typography variant="caption" color="text.secondary" display="block" noWrap>
              {user.email}
            </Typography>
          )}
          <Box sx={{ display: 'flex', gap: 0.75, mt: 1 }}>
            <Chip
              size="small"
              label={user?.role === 'admin' ? 'Admin' : 'Member'}
              color={user?.role === 'admin' ? 'primary' : 'default'}
              variant="outlined"
              sx={{ height: 20, fontSize: '0.68rem', fontWeight: 600 }}
            />
            <Chip
              size="small"
              label={user?.auth_mode === 'oidc' ? 'OIDC' : 'Demo'}
              variant="outlined"
              sx={{ height: 20, fontSize: '0.68rem' }}
            />
          </Box>
        </Box>
        {isAdmin && <Divider />}
        {isAdmin && (
          <MenuItem
            onClick={handleToggleDebugMode}
            data-testid="debug-mode-toggle"
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, py: 0.75, fontSize: '0.85rem' }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <BugReportOutlinedIcon sx={{ fontSize: 17, color: debugMode ? 'primary.main' : 'text.secondary' }} />
              <span>Developer Trace</span>
            </Box>
            <Switch size="small" checked={debugMode} tabIndex={-1} disableRipple />
          </MenuItem>
        )}
        {isAdmin && (
          <MenuItem
            component="a"
            href={LANGFUSE_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setUserMenuAnchor(null)}
            sx={{ py: 0.75, fontSize: '0.85rem', gap: 1 }}
          >
            <OpenInNewIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
            <span>Observability (Langfuse)</span>
          </MenuItem>
        )}
        <Divider />
        <MenuItem onClick={handleLogout} sx={{ py: 1, fontSize: '0.85rem' }}>
          Sign out
        </MenuItem>
      </Menu>

      {/* Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={handleCloseDialog}
        aria-labelledby="delete-dialog-title"
        PaperProps={{
          sx: {
            bgcolor: 'background.paper',
            color: 'text.primary'
          }
        }}
      >
        <DialogTitle 
          id="delete-dialog-title"
          sx={{ color: 'text.primary' }}
        >
          Delete Chat Session
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ color: 'text.primary' }}>
            Are you sure you want to delete this chat session? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={handleCloseDialog} 
            sx={{ color: 'text.secondary' }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error" 
            variant="contained"
            autoFocus
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Viewport-anchored toast so narrow sidebar never clips it */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{
          position: 'fixed',
          bottom: '24px !important',
          left: '50% !important',
          transform: 'translateX(-50%)',
          width: 'auto',
          maxWidth: 'min(420px, calc(100vw - 32px))',
          zIndex: 1500
        }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toast.severity}
          variant="filled"
          elevation={6}
          sx={{
            width: '100%',
            borderRadius: '8px',
            whiteSpace: 'normal',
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
    </Box>
  );
}

export default ChatHistory; 