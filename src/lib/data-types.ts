export type UserRoleType = "CUSTOMER" | "PROVIDER" | "ADMIN";
export type UserType = {
  avatar?: string;
  name: string;
  email: string;
  password?: string;
  role: UserRoleType;
};
