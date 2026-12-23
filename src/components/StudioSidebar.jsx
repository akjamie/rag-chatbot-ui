import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Divider,
  Switch
} from '@mui/material';
import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined';
import SearchIcon from '@mui/icons-material/Search';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CodeIcon from '@mui/icons-material/Code';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import UserAvatar from './UserAvatar';
import { clearOidcSession } from '../services/oidcAuth';
import { getInitialDebugMode, setStoredDebugMode, subscribeDebugMode } from '../utils/debugMode';

const KB_UI_URL = import.meta.env.VITE_KB_UI_URL || 'http://127.0.0.1:5174';
const LANGFUSE_URL = import.meta.env.VITE_LANGFUSE_URL || 'http://localhost:3000';

const KB_LINKS = [
  { label: 'Corpus', path: '/', icon: <GridViewOutlinedIcon sx={{ fontSize: 18 }} /> },
  { label: 'Playground', path: '/playground', icon: <SearchIcon sx={{ fontSize: 18 }} /> },
  { label: 'Events', path: '/events', icon: <AccessTimeIcon sx={{ fontSize: 18 }} /> },
  { label: 'API Spec', path: '/api-spec', icon: <CodeIcon sx={{ fontSize: 18 }} /> }
];

function StudioSidebar({ user }) {
  const [anchorEl, setAnchorEl] = useState(null);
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
    setAnchorEl(null);
    clearOidcSession();
    window.location.reload();
  };

  return (
    <Box
      component="aside"
      sx={{
        width: 236,
        flexShrink: 0,
        bgcolor: 'background.paper',
        borderRight: 1,
        borderColor: 'divider',
        display: { xs: 'none', md: 'flex' },
        flexDirection: 'column',
        height: '100vh'
      }}
    >
      {/* Brand */}
      <Box sx={{ px: 2.25, py: 2, display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: '9px',
            bgcolor: 'primary.main',
            color: '#fff',
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0
          }}
        >
          <GridViewOutlinedIcon sx={{ fontSize: 19 }} />
        </Box>
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1.15, fontSize: '0.95rem' }}>
            Knowledge
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              letterSpacing: '0.08em',
              fontSize: '0.65rem',
              fontWeight: 600,
              display: 'block'
            }}
          >
            STUDIO
          </Typography>
        </Box>
      </Box>

      {/* Workspace Navigation */}
      <Box sx={{ px: 1.5, pt: 1, flexGrow: 1 }}>
        <Typography
          variant="caption"
          sx={{
            px: 1.25,
            mb: 0.75,
            display: 'block',
            color: 'text.secondary',
            fontWeight: 600,
            fontSize: '0.68rem',
            letterSpacing: '0.06em'
          }}
        >
          WORKSPACE
        </Typography>

        <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.4 }}>
          {KB_LINKS.map((item) => (
            <ListItemButton
              key={item.path}
              component="a"
              href={`${KB_UI_URL}${item.path}`}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                borderRadius: '8px',
                py: 0.85,
                px: 1.25,
                color: 'text.primary',
                '&:hover': { bgcolor: 'action.hover' }
              }}
            >
              <ListItemIcon sx={{ minWidth: 30, color: 'text.secondary' }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: 500 }}
              />
              <OpenInNewIcon sx={{ fontSize: 13, color: 'text.secondary', opacity: 0.7 }} />
            </ListItemButton>
          ))}

          {/* Active Chat view */}
          <ListItemButton
            selected
            sx={{
              borderRadius: '8px',
              py: 0.85,
              px: 1.25,
              color: 'primary.main',
              bgcolor: 'rgba(14, 124, 102, 0.08)',
              '&.Mui-selected': {
                bgcolor: 'rgba(14, 124, 102, 0.08)',
                '&:hover': { bgcolor: 'rgba(14, 124, 102, 0.12)' }
              }
            }}
          >
            <ListItemIcon sx={{ minWidth: 30, color: 'primary.main' }}>
              <ChatBubbleOutlineIcon sx={{ fontSize: 18 }} />
            </ListItemIcon>
            <ListItemText
              primary="Chat"
              primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: 600 }}
            />
          </ListItemButton>
        </List>
      </Box>

      {/* Footer: Active Collection & User */}
      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
            fontWeight: 600,
            fontSize: '0.65rem',
            letterSpacing: '0.06em',
            display: 'block',
            mb: 0.5
          }}
        >
          ACTIVE COLLECTION
        </Typography>
        <Typography
          variant="body2"
          sx={{ fontWeight: 600, fontSize: '0.82rem', fontFamily: '"JetBrains Mono", monospace' }}
        >
          rag_docs_bge_m3
        </Typography>
        <Typography
          variant="caption"
          sx={{ color: 'text.secondary', fontSize: '0.72rem', display: 'block', mb: 1.75 }}
        >
          Hybrid Vector Index
        </Typography>

        <Box
          onClick={(e) => setAnchorEl(e.currentTarget)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            cursor: 'pointer',
            p: 0.5,
            mx: -0.5,
            borderRadius: '8px',
            '&:hover': { bgcolor: 'action.hover' }
          }}
        >
          <UserAvatar name={user?.name || 'Team user'} size={32} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" noWrap sx={{ fontWeight: 600, fontSize: '0.82rem', lineHeight: 1.2 }}>
              {user?.name || 'Team user'}
            </Typography>
            <Typography variant="caption" noWrap sx={{ color: 'text.secondary', fontSize: '0.72rem', display: 'block' }}>
              {user?.role === 'admin' ? 'Admin' : 'Workspace member'}
            </Typography>
          </Box>
        </Box>

        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
          <MenuItem disabled sx={{ fontSize: '0.8rem', opacity: 0.8 }}>
            User: {user?.name || user?.id || '123'}
          </MenuItem>
          {isAdmin && <Divider />}
          {isAdmin && (
            <MenuItem
              onClick={handleToggleDebugMode}
              data-testid="debug-mode-toggle"
              sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, fontSize: '0.85rem' }}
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
              onClick={() => setAnchorEl(null)}
              sx={{ fontSize: '0.85rem', gap: 1 }}
            >
              <OpenInNewIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              <span>Observability (Langfuse)</span>
            </MenuItem>
          )}
          <Divider />
          <MenuItem onClick={handleLogout}>Sign out</MenuItem>
        </Menu>
      </Box>
    </Box>
  );
}

export default StudioSidebar;
