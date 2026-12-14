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
  Typography
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { deleteChatHistory } from '../services/api.js';

function ChatHistory({ histories = [], onSelectChat, onDeleteHistory, currentSession, onNewChat }) {
  const [deleteDialog, setDeleteDialog] = useState({ open: false, sessionId: null });
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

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
        sx={{ m: 2 }}
      >
        New Chat
      </Button>
      <List sx={{ overflow: 'auto', flexGrow: 1 }}>
        {histories.length === 0 ? (
          <ListItem>
            <ListItemText 
              primary="No chat history"
              primaryTypographyProps={{ color: 'text.secondary' }}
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
                    ? 'rgba(59, 130, 246, 0.16)'
                    : 'rgba(37, 99, 235, 0.08)',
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

      {/* Updated Toast Notification */}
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
          maxWidth: '80%',
          zIndex: 1400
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
    </Box>
  );
}

export default ChatHistory; 