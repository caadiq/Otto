import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listReleases, uploadRelease, deleteRelease } from '../api/releases.js'

export function useReleases(appId) {
  return useQuery({
    queryKey: ['releases', appId],
    queryFn: () => listReleases(appId),
    enabled: !!appId,
  })
}

export function useUploadRelease(appId) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ apk, changelog, mandatory, onProgress }) =>
      uploadRelease(appId, { apk, changelog, mandatory }, onProgress),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['releases', appId] }),
  })
}

export function useDeleteRelease(appId) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (versionCode) => deleteRelease(appId, versionCode),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['releases', appId] }),
  })
}
