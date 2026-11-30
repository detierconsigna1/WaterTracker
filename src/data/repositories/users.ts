import { data } from '@/data/adapters';
import type { User, UserRole } from '@/data/types';

const byName = (a: User, b: User) => a.fullName.localeCompare(b.fullName);

export const usersRepo = {
  get(id: string): Promise<User | null> {
    return data.get<User>('users', id);
  },

  list(): Promise<User[]> {
    return data.list<User>('users', { sortBy: byName });
  },

  byPurok(purokId: string): Promise<User[]> {
    return data.list<User>('users', {
      where: (user) => user.purokId === purokId,
      sortBy: byName,
    });
  },

  byRole(role: UserRole): Promise<User[]> {
    return data.list<User>('users', { where: (user) => user.roleId === role, sortBy: byName });
  },

  staff(): Promise<User[]> {
    return data.list<User>('users', {
      where: (user) => user.roleId === 'bhw' || user.roleId === 'admin',
      sortBy: byName,
    });
  },

  pending(): Promise<User[]> {
    return data.list<User>('users', {
      where: (user) => user.status === 'pending',
      sortBy: (a, b) => b.createdAt.localeCompare(a.createdAt),
    });
  },

  async findByMobile(mobile: string): Promise<User | null> {
    const digits = mobile.replace(/\D/g, '').slice(-10);
    const users = await data.list<User>('users', {
      where: (user) => (user.mobileNumber ?? '').replace(/\D/g, '').slice(-10) === digits,
    });
    return users[0] ?? null;
  },

  update(id: string, patch: Partial<User>): Promise<User> {
    return data.update<User>('users', id, patch);
  },

  setStatus(id: string, status: User['status'], adminId?: string): Promise<User> {
    const patch: Partial<User> = { status };
    if (status === 'active') {
      patch.approvedBy = adminId ?? null;
      patch.approvedAt = new Date().toISOString();
    }
    return data.update<User>('users', id, patch);
  },
};
