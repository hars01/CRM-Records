import { extendTheme } from '@chakra-ui/react';

const config = {
  initialColorMode: 'light',
  useSystemColorMode: false,
};

const colors = {
  brand: {
    50: '#f0fdfa',
    100: '#ccfbf1',
    200: '#99f6e4',
    300: '#5eead4',
    400: '#2dd4bf',
    500: '#14b8a6', // Teal
    600: '#0d9488',
    700: '#0f766e',
    800: '#115e59',
    900: '#134e4a',
  },
  accent: {
    50: '#fff7ed',
    100: '#ffedd5',
    200: '#fed7aa',
    300: '#fdba74',
    400: '#fb923c',
    500: '#f97316', // Orange
    600: '#ea580c',
    700: '#c2410c',
    800: '#9a3412',
    900: '#7c2d12',
  },
  success: {
    50: '#f0fdf4',
    500: '#22c55e',
    600: '#16a34a',
  },
};

const fonts = {
  heading: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`,
  body: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`,
  mono: `'JetBrains Mono', 'Fira Code', monospace`,
};

const semanticTokens = {
  colors: {
    'bg.primary': { default: '#f8fafc', _dark: '#0f172a' },
    'bg.secondary': { default: '#f1f5f9', _dark: '#1e293b' },
    'bg.card': { default: 'white', _dark: '#1e293b' },
    'border.subtle': { default: '#e2e8f0', _dark: '#334155' },
    'text.primary': { default: '#0f172a', _dark: '#f8fafc' },
    'text.secondary': { default: '#475569', _dark: '#94a3b8' },
    'text.muted': { default: '#94a3b8', _dark: '#64748b' },
  },
};

const components = {
  Button: {
    baseStyle: {
      fontWeight: 600,
      borderRadius: 'lg',
    },
    variants: {
      primary: {
        bg: 'accent.400',
        color: 'white',
        _hover: {
          bg: 'accent.500',
        },
      },
      outline: {
        borderColor: 'brand.500',
        color: 'brand.600',
      },
    },
  },
  Card: {
    baseStyle: {
      container: {
        bg: 'bg.card',
        borderColor: 'border.subtle',
        borderWidth: '1px',
        borderRadius: 'xl',
        boxShadow: 'sm',
      },
    },
  },
};

const styles = {
  global: {
    'html, body': {
      bg: 'bg.primary',
      color: 'text.primary',
      minH: '100vh',
    },
  },
};

export const theme = extendTheme({
  config,
  colors,
  fonts,
  semanticTokens,
  components,
  styles,
});
