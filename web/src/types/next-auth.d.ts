import type { DefaultSession } from 'next-auth';
import type { JWT } from 'next-auth/jwt';

export type SessionRole = 'admin' | 'division_responsable';

declare module 'next-auth' {
  interface User {
    role: SessionRole;
    divisionId: number | null;
  }

  interface Session {
    user: {
      role: SessionRole;
      divisionId: number | null;
    } & DefaultSession['user'];
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: SessionRole;
    divisionId: number | null;
  }
}
