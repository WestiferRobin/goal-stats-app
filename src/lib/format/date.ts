/** Preserve existing locale formatting and invalid/missing timestamp fallback. */
export function formatSavedDate(value?: string) {
  if (!value) {
    return "Saved prediction";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
}
