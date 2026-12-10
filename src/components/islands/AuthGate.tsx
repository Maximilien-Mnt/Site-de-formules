import { useEffect, useState } from 'react';
import { getUser } from '@/lib/auth';
import { setAuthUser } from '@/lib/auth-store';

interface Props {
  children: React.ReactNode;
  onAuthFail?: () => void;
}

export default function AuthGate({ children, onAuthFail }: Props) {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function checkAuth() {
      try {
        const user = await getUser();
        if (!cancelled) {
          setAuthed(!!user);
          if (user) setAuthUser(user);
          setReady(true);
        }
      } catch {
        if (!cancelled) {
          setAuthed(false);
          setReady(true);
        }
      }
    }
    checkAuth();
    return () => { cancelled = true };
  }, []);

  if (!ready) return null;
  if (!authed) {
    onAuthFail?.();
    return null;
  }
  return <>{children}</>;
}

