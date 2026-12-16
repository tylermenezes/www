/* eslint-disable react/no-children-prop */
import { Box, ChakraProps, Checkbox, ListItem } from '@chakra-ui/react';
import ReactMarkdown from 'react-markdown';
import ChakraUIRenderer from 'chakra-ui-markdown-renderer';
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from 'remark-gfm';
import { remarkNotesLink } from '@/remark';
import config from '@/config/clientConfig';

export interface MarkdownProps extends ChakraProps {
  content: string
}

// Spacing for long-form reading. Set here, on the wrapper, so it wins over the
// renderer's per-element defaults (e.g. mb={2} on paragraphs).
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

export function Markdown({ content, sx, ...props }: MarkdownProps) {
  return (
    <Box sx={{ ...proseStyles, ...sx }} {...props}>
      <ReactMarkdown
        components={ChakraUIRenderer({
          blockquote: props => {
            return (
              <Box mt={6} mb={6} ml={4} pl={4} borderLeftWidth={2} fontStyle="italic">
                {props.children}
              </Box>
            )
          },
          li: props => {
            const { children, checked } = props;
            let checkbox = null;
            if (checked !== null && checked !== undefined) {
              checkbox = (
                <Checkbox isChecked={checked} isReadOnly>
                  {children}
                </Checkbox>
              );
            }
            return (
              <ListItem
                {...props}
                listStyleType={checked !== null ? 'none' : 'inherit'}
              >
                {checkbox || children}
              </ListItem>
            );
          },
        })}
        remarkPlugins={[remarkFrontmatter, remarkGfm, [remarkNotesLink, { prefix: config.obsidian.publicUrl }]]}
        children={content}
      />
    </Box>
  );
}