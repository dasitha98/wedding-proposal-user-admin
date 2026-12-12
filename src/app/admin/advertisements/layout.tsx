'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';

import { useAuth } from '../../../features/auth/presentation/hooks/useAuth';
import { FullPageSpinner } from '../../../shared/components/Spinner';

/** Super admins only. The API enforces this too; this just keeps plain admins from landing on
 * a page full of errors. */
export default function AdminAdvertisementsLayout({ children }: { children: ReactNode }) {
  const { isSuperAdmin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isSuperAdmin) router.replace('/admin');
  }, [isSuperAdmin, router]);

  return isSuperAdmin ? children : <FullPageSpinner />;
}
