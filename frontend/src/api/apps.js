import { client } from './client.js'

export async function listApps() {
  const { data } = await client.get('/apps')
  return data
}

// 멀티파트로 생성(아이콘 이미지 파일 선택 가능)
export async function createApp({ appId, name, packageId, icon }) {
  const form = new FormData()
  form.append('appId', appId)
  form.append('name', name)
  form.append('packageId', packageId)
  if (icon) form.append('icon', icon, 'icon.png')
  const { data } = await client.post('/apps', form)
  return data
}

export async function updateApp(appId, payload) {
  const { data } = await client.patch(`/apps/${appId}`, payload)
  return data
}

export async function deleteApp(appId) {
  await client.delete(`/apps/${appId}`)
}
