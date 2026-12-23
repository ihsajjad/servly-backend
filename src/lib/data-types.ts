export type UserRoleType = "CUSTOMER" | "PROVIDER" | "ADMIN";
export type UserType = {
  name: string;
  email: string;
  password?: string;
  role: UserRoleType;
};
