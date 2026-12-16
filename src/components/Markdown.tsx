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
  Tr,
  UnorderedList,
  chakra,
} from '@chakra-ui/react';
import ReactMarkdown from 'react-markdown';
import type { Components } from 'react-markdown';
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from 'remark-gfm';
import { remarkNotesLink } from '@/remark';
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
  '& h2': { fontSize: '1.75rem', mt: '2.25em', mb: '0.5em' },
  '& h3': { fontSize: '1.375rem', mt: '1.75em', mb: '0.4em' },
  '& h4, & h5, & h6': { fontSize: '1.125rem', mt: '1.5em', mb: '0.4em' },
  '& > :first-child': { mt: 0 },
};

const headingSizes = ['2xl', 'xl', 'lg', 'md', 'sm', 'xs'];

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
  hr: () => <Divider />,
  a: ({ node: _node, ...props }) => <Link {...props} />,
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
  li: ({ children, checked }) => {
    const isTask = checked !== null && checked !== undefined;
    return (
      <ListItem listStyleType={isTask ? 'none' : 'inherit'}>
        {isTask ? <Checkbox isChecked={checked} isReadOnly>{children}</Checkbox> : children}
      </ListItem>
    );
  },
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(level => [
    `h${level}`,
    ({ children }: { children?: React.ReactNode }) => (
      <Heading my={4} as={`h${level}` as 'h1'} size={headingSizes[level - 1]}>{children}</Heading>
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
        children={content}
      />
    </Box>
  );
}
