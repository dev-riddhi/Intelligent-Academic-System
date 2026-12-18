// Bind both clients once. The active portal selects the client for each shared page.
export function forStaffPortals<T>(create: (base: '/admin' | '/employee') => T) {
  return { '/admin': create('/admin'), '/employee': create('/employee') };
}
