// End of December 14 inclusive, Korea Standard Time.
export const marchDeadline = Date.parse('2026-12-15T00:00:00+09:00');
export const marchIsOpen = (now = Date.now()) => now < marchDeadline;
