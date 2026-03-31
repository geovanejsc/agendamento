export type ProfileOverview = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: string;
};

export type UpdateMyProfileInput = {
  name?: string;
  phone?: string;
  role?: string;
};
