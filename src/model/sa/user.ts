export interface dtoRole {
  id?: string;
  name: string;
}

export interface dtoCredentials {
  value: string;
}
export interface dtoAttributes {
  phone: string[];
  birthday: string[];
}

export interface dtoUser {
  id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  emailVerified: boolean | null;
  enabled: boolean | null;
  attributes: object;
  groups: dtoRole[];
  credentials: dtoCredentials[];
  isNew?: boolean;
}

export interface dtoProfile {
  id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  emailVerified: boolean | null;
  enabled: boolean | null;
  attributes: dtoAttributes;
  dob: string | null;
  groups: dtoRole[];
}
