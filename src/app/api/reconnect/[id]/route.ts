import SessionManager from '@/lib/session';

export const POST = async (
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
  try {
    const { id } = await params;

    const session = SessionManager.getSession(id);

    if (!session) {
      return Response.json({ message: 'Session not found' }, { status: 404 });
    }

    let streamController: ReadableStreamDefaultController<Uint8Array>;
    const responseStream = new ReadableStream<Uint8Array>({
      start(controller) {
        streamController = controller;
      },
    });
    const encoder = new TextEncoder();
    let streamClosed = false;

    const safeWrite = (data: string) => {
      if (streamClosed) return;
      try {
        streamController.enqueue(encoder.encode(data));
      } catch {
        streamClosed = true;
      }
    };

    const safeClose = () => {
      if (streamClosed) return;
      streamClosed = true;
      try {
        streamController.close();
      } catch {}
    };

    const disconnect = session.subscribe((event, data) => {
      if (streamClosed) return;

      if (event === 'data') {
        if (data.type === 'block') {
          safeWrite(JSON.stringify({ type: 'block', block: data.block }) + '\n');
        } else if (data.type === 'updateBlock') {
          safeWrite(JSON.stringify({ type: 'updateBlock', blockId: data.blockId, patch: data.patch }) + '\n');
        } else if (data.type === 'researchComplete') {
          safeWrite(JSON.stringify({ type: 'researchComplete' }) + '\n');
        }
      } else if (event === 'end') {
        safeWrite(JSON.stringify({ type: 'messageEnd' }) + '\n');
        safeClose();
        disconnect();
      } else if (event === 'error') {
        safeWrite(JSON.stringify({ type: 'error', data: data.data }) + '\n');
        safeClose();
        disconnect();
      }
    });

    req.signal.addEventListener('abort', () => {
      disconnect();
      safeClose();
    });

    return new Response(responseStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        Connection: 'keep-alive',
        'Cache-Control': 'no-cache, no-transform',
      },
    });
  } catch (err) {
    console.error('Error in reconnecting to session stream: ', err);
    return Response.json(
      { message: 'An error has occurred.' },
      { status: 500 },
    );
  }
};
