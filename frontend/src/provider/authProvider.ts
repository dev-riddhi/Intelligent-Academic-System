// Auth provider stub for future authentication state
export interface AuthState {
  isAuthenticated: boolean;
  user: {
    id: string;
    name: string;
    role: string;
  } | null;
}

export const defaultAuthState: AuthState = {
  isAuthenticated: true,
  user: {
    id: 'usr-1',
    name: 'Dr. Evelyn Vance',
    role: 'Lead Investigator'
  }
};
