// Codul pentru zona financiară: doar amprenta lui se păstrează în cont, aceeași pe telefon și pe calculator
import { getUserProfile, saveUserProfile } from './db.js'

const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')
const amprenta = async (pin, sare) => {
  const e = new TextEncoder()
  const k = await crypto.subtle.importKey('raw', e.encode(pin), 'PBKDF2', false, ['deriveBits'])
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode(sare), iterations: 200000 }, k, 256))
}
export const citestePin = async uid => (await getUserProfile(uid)).pin || null
export const verificaPin = async (rec, pin) => (await amprenta(pin, rec.s)) === rec.h
export const punePin = async (uid, pin) => {
  const s = hex(crypto.getRandomValues(new Uint8Array(16)))
  await saveUserProfile(uid, { pin: { s, h: await amprenta(pin, s) } })
}
