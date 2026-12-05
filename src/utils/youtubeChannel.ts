const DEFAULT_FALLBACK_URL =
  'https://www.youtube.com/results?search_query=fizika+video+darslar';

function cleanTopicTitle(rawTitle: string): string {
  return rawTitle
    .replace(/^\s*\d+\s*[-–.]?\s*(?:§|mavzu|dars)?[.:)]?\s*/i, '')
    .trim();
}

export function getTopicYouTubeUrl(
  topicTitle: string,
  gradeNumber?: number,
  configuredChannelUrl?: string
): string {
  const envUrl =
    configuredChannelUrl ??
    ((import.meta as unknown as { env?: Record<string, string | undefined> })?.env
      ?.VITE_YOUTUBE_CHANNEL_URL);

  const trimmedEnv = envUrl?.trim();
  if (trimmedEnv && /^https?:\/\//i.test(trimmedEnv)) {
    return trimmedEnv;
  }

  const cleaned = cleanTopicTitle(topicTitle);
  if (!cleaned) {
    return DEFAULT_FALLBACK_URL;
  }

  const parts = ['fizika'];
  if (gradeNumber && Number.isFinite(gradeNumber)) {
    parts.push(`${gradeNumber}-sinf`);
  }
  parts.push(cleaned, 'video dars');

  return `https://www.youtube.com/results?search_query=${encodeURIComponent(
    parts.join(' ')
  )}`;
}
