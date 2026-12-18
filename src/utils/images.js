import { RuleError } from '@/store/db'

const bundled = import.meta.glob('../assets/images/{properties,users}/*.jpg', { eager: true, import: 'default', query: '?url' })
const byName = Object.fromEntries(Object.entries(bundled).map(([path, url]) => [path.split('/images/')[1], url]))

/** Demo photos are stored by name ("properties/p-1.jpg"); uploads are stored as data URLs. */
export const imageUrl = (image) => {
  if (!image) return ''
  return image.startsWith('data:image/') ? image : (byName[image] ?? '')
}

export const shrinkImage = async (file, maxSide) => {
  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new RuleError('This file is not an image the browser can read.')
  }
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const context = canvas.getContext('2d')
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', 0.8)
}
