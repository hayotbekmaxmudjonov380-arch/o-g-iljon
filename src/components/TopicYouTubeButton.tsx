import { ExternalLink, Youtube } from 'lucide-react';
import { getTopicYouTubeUrl } from '../utils/youtubeChannel';

interface TopicYouTubeButtonProps {
  topicTitle: string;
  gradeNumber?: number;
  label?: string;
  className?: string;
}

export default function TopicYouTubeButton({
  topicTitle,
  gradeNumber,
  label = 'YouTube video dars',
  className = '',
}: TopicYouTubeButtonProps) {
  const href = getTopicYouTubeUrl(topicTitle, gradeNumber);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${topicTitle} mavzusi bo‘yicha YouTube video darsni ochish`}
      className={`fizlab-yt-btn ${className}`.trim()}
    >
      <Youtube size={16} strokeWidth={2.1} className="shrink-0" aria-hidden="true" />
      <span className="whitespace-nowrap">{label}</span>
      <ExternalLink size={13} strokeWidth={2} className="shrink-0 opacity-85" aria-hidden="true" />
    </a>
  );
}
