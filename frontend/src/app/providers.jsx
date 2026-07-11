'use client';

import { ChakraProvider, ColorModeScript } from '@chakra-ui/react';
import { theme } from '@/styles/theme.js';
import { AuthProvider } from '@/context/AuthContext';

export function Providers({ children }) {
  return (
    <>
      <ColorModeScript initialColorMode={theme.config.initialColorMode} />
      <ChakraProvider theme={theme}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </ChakraProvider>
    </>
  );
}
