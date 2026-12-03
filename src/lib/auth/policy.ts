/** Authentication policy shared by login, session cookies, and the settings UI. */
export const SESSION_COOKIE = "lc_session";
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const LOGIN_MAX_FAILURES = 5;
export const LOGIN_LOCK_MS = 15 * 60 * 1000;
export const LOGIN_CAPTCHA_AFTER = 3;
export const PASSWORD_MIN_LENGTH = 12;
