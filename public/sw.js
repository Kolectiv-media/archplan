// Notificări și numărul de pe iconiță. Nu păstrează pagini în memorie, deci aplicația e mereu la zi.
const NR = '/__necitite'
const citeste = async () => { const r = await (await caches.open('stare')).match(NR); return r ? +(await r.text()) || 0 : 0 }
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
self.addEventListener('push', e => e.waitUntil((async () => {
  let d = {}; try { d = e.data.json() } catch { /* fără conținut */ }
  const ferestre = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
  const vede = ferestre.some(c => c.visibilityState === 'visible' && c.focused)
  if (!vede) { const n = await citeste() + 1; await (await caches.open('stare')).put(NR, new Response(String(n))); await self.navigator.setAppBadge?.(n).catch(() => {}) }
  // Safari cere ca fiecare notificare primită să fie afișată
  if (vede && !/iPhone|iPad|Macintosh.*Safari\/(?!.*Chrome)/.test(self.navigator.userAgent)) return
  await self.registration.showNotification(d.t || 'ArchPlan', { body: d.b || 'Ai un mesaj nou', icon: '/logo192.png', badge: '/insigna.png', tag: d.pid || 'archplan', renotify: true, data: { pid: d.pid || '' } })
})()))
self.addEventListener('notificationclick', e => {
  e.notification.close(); const pid = e.notification.data?.pid || ''
  e.waitUntil((async () => {
    const c = (await self.clients.matchAll({ type: 'window' })).find(x => !new URL(x.url).pathname.match(/^\/[oc]\//))
    if (c) { c.postMessage({ mesaje: pid }); return c.focus() }
    return self.clients.openWindow('/?mesaje=' + encodeURIComponent(pid))
  })())
})
