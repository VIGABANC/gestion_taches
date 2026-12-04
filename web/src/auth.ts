import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { admins, divisions } from '@/db/schema';
import { verifyPassword } from '@/lib/password';

const credentialsSchema = z.object({
  username: z.string().trim().min(1).max(255),
  password: z.string().min(1).max(255),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,
  session: { strategy: 'jwt' },
  pages: { signIn: '/' },
  providers: [
    Credentials({
      credentials: { username: {}, password: {} },
      authorize: async (credentials) => {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;
        const { username, password } = parsed.data;
        const db = getDb();

        const [admin] = await db.select().from(admins).where(eq(admins.username, username)).limit(1);
        if (admin && (await verifyPassword(password, admin.passwordHash))) {
          return { id: `admin:${admin.id}`, name: admin.username, role: 'admin', divisionId: null };
        }

        const [division] = await db
          .select()
          .from(divisions)
          .where(eq(divisions.responsable, username))
          .limit(1);
        if (division && (await verifyPassword(password, division.passwordHash))) {
          return {
            id: `division:${division.id}`,
            name: division.responsable,
            role: 'division_responsable',
            divisionId: division.id,
          };
        }

        return null;
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.divisionId = user.divisionId;
      }
      return token;
    },
    session({ session, token }) {
      session.user.role = token.role;
      session.user.divisionId = token.divisionId;
      return session;
    },
  },
});
