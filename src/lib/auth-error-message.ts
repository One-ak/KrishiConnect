export const EMPTY_AUTH_ERROR_MESSAGE =
  "Supabase returned an empty auth error. Try again now that the project is resumed; if it continues, check that the account exists, the email is confirmed, and the password is correct.";

export function normalizeAuthMessage(message: string | undefined) {
  return message === "{}" ? EMPTY_AUTH_ERROR_MESSAGE : message;
}
