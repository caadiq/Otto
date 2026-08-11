import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listApps, createApp, deleteApp } from '../api/apps.js'

export function useApps() {
  return useQuery({ queryKey: ['apps'], queryFn: listApps })
}

export function useCreateApp() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: createApp,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['apps'] }),
  })
}

export function useDeleteApp() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: deleteApp,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['apps'] }),
  })
}
