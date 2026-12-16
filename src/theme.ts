import { extendTheme, withDefaultColorScheme } from '@chakra-ui/react';
import { mode } from '@chakra-ui/theme-tools';
import type { StyleFunctionProps } from '@chakra-ui/styled-system';

export default extendTheme(
  {
    config: {
      initialColorMode: 'system',
      useSystemColorMode: true,
    },
    fonts: {
      heading: `'Abril Fatface', cursive`,
      body: `'Source Serif 4', Georgia, serif`,
      monospace: `'Ubuntu Mono', monospace`,
      mono: `'Ubuntu Mono', monospace`,
    },
    colors: {
      black: '#382235',
      white: '#ffffff',
    },
    styles: {
      global: (props: StyleFunctionProps) => ({
        body: {
          color: mode('black', 'whiteAlpha.900')(props),
          bg: mode('white', 'black')(props),
          fontFamily: 'body',
          fontSize: { base: '18px', md: '20px' },
          lineHeight: 1.6,
          fontOpticalSizing: 'auto',
        },
        a: {
          color: props.colorMode === 'light' ? 'teal.500' : 'teal.300',
        }
      }),
    },
    components: {
      Heading: {
        baseStyle: {
          fontWeight: 'normal',
        },
      },
      Table: {
        // Chakra's default headers are small, uppercase, and use the heading font.
        // Match the body cells instead, just bold.
        baseStyle: {
          th: {
            fontFamily: 'body',
            fontWeight: 'bold',
            textTransform: 'none',
            letterSpacing: 'normal',
          },
        },
        variants: {
          simple: {
            th: { color: 'inherit' },
          },
          striped: {
            th: { color: 'inherit' },
          },
        },
        sizes: {
          sm: { th: { fontSize: 'sm', lineHeight: '4' } },
          md: { th: { fontSize: 'inherit', lineHeight: '5' } },
          lg: { th: { fontSize: 'inherit', lineHeight: '6' } },
        },
      },
      Link: {
        baseStyle: {
          color: '',
          _hover: {
            textDecoration: 'underline',
          },
        },
      },
    },
  },
  withDefaultColorScheme({ colorScheme: 'purple' }),
  withDefaultColorScheme({ colorScheme: 'teal', components: ['Button'] }),
);
