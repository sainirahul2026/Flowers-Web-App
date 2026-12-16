import { createTheme } from '@mui/material/styles';

const muiTheme = createTheme({
  palette: {
    primary: {
      main: '#B76E79',
      light: '#E8B4BC',
      dark: '#9E5B65',
      contrastText: '#FCF9F5',
    },
    secondary: {
      main: '#7D9482',
      light: '#A3B6A6',
      dark: '#5D7362',
      contrastText: '#FCF9F5',
    },
    background: {
      default: '#FCF9F5',
      paper: '#FFFEFC',
    },
    text: {
      primary: '#2B2320',
      secondary: '#6D6059',
    },
    divider: '#E7DDD1',
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
    h1: { fontFamily: '"Cormorant Garamond", Georgia, serif', fontWeight: 600 },
    h2: { fontFamily: '"Cormorant Garamond", Georgia, serif', fontWeight: 600 },
    h3: { fontFamily: '"Cormorant Garamond", Georgia, serif', fontWeight: 600 },
    h4: { fontFamily: '"Cormorant Garamond", Georgia, serif', fontWeight: 600 },
    button: {
      textTransform: 'none',
      fontWeight: 500,
      letterSpacing: '0.02em',
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '9999px',
          padding: '9px 22px',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 8px 24px -10px rgba(183, 110, 121, 0.45)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: '18px',
          border: '1px solid #EDE4D9',
          boxShadow: '0 12px 32px -18px rgba(43, 35, 32, 0.1)',
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        size: 'small',
      },
    },
  },
});

export default muiTheme;
