import { GetStaticProps, GetStaticPaths } from 'next';
import { DateTime } from 'luxon';
import {
  Alert, AlertIcon, Box, Container, Flex, Heading, Image, Spinner, Text, useColorModeValue,
} from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import { Page, Markdown } from '@/components';
import { LiveNoteStatus, Note, parseNote, useLiveNote } from '@/utils';

const pulse = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(72, 187, 120, 0.7); }
  70% { box-shadow: 0 0 0 8px rgba(72, 187, 120, 0); }
  100% { box-shadow: 0 0 0 0 rgba(72, 187, 120, 0); }
`;

function LiveStatus({ connected }: { connected: boolean }) {
  const light = useColorModeValue('gray.600', 'whiteAlpha.600');

  return (
    <Flex align="center" gap={3} mt={3} color={light} fontFamily="monospace" fontSize="sm" role="status">
      {connected ? (
        <>
          <Box
            w={2.5}
            h={2.5}
            ml={0.5}
            mr={0.5}
            flexShrink={0}
            borderRadius="full"
            bg="green.400"
            animation={`${pulse} 2s ease-out infinite`}
            sx={{ '@media (prefers-reduced-motion: reduce)': { animation: 'none' } }}
          />
          Showing live edits from my Obsidian vault.
        </>
      ) : (
        <>
          <Spinner size="sm" speed="0.8s" flexShrink={0} />
          Connecting to my Obsidian vault. Until then, this may be an out-of-date copy.
        </>
      )}
    </Flex>
  );
}

interface NoteProps {
  token: string
  note: Note | null
  status: LiveNoteStatus
}

export default function NotePage({ token, note: initialNote, status: initialStatus }: NoteProps) {
  const { note, status, connected } = useLiveNote(token, initialNote, initialStatus);
  const {
    title,
    image,
    data,
    createdAt: _createdAt,
    updatedAt: _updatedAt,
  } = note ?? { title: 'Note', image: null, data: '', createdAt: null, updatedAt: null };
  const light = useColorModeValue('gray.600', 'whiteAlpha.500');
  const bg = useColorModeValue('white', 'black');
  const createdAt = _createdAt ? DateTime.fromISO(_createdAt) : null;
  const updatedAt = _updatedAt ? DateTime.fromISO(_updatedAt) : null;

  return (
    <Page title={title} noIndex noAi>
      <Container maxW="container.md">
        <Alert status="warning" variant="left-accent" mt={8} fontSize="md">
          <AlertIcon />
          Unpublished note; please do not share without permission.
        </Alert>
        {status !== 'expired' && <LiveStatus connected={connected} />}
        {status !== 'live' || !note ? (
          <Alert status="error" variant="left-accent" mt={8} fontSize="md">
            <AlertIcon />
            {status === 'expired'
              ? 'This link has expired.'
              : 'This note is no longer available. It will reappear here if it is published again.'}
          </Alert>
        ) : (
          <>
            <Box mt={8} mb={8}>
              {image && (
                <Image src={image} w="100%" alt="" mb={{ base: -6, md: -8, lg: -12 }} />
              )}
              <Box ml={image ? 4 : 0}>
                <Heading
                  as="h1"
                  mb={2}
                  fontSize={{ base: '3xl', md: '4xl' }}
                  fontFamily="title"
                  fontWeight="normal"
                  letterSpacing="normal"
                  backgroundColor={bg}
                  display="inline"
                  pl={image ? 2 : 0}
                  pr={image ? 2 : 0}
                  position="relative"
                  zIndex={500}
                  boxDecorationBreak="clone"
                  lineHeight={1.2}
                >
                  {title}
                </Heading>
                {createdAt?.isValid && (
                  <Text color={light} fontFamily="monospace" fontWeight="bold" fontSize="sm" pl={image ? 2 : 0}>
                    Published {createdAt.toLocaleString(DateTime.DATE_FULL)}{
                      updatedAt?.isValid ? `; last updated ${updatedAt.toLocaleString(DateTime.DATE_FULL)}` : ''
                    }.
                  </Text>
                )}
              </Box>
            </Box>

            <Markdown content={data} maxW="34em" />
          </>
        )}
      </Container>
    </Page>
  );
}

export const getStaticProps: GetStaticProps<NoteProps> = async ({ params }) => {
  const token = String(params!.token);
  const res = await fetch(`https://svc.tyler.vc/notes/${encodeURIComponent(token)}`);

  // 401: unpublished, 404: unreadable. Render the page anyway so the live
  // connection can show the note if it's published again.
  if (res.status === 401 || res.status === 404) {
    return { props: { token, note: null, status: 'unavailable' }, revalidate: 15 };
  }
  if (res.status === 410) {
    return { props: { token, note: null, status: 'expired' }, revalidate: 60 };
  }
  if (res.status === 403) {
    return { notFound: true, revalidate: 60 };
  }
  if (!res.ok) {
    // Upstream error: throw so Next keeps serving the last good version.
    throw new Error(`Failed to load note: HTTP ${res.status}`);
  }

  return {
    props: { token, note: parseNote(await res.text()), status: 'live' },
    revalidate: 15,
  };
};

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: [],
  fallback: 'blocking',
});
