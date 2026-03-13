import { CLASSIFICATION_BADGE_COLORS, CLASSIFICATION_LABELS } from '@/constants/classifications';

interface ClassificationBadgeProps {
  classification: string;
  bordered?: boolean;
}

export function ClassificationBadge({ classification, bordered = true }: ClassificationBadgeProps) {
  const colors = CLASSIFICATION_BADGE_COLORS[classification] || '';
  const label = CLASSIFICATION_LABELS[classification] || classification;

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-medium ${bordered ? 'border' : ''} ${colors}`}
    >
      {label}
    </span>
  );
}
