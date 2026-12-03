import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AdminPageLayout,
  PageHeader,
  StatusBanner,
  adminStyles,
} from '../../../shared/ui/admin';
import { formatDateTimeYmdHm, formatDateYmd } from '../../../utils/dateFormat';
import { formatGenderCategory } from '../../../utils/genderCategory';
import { createReturnNavigationState, getReturnTo } from '../../../shared/utils/returnNavigation';
import { useSpeciesQuery } from '../../species/hooks/useSpeciesQuery';
import { getSpeciesLabel } from '../../species/utils/getSpeciesLabel';
import { useIndividualImagesQuery, useIndividualQuery } from '../hooks/useIndividualQueries';
import { getIndividualMorphDisplay } from '../utils/getIndividualMorphDisplay';

type Props = {
  speciesId: string;
  id: string;
};

export const IndividualDetailScreen = ({ speciesId, id }: Props) => {
  const navigate = useNavigate();
  const location = useLocation();
  const individualQuery = useIndividualQuery(speciesId, id);
  const imagesQuery = useIndividualImagesQuery(speciesId, id);
  const speciesQuery = useSpeciesQuery();
  const [selectedImageId, setSelectedImageId] = useState<number | null>(null);
  const images = imagesQuery.data ?? [];
  const defaultImage = images.find((image) => image.is_primary) ?? images[0] ?? null;

  useEffect(() => {
    if (images.length === 0) {
      if (selectedImageId !== null) {
        setSelectedImageId(null);
      }
      return;
    }

    if (selectedImageId !== null && images.some((image) => image.image_id === selectedImageId)) {
      return;
    }

    setSelectedImageId(defaultImage?.image_id ?? images[0].image_id);
  }, [defaultImage?.image_id, images, selectedImageId]);

  if (individualQuery.isLoading || imagesQuery.isLoading || speciesQuery.isLoading) {
    return <StatusBanner>読み込み中...</StatusBanner>;
  }

  if (individualQuery.error) {
    return <StatusBanner tone="error">{individualQuery.error.message}</StatusBanner>;
  }

  if (imagesQuery.error) {
    return <StatusBanner tone="error">{imagesQuery.error.message}</StatusBanner>;
  }

  if (speciesQuery.error) {
    return <StatusBanner tone="error">{speciesQuery.error.message}</StatusBanner>;
  }

  if (!individualQuery.data || !speciesQuery.data) {
    return <StatusBanner tone="error">データが見つかりません</StatusBanner>;
  }

  const individual = individualQuery.data;
  const speciesLabel = getSpeciesLabel(speciesId, speciesQuery.data);
  const selectedImage = images.find((image) => image.image_id === selectedImageId) ?? defaultImage;
  const selectedImageIndex = selectedImage ? images.findIndex((image) => image.image_id === selectedImage.image_id) : -1;
  const listSearch = location.search;
  const returnTo = getReturnTo(location.state);
  const returnState = createReturnNavigationState(returnTo);
  const showPurchaseDetails = individual.breeding_category === '1';
  const showBreedingDetails = individual.breeding_category === '0';
  const showSalesTo = individual.sales_category === '2';
  const showSalesPricing = individual.sales_category === '1' || individual.sales_category === '2';
  const fieldRows = [
    ['登録年度', 'fiscal_year'],
    ['繁殖区分', 'breeding_category'],
    ...(showBreedingDetails ? ([['ペアリング年度', 'pairing_fiscal_year']] as const) : []),
    ...(showBreedingDetails ? ([['ペアリングID', 'pairing_key']] as const) : []),
    ...(showBreedingDetails
      ? ([
          ['オス親ID', 'male_parent_id'],
          ['メス親ID', 'female_parent_id'],
        ] as const)
      : []),
    ['性別', 'gender_category'],
    ['ブリーダー', 'breeder'],
    ['ハッチ日', 'hatch_date'],
    ['クラッチ日', 'clutch_date'],
    ...(showPurchaseDetails
      ? ([
          ['購入元', 'purchase_from'],
          ['購入日', 'purchase_date'],
          ['購入価格', 'purchase_price'],
        ] as const)
      : []),
    ['販売区分', 'sales_category'],
    ...(showSalesTo ? ([['販売先', 'sales_to']] as const) : []),
    ...(showSalesPricing
      ? ([
          ['販売価格(税抜)', 'sales_price_tax_ex'],
          ['消費税額', 'sales_price_tax'],
          ['販売価格(税込)', 'sales_price_tax_in'],
        ] as const)
      : []),
    ...(showSalesTo ? ([['販売日', 'sales_date']] as const) : []),
    ['死亡日', 'death_date'],
    ['メモ', 'note'],
    ['作成日時', 'create_at'],
    ['更新日時', 'update_at'],
  ] as const;

  const formatValue = (key: string, raw: unknown) => {
    if (key === 'morph') return getIndividualMorphDisplay(individual) || '-';
    if (key === 'pairing_key') {
      if (!individual.pairing_fiscal_year || !individual.pairing_id) {
        return '-';
      }
      return `${individual.pairing_fiscal_year} / ${individual.pairing_id}`;
    }

    if (raw === null || raw === undefined || raw === '') {
      return '-';
    }

    const value = String(raw);
    if (key === 'species_id') return speciesLabel;
    if (key === 'fiscal_year' || key === 'pairing_fiscal_year') {
      return value;
    }
    if (key === 'gender_category') return formatGenderCategory(value);
    if (key === 'breeding_category') return value === '1' ? '購入個体' : '自家繁殖';
    if (key === 'sales_category') {
      if (value === '2') return '販売済み';
      if (value === '1') return '販売中';
      return '非売個体';
    }
    if (['hatch_date', 'clutch_date', 'purchase_date', 'sales_date', 'death_date'].includes(key)) {
      return formatDateYmd(value);
    }
    if (['create_at', 'update_at'].includes(key)) {
      return formatDateTimeYmdHm(value);
    }

    return value;
  };

  const renderValue = (key: string, raw: unknown) => {
    if ((key === 'male_parent_id' || key === 'female_parent_id') && raw) {
      const parentId = String(raw);
      return (
        <button
          type="button"
          className={adminStyles.textLinkButton}
          onClick={() =>
            navigate(`/admin/individuals/detail/${speciesId}/${parentId}${listSearch}`, { state: returnState })
          }
        >
          {parentId}
        </button>
      );
    }

    return formatValue(key, raw);
  };

  return (
    <AdminPageLayout>
      <PageHeader
        title={`${speciesLabel} / ${individual.id}`}
        actions={
          <div className={adminStyles.inlineActions}>
            <button
              className={adminStyles.buttonGhost}
              type="button"
              onClick={() => navigate(returnTo ?? `/admin/individuals${listSearch}`)}
            >
              戻る
            </button>
            <button
              className={adminStyles.button}
              type="button"
              onClick={() =>
                navigate(`/admin/individuals/edit/${speciesId}/${id}${listSearch}`, { state: returnState })
              }
            >
              編集
            </button>
          </div>
        }
      />

      <div className={adminStyles.stack}>
        <div>
          {images.length === 0 ? (
            <div className={adminStyles.imageShowcase}>
              <div className={`${adminStyles.imageMain} ${adminStyles.imageMainPlaceholder}`}>
                <div className={adminStyles.imageEmptyState} role="img" aria-label="画像未登録 (No Image)">
                  NO IMAGE
                </div>
              </div>
            </div>
          ) : (
            <div className={adminStyles.imageShowcase}>
              <div className={adminStyles.imageMain}>
                {selectedImage ? (
                  <img src={selectedImage.public_url} alt={selectedImage.file_name ?? String(selectedImage.image_id)} />
                ) : null}
                {selectedImageIndex >= 0 ? (
                  <span className={adminStyles.imageCountBadge}>
                    {selectedImageIndex + 1} / {images.length}
                  </span>
                ) : null}
              </div>
              {images.length > 1 ? (
                <div className={adminStyles.imageThumbRail} aria-label="画像サムネイル一覧">
                  {images.map((image, index) => {
                    const isActive = selectedImage?.image_id === image.image_id;
                    return (
                      <button
                        key={image.image_id}
                        type="button"
                        className={`${adminStyles.imageThumbButton} ${isActive ? adminStyles.imageThumbActive : ''}`}
                        onClick={() => setSelectedImageId(image.image_id)}
                        aria-label={`画像 ${index + 1} を表示`}
                        aria-pressed={isActive}
                      >
                        <img
                          src={image.thumbnail_url ?? image.public_url}
                          alt={image.file_name ?? `thumbnail-${index + 1}`}
                          loading="lazy"
                          decoding="async"
                        />
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          )}
          <div className={adminStyles.individualMorphSummary}>
            {getIndividualMorphDisplay(individual) || '-'}
          </div>
        </div>

        <div className={adminStyles.sectionPlain}>
          <dl className={adminStyles.detailGrid}>
            {fieldRows.map(([label, key]) => (
              <div key={key} className={adminStyles.detailItem}>
                <dt>{label}</dt>
                <dd>{renderValue(key, key === 'pairing_key' ? undefined : individual[key])}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </AdminPageLayout>
  );
};
