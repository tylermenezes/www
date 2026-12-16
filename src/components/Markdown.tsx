/* eslint-disable react/no-children-prop */
import {
  Box,
  ChakraProps,
  Checkbox,
  Code,
  Divider,
  Heading,
  Image,
  Link,
  ListItem,
  OrderedList,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tooltip,
  Tr,
  UnorderedList,
  chakra,
  useColorModeValue,
} from '@chakra-ui/react';
import { ReactNode, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import type { Components } from 'react-markdown';
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from 'remark-gfm';
import { rehypeFootnoteSeparators, remarkNotesLink } from '@/remark';
import config from '@/config/clientConfig';

export interface MarkdownProps extends ChakraProps {
  content: string
}

// Spacing for long-form reading. Set here, on the wrapper, so it wins over the
// per-element defaults below (e.g. mb={2} on paragraphs).
const proseStyles = {
  '& p': { mb: '1em', lineHeight: 1.6 },
  '& li': { mb: '0.5em', lineHeight: 1.6 },
  '& ul, & ol': { mb: '1em' },
  '& h1, & h2, & h3, & h4, & h5, & h6': {
    lineHeight: 1.2,
    scrollMarginTop: '4rem',
  },
  '& h2': { fontSize: '1.5rem', mt: '2em', mb: '0.5em' },
  '& h3': { fontSize: '1.25rem', mt: '1.75em', mb: '0.4em' },
  '& h4, & h5, & h6': { fontSize: '1.0625rem', mt: '1.5em', mb: '0.4em' },
  '& h1': { fontFamily: 'title', fontWeight: 'normal', letterSpacing: 'normal' },
  // Keep footnotes and their back-links clear of the sticky header.
  '& [id^="user-content-fn"]': { scrollMarginTop: '4rem' },
  '& > :first-child': { mt: 0 },
};

const headingSizes = ['2xl', 'xl', 'lg', 'md', 'sm', 'xs'];

/**
 * A footnote reference that previews the footnote's text on hover or focus.
 * Reads the text from the rendered footnote list, so it stays in sync with
 * live note updates. Taps on touch screens still jump to the footnote.
 */
function FootnoteRef({ href, children, ...props }: { href?: string, children?: ReactNode }) {
  const [preview, setPreview] = useState('');
  const bg = useColorModeValue('white', 'gray.800');
  const border = useColorModeValue('gray.300', 'whiteAlpha.300');
  const color = useColorModeValue('black', 'whiteAlpha.900');

  useEffect(() => {
    if (!href?.startsWith('#')) return;
    const footnote = document.getElementById(decodeURIComponent(href.slice(1)));
    if (!footnote) return;
    const clone = footnote.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('[data-footnote-backref]').forEach(el => el.remove());
    setPreview(clone.textContent?.replace(/\s+/g, ' ').trim() ?? '');
  });

  return (
    <Tooltip
      label={<Text noOfLines={6}>{preview}</Text>}
      isDisabled={!preview}
      placement="top"
      openDelay={150}
      bg={bg}
      color={color}
      borderWidth="1px"
      borderColor={border}
      borderRadius="md"
      boxShadow="md"
      fontFamily="body"
      fontSize="sm"
      fontWeight="normal"
      lineHeight={1.5}
      maxW="22rem"
      px={3}
      py={2}
    >
      <Link href={href} {...props}>{children}</Link>
    </Tooltip>
  );
}

// Maps Markdown elements to Chakra components. Adapted from
// chakra-ui-markdown-renderer, which imports Chakra's old per-component
// packages and doesn't work with current Chakra v2.
const components: Components = {
  p: ({ children }) => <Text mb={2}>{children}</Text>,
  em: ({ children }) => <Text as="em">{children}</Text>,
  del: ({ children }) => <Text as="del">{children}</Text>,
  blockquote: ({ children }) => (
    <Box mt={6} mb={6} ml={4} pl={4} borderLeftWidth={2} fontStyle="italic">
      {children}
    </Box>
  ),
  code: ({ inline, children, className }) => (
    inline
      ? <Code p={2}>{children}</Code>
      : <Code className={className} whiteSpace="break-spaces" display="block" w="full" p={2}>{children}</Code>
  ),
  pre: ({ children }) => <chakra.pre>{children}</chakra.pre>,
  hr: () => (
    <Divider
      my="2.5em"
      opacity={1}
      borderColor="gray.300"
      _dark={{ borderColor: 'whiteAlpha.400' }}
    />
  ),
  a: ({ node: _node, ...props }) => (
    'data-footnote-ref' in props
      ? <FootnoteRef {...props} />
      : <Link {...props} />
  ),
  img: ({ node: _node, ...props }) => <Image {...props} />,
  ul: ({ children, depth }) => (
    <UnorderedList spacing={2} styleType={depth === 1 ? 'circle' : 'disc'} pl={4}>
      {children}
    </UnorderedList>
  ),
  ol: ({ children }) => (
    <OrderedList spacing={2} styleType="decimal" pl={4}>
      {children}
    </OrderedList>
  ),
  li: ({ children, checked, id }) => {
    const isTask = checked !== null && checked !== undefined;
    return (
      <ListItem id={id} listStyleType={isTask ? 'none' : 'inherit'}>
        {isTask ? <Checkbox isChecked={checked} isReadOnly>{children}</Checkbox> : children}
      </ListItem>
    );
  },
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(level => [
    `h${level}`,
    ({ children, id }: { children?: ReactNode, id?: string }) => (
      <Heading id={id} my={4} as={`h${level}` as 'h1'} size={headingSizes[level - 1]}>{children}</Heading>
    ),
  ])),
  table: ({ children }) => <Table>{children}</Table>,
  thead: ({ children }) => <Thead>{children}</Thead>,
  tbody: ({ children }) => <Tbody>{children}</Tbody>,
  tr: ({ children }) => <Tr>{children}</Tr>,
  td: ({ children }) => <Td>{children}</Td>,
  th: ({ children }) => <Th>{children}</Th>,
};

export function Markdown({ content, sx, ...props }: MarkdownProps) {
  return (
    <Box sx={{ ...proseStyles, ...sx }} {...props}>
      <ReactMarkdown
        components={components}
        remarkPlugins={[remarkFrontmatter, remarkGfm, [remarkNotesLink, { prefix: config.obsidian.publicUrl }]]}
        rehypePlugins={[rehypeFootnoteSeparators]}
        children={content}
      />
    </Box>
  );
}
