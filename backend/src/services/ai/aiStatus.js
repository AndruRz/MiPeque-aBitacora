export const AI_STATUS = Object.freeze({
  OK: 'ok',
  NOT_SURE: 'not_sure',
  BAD_PHOTO: 'bad_photo',
  QUOTA: 'quota',
  UNAVAILABLE: 'unavailable',
  RATE_LIMITED: 'rate_limited',
  DISABLED: 'disabled',
});

export const emptyResult = (status, enabled = true) => ({ enabled, status, suggestions: [] });
