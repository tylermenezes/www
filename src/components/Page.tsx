import {
  Container,
  Box,
  Heading,
  Text,
  Link,
  Button,
  useColorModeValue,
  Flex,
} from "@chakra-ui/react";
import { ReactNode } from "react";
import Head from "next/head";
import { DateTime } from "luxon";

export interface PageProps {
  title?: string;
  credits?: string;
  children: ReactNode;
  noIndex?: boolean;
  noAi?: boolean;
}

export function Page({ title, credits, children, noIndex, noAi }: PageProps) {
  const robots = [
    ...(noIndex ? ["noindex"] : []),
    ...(noAi ? ["nofollow", "noarchive", "noai", "noimageai"] : []),
  ];

  const bg = useColorModeValue("white", "black");
  const fg = useColorModeValue("black", "white");
  const light = useColorModeValue("gray.400", "whiteAlpha.400");

  return (
    <>
      <Head>
        <title>{title ? `${title} / Tyler Menezes` : "Tyler Menezes"}</title>
        {robots.length > 0 && <meta name="robots" content={robots.join(", ")} />}
        {noAi && <meta name="tdm-reservation" content="1" />}
      </Head>
      <Box position="sticky" w="100%" top={0} zIndex={1000} mt={1} bg={bg}>
        <Container maxW="container.md">
          <Flex
            justifyContent="space-between"
            borderBottomWidth={2}
            borderBottomColor={fg}
            pb={1}
          >
            <Heading
              as="a"
              href="/"
              color={fg}
              fontSize="xl"
              fontFamily="mono"
              fontWeight="bold"
              pt={2}
            >
              Tyler Menezes
            </Heading>
            <Box alignSelf="flex-end">
              <Link
                mr={6}
                fontSize="md"
                href="https://flickr.com/tylermenezes"
                target="_blank"
                rel="noreferrer"
                fontFamily="monospace"
              >
                Photos
              </Link>
              <Link fontSize="md" href="/meet" fontFamily="monospace" mr={6}>
                Meet
              </Link>
              <Link
                fontSize="md"
                href="https://svc.tyler.vc/cv.pdf"
                target="_blank"
                rel="noreferrer"
                fontFamily="monospace"
              >
                CV
              </Link>
            </Box>
          </Flex>
        </Container>
      </Box>
      <Box>{children}</Box>
      <Container
        maxW="container.md"
        mt={8}
        mb={8}
        color={light}
        fontSize="sm"
        fontFamily="monospace"
      >
        &copy; 2006&mdash;{DateTime.now().year} Tyler Menezes. {credits}
      </Container>
    </>
  );
}
