export type User = {
  id: string;
  email: string;
  phone: string | null;
  firstName: string | null;
  lastName: string | null;
  role: "ADMIN" | "MANAGER" | "USER";
};
