import type { Role } from '../data/types';

export function roleHomePath(role: Role): '/home' | '/bhw' | '/admin' {
  if (role === 'admin') return '/admin';
  if (role === 'bhw') return '/bhw';
  return '/home';
}

export function roleProfilePath(role: Role): '/profile' | '/bhw-profile' | '/admin-more' {
  if (role === 'admin') return '/admin-more';
  if (role === 'bhw') return '/bhw-profile';
  return '/profile';
}
