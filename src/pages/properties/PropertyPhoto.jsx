import Icon from '@/components/ui/Icon'
import { imageUrl } from '@/utils/images'

const PropertyPhoto = ({ property, className = '' }) => {
  const url = imageUrl(property.image)
  if (url) return <img src={url} alt={property.name} loading="lazy" className={`object-fit-cover ${className}`} />
  return (
    <span className={`bg-light text-muted flex-centered ${className}`}>
      <Icon name="ri:home-4-line" size={24} />
    </span>
  )
}
export default PropertyPhoto
