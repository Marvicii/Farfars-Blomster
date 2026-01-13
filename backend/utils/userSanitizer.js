/**
 * User Sanitization Utility
 * Removes sensitive fields from user objects before sending to client
 */

export function sanitizeUser(user) {
  if (!user) return null;

  return {
    id: user.id,
    uuid: user.uuid,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export function sanitizeUsers(users) {
  if (!Array.isArray(users)) return [];
  return users.map(sanitizeUser);
}
