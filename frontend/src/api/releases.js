import { client } from './client.js'

export async function listReleases(appId) {
  const { data } = await client.get(`/apps/${appId}/releases`)
  return data
}

// APK 멀티파트 업로드. onProgress(0~1)로 진행률 콜백.
export async function uploadRelease(appId, { apk, changelog, mandatory }, onProgress) {
  const form = new FormData()
  form.append('apk', apk)
  if (changelog) form.append('changelog', changelog)
  form.append('mandatory', mandatory ? 'true' : 'false')

  const { data } = await client.post(`/apps/${appId}/releases`, form, {
    onUploadProgress: (e) => {
      if (onProgress && e.total) onProgress(e.loaded / e.total)
    },
  })
  return data
}

export async function deleteRelease(appId, versionCode) {
  await client.delete(`/apps/${appId}/releases/${versionCode}`)
}

// 릴리스 APK 다운로드용 서명 URL 발급(관리 UI)
export async function getReleaseDownloadUrl(appId, versionCode) {
  const { data } = await client.get(`/apps/${appId}/releases/${versionCode}/download-url`)
  return data.url
}
