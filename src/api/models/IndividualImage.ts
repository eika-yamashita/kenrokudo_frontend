export interface IndividualImage {
  image_id: number;
  species_id: string;
  individual_id: string;
  storage_path: string;
  public_url: string;
  /** サムネイルURL。生成できない形式の場合は null（public_url で代替表示する） */
  thumbnail_url?: string | null;
  file_name?: string;
  content_type: string;
  file_size: number;
  sort_order: number;
  is_primary: boolean;
  created_at?: string;
  created_by?: string;
  updated_at?: string;
  updated_by?: string;
}
