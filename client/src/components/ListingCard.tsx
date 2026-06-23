import { Link } from 'react-router-dom'
import { MapPin, Star, Heart } from 'lucide-react'
import type { IEquipment } from '../types'
import { useWishlistStore } from '../store/wishlistStore'
import Badge from './Badge'

interface ListingCardProps {
  equipment: IEquipment
}

const conditionColor = {
  'new': 'success',
  'like-new': 'success',
  'good': 'info',
  'fair': 'warning',
  'poor': 'danger',
} as const

export default function ListingCard({ equipment }: ListingCardProps) {
  const { toggleItem, isInWishlist } = useWishlistStore()
  const liked = isInWishlist(equipment._id)

  return (
    <Link to={`/listings/${equipment._id}`}>
      <div className="group overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md">
        <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
          <img
            src={equipment.images[0]}
            alt={equipment.title}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
          <button
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              toggleItem(equipment)
            }}
            className={`absolute right-2 top-2 rounded-full p-1.5 transition-colors ${
              liked
                ? 'bg-red-50 text-red-500'
                : 'bg-white/80 text-gray-600 hover:bg-white hover:text-red-500'
            }`}
          >
            <Heart className={`h-4 w-4 ${liked ? 'fill-current' : ''}`} />
          </button>
          {!equipment.isAvailable && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
              <Badge variant="danger" size="md">Unavailable</Badge>
            </div>
          )}
        </div>

        <div className="p-4">
          <div className="mb-1 flex items-center justify-between">
            <Badge variant={conditionColor[equipment.condition]} size="sm">
              {equipment.condition}
            </Badge>
            <div className="flex items-center gap-1 text-sm text-yellow-500">
              <Star className="h-3.5 w-3.5 fill-current" />
              <span className="font-medium text-gray-700">{equipment.averageRating.toFixed(1)}</span>
              <span className="text-gray-400">({equipment.reviewCount})</span>
            </div>
          </div>

          <h3 className="mt-2 text-sm font-semibold text-gray-900 line-clamp-1">
            {equipment.title}
          </h3>

          <div className="mt-1 flex items-center gap-1 text-xs text-gray-500">
            <MapPin className="h-3 w-3" />
            {equipment.location}
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div>
              <span className="text-lg font-bold text-indigo-600">${equipment.dailyRate}</span>
              <span className="text-xs text-gray-500"> /day</span>
            </div>
            {equipment.weeklyRate && (
              <span className="text-xs text-gray-500">
                ${equipment.weeklyRate}/week
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
