import db from '@/lib/db';
import { chats } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export const PUT = async (
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
  try {
    const isInternal = req.headers.get('x-internal') === 'true';
    if (!isInternal) {
      return Response.json({ message: 'Not authorized' }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json();
    const shared = body.shared ? 1 : 0;

    const chatExists = await db.query.chats.findFirst({
      where: eq(chats.id, id),
    });

    if (!chatExists) {
      return Response.json({ message: 'Chat not found' }, { status: 404 });
    }

    await db.update(chats).set({ shared }).where(eq(chats.id, id)).execute();

    return Response.json({ shared }, { status: 200 });
  } catch (err) {
    console.error('Error toggling share:', err);
    return Response.json({ message: 'An error occurred.' }, { status: 500 });
  }
};
