import { imageUrl } from '@/utils/images'

const Avatar = ({ image, name, size = 36 }) => {
  const url = imageUrl(image)
  if (url) return <img src={url} alt="" width={size} height={size} className="rounded-circle object-fit-cover flex-shrink-0" />
  const initials = name
    .split(/\s+/)
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
  return (
    <span
      className="avatar-initials rounded-circle bg-primary-subtle text-primary-emphasis"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      aria-hidden>
      {initials}
    </span>
  )
}
export default Avatar
