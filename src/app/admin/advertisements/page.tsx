'use client';

import { ExternalLink, Pause, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

import {
  useAdminDeleteAdvertisementMutation,
  useAdminListAdvertisementsQuery,
  useAdminUpdateAdvertisementMutation,
} from '../../../features/admin/data/api/advertisementsAdminApi';
import { AdminDataTable, type AdminColumn } from '../../../features/admin/presentation/components/AdminDataTable';
import { DeleteConfirmDialog } from '../../../features/admin/presentation/components/DeleteConfirmDialog';
import { AdvertisementDialog } from '../../../features/admin/presentation/components/advertisements/AdvertisementDialog';
import { resolveMediaUrl } from '../../../core/api/apiClient';
import {
  toAdvertisementInput,
  type AdminAdvertisement,
  type AdvertisementStatus,
} from '../../../features/advertisements/domain/entities/Advertisement';
import { Badge, Button, ErrorState } from '../../../shared/components';

const STATUS: Record<AdvertisementStatus, { label: string; tone: 'success' | 'gold' | 'neutral' | 'ink' }> = {
  live: { label: 'Live', tone: 'success' },
  scheduled: { label: 'Scheduled', tone: 'gold' },
  ended: { label: 'Ended', tone: 'neutral' },
  paused: { label: 'Paused', tone: 'ink' },
};

function formatDay(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

function describeDates(ad: AdminAdvertisement): string {
  if (ad.startsOn && ad.endsOn) return `${formatDay(ad.startsOn)} – ${formatDay(ad.endsOn)}`;
  if (ad.startsOn) return `From ${formatDay(ad.startsOn)}`;
  if (ad.endsOn) return `Until ${formatDay(ad.endsOn)}`;
  return 'Always';
}

function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

export default function AdminAdvertisementsPage() {
  const { data: ads = [], isLoading, isError, error, refetch } = useAdminListAdvertisementsQuery(undefined, { refetchOnMountOrArgChange: true });
  const [updateAd] = useAdminUpdateAdvertisementMutation();
  const [deleteAd] = useAdminDeleteAdvertisementMutation();
  const [editing, setEditing] = useState<AdminAdvertisement | 'new' | null>(null);
  const [deleting, setDeleting] = useState<AdminAdvertisement | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const liveCount = ads.filter((a) => a.status === 'live').length;
  const nextOrder = ads.reduce((max, a) => Math.max(max, a.displayOrder + 1), 0);

  const toggle = async (ad: AdminAdvertisement) => {
    setTogglingId(ad.id);
    try {
      await updateAd({ id: ad.id, input: { ...toAdvertisementInput(ad), isActive: !ad.isActive } }).unwrap();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'The advertisement could not be updated.');
    } finally {
      setTogglingId(null);
    }
  };

  const actions = (ad: AdminAdvertisement) => (
    <div className="flex items-center gap-1">
      <Button size="sm" variant="ghost" loading={togglingId === ad.id} onClick={() => toggle(ad)} aria-label={ad.isActive ? 'Pause' : 'Resume'} title={ad.isActive ? 'Pause' : 'Resume'}>
        {ad.isActive ? <Pause size={15} /> : <Play size={15} />}
      </Button>
      <Button size="sm" variant="ghost" onClick={() => setEditing(ad)} aria-label="Edit" title="Edit">
        <Pencil size={15} />
      </Button>
      <Button size="sm" variant="ghost" onClick={() => setDeleting(ad)} aria-label="Delete" title="Delete" className="hover:bg-danger-tint hover:text-danger">
        <Trash2 size={15} />
      </Button>
    </div>
  );

  const columns: AdminColumn<AdminAdvertisement>[] = [
    {
      header: 'Ad',
      cell: (ad) => (
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- ad images come from the CDN */}
          <img src={resolveMediaUrl(ad.imageUrl)} alt="" className="h-12 w-20 shrink-0 rounded-lg object-cover ring-1 ring-border" />
          <div className="min-w-0 max-w-xs">
            <p className="truncate font-medium text-ink">{ad.headline}</p>
            <p className="truncate text-xs text-ink-muted">{ad.advertiser}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Link',
      cell: (ad) => (
        <a href={ad.linkUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-primary-dark hover:underline">
          {hostOf(ad.linkUrl)} <ExternalLink size={13} />
        </a>
      ),
    },
    { header: 'Dates', cell: (ad) => <span className="text-sm text-ink-muted">{describeDates(ad)}</span> },
    { header: 'Order', cell: (ad) => ad.displayOrder },
    { header: 'Status', cell: (ad) => <Badge tone={STATUS[ad.status].tone}>{STATUS[ad.status].label}</Badge> },
    { header: 'Actions', cell: actions },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">Advertisements</h1>
          <p className="text-sm text-ink-muted">
            Shown in the left menu of the member site, two at a time with the rest a scroll away. {liveCount} live now.
          </p>
        </div>
        <Button onClick={() => setEditing('new')}>
          <Plus size={16} /> New advertisement
        </Button>
      </div>

      {isError ? (
        <ErrorState message={(error as Error).message ?? 'Could not load the advertisements.'} onRetry={refetch} />
      ) : isLoading || ads.length === 0 ? (
        <AdminDataTable
          columns={columns}
          rows={ads}
          keyFn={(ad) => ad.id}
          isLoading={isLoading}
          emptyTitle="No advertisements yet"
          emptyDescription="Members see a “Your ad here” card until you add one."
        />
      ) : (
        <>
          {/* The table needs a wide screen; below that each ad is a card. */}
          <div className="hidden xl:block">
            <AdminDataTable columns={columns} rows={ads} keyFn={(ad) => ad.id} />
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 xl:hidden">
            {ads.map((ad) => (
              <li key={ad.id} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
                <div className="relative aspect-[5/3] bg-surface-sunken">
                  {/* eslint-disable-next-line @next/next/no-img-element -- ad images come from the CDN */}
                  <img src={resolveMediaUrl(ad.imageUrl)} alt="" className="h-full w-full object-cover" />
                  <Badge tone={STATUS[ad.status].tone} className="absolute top-3 left-3 shadow-card">
                    {STATUS[ad.status].label}
                  </Badge>
                </div>
                <div className="flex flex-1 flex-col gap-1 p-4">
                  <p className="text-xs font-semibold text-primary-dark">{ad.advertiser}</p>
                  <p className="line-clamp-2 font-medium text-ink">{ad.headline}</p>
                  <a href={ad.linkUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-w-0 items-center gap-1 self-start text-sm text-ink-muted hover:text-primary-dark hover:underline">
                    <span className="truncate">{hostOf(ad.linkUrl)}</span> <ExternalLink size={13} className="shrink-0" />
                  </a>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <p className="text-xs text-ink-muted">
                      {describeDates(ad)} · Order {ad.displayOrder}
                    </p>
                    {actions(ad)}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {editing && <AdvertisementDialog ad={editing === 'new' ? null : editing} nextOrder={nextOrder} onClose={() => setEditing(null)} />}
      {deleting && (
        <DeleteConfirmDialog
          title="Delete advertisement"
          message={`Delete “${deleting.headline}” by ${deleting.advertiser}? It disappears from the member site straight away.`}
          onDelete={() => deleteAd(deleting.id).unwrap()}
          onDone={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
