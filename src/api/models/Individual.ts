import type { IndividualMorph } from './IndividualMorph';

export interface Individual {
  species_id: string;
  fiscal_year: number;
  id: string;
  pairing_fiscal_year?: number;
  pairing_id?: string;
  male_parent_id?: string;
  female_parent_id?: string;
  morph_entries?: IndividualMorph[];
  gender_category?: string;
  breeding_category?: string;
  breeder?: string;
  clutch_date?: string;
  hatch_date?: string;
  purchase_from?: string;
  purchase_price?: number;
  purchase_date?: string;
  sales_category?: string;
  sales_to?: string;
  sales_price_tax_ex?: number;
  sales_price_tax?: number;
  sales_price_tax_in?: number;
  sales_date?: string;
  death_date?: string;
  note?: string;
  create_user?: string;
  create_at?: string;
  update_user?: string;
  update_at?: string;
  /** 代表画像の元画像URL（参照専用） */
  primary_image_url?: string | null;
  /** 代表画像のサムネイルURL（参照専用。サムネイルが無い場合は元画像URL） */
  primary_thumbnail_url?: string | null;
}
