export interface dtoUser {
  id?: string;
  username?: string | null;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  emailVerified: boolean | null;
  enabled: boolean | null;
  groups: string[];
}
