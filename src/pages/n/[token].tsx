import { GetStaticProps, GetStaticPaths } from 'next';
import { DateTime } from 'luxon';
import { Alert, AlertIcon, Box, Container, Heading, Image, Text, useColorModeValue } from '@chakra-ui/react';
import { Page, Markdown } from '@/components';
import { LiveNoteStatus, Note, parseNote, useLiveNote } from '@/utils';

interface NoteProps {
  token: string
  note: Note | null
  status: LiveNoteStatus
}

export default function NotePage({ token, note: initialNote, status: initialStatus }: NoteProps) {
  const { note, status } = useLiveNote(token, initialNote, initialStatus);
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
          Unpublished note; please do not share without permission. This note is loaded live
          from my Obsidian vault, so the contents may change at any time.
        </Alert>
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
                  fontSize={{ base: '4xl', md: '5xl', xl: '6xl' }}
                  backgroundColor={bg}
                  display="inline"
                  pl={image ? 2 : 0}
                  pr={image ? 2 : 0}
                  position="relative"
                  zIndex={500}
                  boxDecorationBreak="clone"
                  lineHeight={1.3}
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
