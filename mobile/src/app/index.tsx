import { Redirect } from 'expo-router';
import React from 'react';
import { FullScreenLoader } from '@/components/ui/LoadingState';
import { useApp } from '@/data/store';
import { roleHomePath } from '@/utils/navigation';

export default function IndexScreen() {
  const { ready, user } = useApp();

  if (!ready) return <FullScreenLoader />;
  if (!user) return <Redirect href="/welcome" />;
  if (user.status !== 'active') return <Redirect href="/pending" />;
  return <Redirect href={roleHomePath(user.role)} />;
}
