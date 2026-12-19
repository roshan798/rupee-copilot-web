import { useQuery } from '@tanstack/react-query';
import { snapshotsApi } from '@/api/endpoints/snapshots';
import { qk } from '@/api/queryKeys';

export function useSnapshots() {
  return useQuery({
    queryKey: qk.snapshots.list,
    queryFn: snapshotsApi.list,
  });
}

export function useSnapshotDetail(year: number | undefined, month: number | undefined) {
  return useQuery({
    queryKey: qk.snapshots.detail(year ?? 0, month ?? 0),
    queryFn: () => {
      if (year === undefined || month === undefined) throw new Error('A snapshot month and year are required.');
      return snapshotsApi.detail(year, month);
    },
    enabled: year !== undefined && month !== undefined,
  });
}
