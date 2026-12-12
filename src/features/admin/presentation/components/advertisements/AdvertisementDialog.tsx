'use client';

import { ImagePlus, RefreshCw } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';

import { resolveMediaUrl } from '../../../../../core/api/apiClient';
import { AdCard } from '../../../../advertisements/presentation/components/AdCard';
import {
  toAdvertisementInput,
  type AdminAdvertisement,
  type AdvertisementInput,
} from '../../../../advertisements/domain/entities/Advertisement';
import { Button, Checkbox, Input, Modal, Spinner } from '../../../../../shared/components';
import { cn } from '../../../../../shared/utils/cn';
import {
  useAdminCreateAdvertisementMutation,
  useAdminUpdateAdvertisementMutation,
  useAdminUploadAdvertisementImageMutation,
} from '../../../data/api/advertisementsAdminApi';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const EMPTY: AdvertisementInput = {
  advertiser: '',
  headline: '',
  imageUrl: '',
  linkUrl: 'https://',
  ctaLabel: null,
  displayOrder: 0,
  isActive: true,
  startsOn: null,
  endsOn: null,
};

interface AdvertisementDialogProps {
  /** null creates a new ad. */
  ad: AdminAdvertisement | null;
  /** Starting display order for a new ad (after the existing ones). */
  nextOrder: number;
  onClose: () => void;
}

export function AdvertisementDialog({ ad, nextOrder, onClose }: AdvertisementDialogProps) {
  const [values, setValues] = useState<AdvertisementInput>(() => (ad ? toAdvertisementInput(ad) : { ...EMPTY, displayOrder: nextOrder }));
  const [error, setError] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [createAd, { isLoading: isCreating }] = useAdminCreateAdvertisementMutation();
  const [updateAd, { isLoading: isUpdating }] = useAdminUpdateAdvertisementMutation();
  const [uploadImage, { isLoading: isUploading }] = useAdminUploadAdvertisementImageMutation();

  const set = <K extends keyof AdvertisementInput>(key: K, value: AdvertisementInput[K]) => setValues((v) => ({ ...v, [key]: value }));

  const onPickImage = async (file: File | undefined) => {
    if (!file) return;
    setImageError(null);
    if (!IMAGE_TYPES.includes(file.type)) return setImageError('Choose a JPG, PNG or WebP image.');
    if (file.size > MAX_IMAGE_BYTES) return setImageError('Images must be 5MB or smaller.');
    try {
      const { url } = await uploadImage(file).unwrap();
      set('imageUrl', url);
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'The image could not be uploaded.');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!values.imageUrl) return setError('Add an image.');
    const input = { ...values, ctaLabel: values.ctaLabel?.trim() || null };
    try {
      if (ad) await updateAd({ id: ad.id, input }).unwrap();
      else await createAd(input).unwrap();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The advertisement could not be saved.');
    }
  };

  return (
    <Modal open onClose={onClose} title={ad ? 'Edit advertisement' : 'New advertisement'} className="max-h-[calc(100dvh-2rem)] max-w-3xl overflow-y-auto">
      <form onSubmit={onSubmit} className="grid gap-6 md:grid-cols-[1fr_15rem]">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink">Image</span>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={isUploading}
              className={cn(
                'group relative flex h-36 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition-colors',
                values.imageUrl ? 'border-transparent' : 'border-border-strong bg-surface-sunken hover:border-primary-dark hover:bg-primary-tint'
              )}
            >
              {values.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- uploaded to the CDN
                <img src={resolveMediaUrl(values.imageUrl)} alt="" className="absolute inset-0 h-full w-full object-cover" />
              )}
              {isUploading ? (
                <Spinner />
              ) : values.imageUrl ? (
                <span className="relative inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  <RefreshCw size={14} /> Replace image
                </span>
              ) : (
                <span className="flex flex-col items-center gap-1 text-ink-muted">
                  <ImagePlus size={24} />
                  <span className="text-sm font-medium">Upload an image</span>
                  <span className="text-xs text-ink-faint">JPG, PNG or WebP, up to 5MB</span>
                </span>
              )}
            </button>
            <input ref={fileRef} type="file" accept={IMAGE_TYPES.join(',')} className="hidden" onChange={(e) => onPickImage(e.target.files?.[0])} />
            {imageError ? (
              <p className="text-xs text-danger">{imageError}</p>
            ) : (
              <p className="text-xs text-ink-muted">Landscape, about 600 × 360 px. Keep the subject in the top half: the text covers the bottom.</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Advertiser" required maxLength={80} value={values.advertiser} onChange={(e) => set('advertiser', e.target.value)} />
            <Input
              label="Button text"
              maxLength={24}
              placeholder="Learn more"
              value={values.ctaLabel ?? ''}
              onChange={(e) => set('ctaLabel', e.target.value)}
            />
          </div>
          <Input label="Headline" required maxLength={100} value={values.headline} onChange={(e) => set('headline', e.target.value)} />
          <Input
            label="Link"
            type="url"
            required
            maxLength={500}
            hint="Opens in a new tab when a member clicks the ad."
            value={values.linkUrl}
            onChange={(e) => set('linkUrl', e.target.value)}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Input label="Starts" type="date" value={values.startsOn ?? ''} onChange={(e) => set('startsOn', e.target.value || null)} />
            <Input label="Ends" type="date" min={values.startsOn ?? undefined} value={values.endsOn ?? ''} onChange={(e) => set('endsOn', e.target.value || null)} />
            <Input
              label="Order"
              type="number"
              hint="Lower shows first."
              value={values.displayOrder}
              onChange={(e) => set('displayOrder', Number.parseInt(e.target.value, 10) || 0)}
            />
          </div>

          <Checkbox label="Show this ad (it still follows the dates above)" checked={values.isActive} onChange={(e) => set('isActive', e.target.checked)} />

          {error && <p className="text-sm text-danger">{error}</p>}
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-ink">Preview</span>
          <div className="rounded-2xl border border-border bg-surface p-3">
            <p className="mb-2 px-1 text-[10px] font-bold tracking-[0.18em] text-ink-faint uppercase">Sponsored</p>
            <AdCard ad={values} preview />
          </div>
          <p className="text-xs text-ink-muted">As members see it in the left menu.</p>
        </div>

        <div className="flex justify-end gap-3 md:col-span-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isCreating || isUpdating} disabled={isUploading}>
            {ad ? 'Save changes' : 'Create advertisement'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
