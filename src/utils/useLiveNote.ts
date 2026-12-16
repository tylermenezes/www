import { useEffect, useState } from 'react';
import { Note, parseNote } from './note';

export type LiveNoteStatus = 'live' | 'unavailable' | 'expired';

interface LiveNoteMessage {
  type: 'note' | 'unavailable'
  markdown?: string
  status?: number
}

const EXPIRED_CLOSE_CODE = 4410;
const MAX_RETRY_MS = 30_000;

/**
 * Keeps a note up to date over wss://svc.tyler.vc/notes/:token. Starts from the
 * server-rendered note and swaps in new content whenever the server pushes it.
 */
export function useLiveNote(
  token: string,
  initialNote: Note | null,
  initialStatus: LiveNoteStatus,
): { note: Note | null, status: LiveNoteStatus, connected: boolean } {
  const [note, setNote] = useState<Note | null>(initialNote);
  const [status, setStatus] = useState<LiveNoteStatus>(initialStatus);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    setNote(initialNote);
    setStatus(initialStatus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    if (initialStatus === 'expired') return;

    let socket: WebSocket | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let retryMs = 1000;
    let stopped = false;

    const connect = () => {
      socket = new WebSocket(`wss://svc.tyler.vc/notes/${encodeURIComponent(token)}`);

      socket.onopen = () => {
        retryMs = 1000;
        setConnected(true);
      };

      socket.onmessage = (event) => {
        let message: LiveNoteMessage;
        try {
          message = JSON.parse(event.data);
        } catch {
          return;
        }

        if (message.type === 'note' && typeof message.markdown === 'string') {
          setNote(parseNote(message.markdown));
          setStatus('live');
        } else if (message.type === 'unavailable') {
          setStatus('unavailable');
        }
      };

      socket.onclose = (event) => {
        if (stopped) return;
        setConnected(false);
        if (event.code === EXPIRED_CLOSE_CODE) {
          setStatus('expired');
          return;
        }
        // Network drop or refused handshake (browsers don't expose the 403/410). Retry with backoff.
        retryTimer = setTimeout(connect, retryMs);
        retryMs = Math.min(retryMs * 2, MAX_RETRY_MS);
      };
    };

    connect();

    return () => {
      stopped = true;
      clearTimeout(retryTimer);
      socket?.close();
      setConnected(false);
    };
  }, [token, initialStatus]);

  return { note, status, connected };
}
