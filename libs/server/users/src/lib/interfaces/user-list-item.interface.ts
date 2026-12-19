import { UserRole } from '@server/security';

export interface UserListItem {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}
