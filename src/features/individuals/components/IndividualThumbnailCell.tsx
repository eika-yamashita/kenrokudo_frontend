import { adminStyles } from '../../../shared/ui/admin';

type Props = {
  /** 代表画像のサムネイルURL（個体一覧APIの primary_thumbnail_url） */
  imageUrl?: string | null;
  alt: string;
  density?: 'default' | 'compact';
};

export const IndividualThumbnailCell = ({ imageUrl, alt, density = 'default' }: Props) => {
  const thumbClassName = `${adminStyles.thumb} ${density === 'compact' ? adminStyles.thumbCompact : ''}`;

  return imageUrl ? (
    <img className={thumbClassName} src={imageUrl} alt={alt} loading="lazy" decoding="async" />
  ) : (
    <div className={`${thumbClassName} ${adminStyles.thumbPlaceholder}`}>No Image</div>
  );
};
