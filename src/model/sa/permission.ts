export interface dtoPermission {
  name: string;
  displayName: string;
  attributes: {
    parent: string[];
  };
  _id: string;
  scopes: {
    id: string;
    name: string;
    iconUri: string;
    enabled: boolean;
  }[];
}
