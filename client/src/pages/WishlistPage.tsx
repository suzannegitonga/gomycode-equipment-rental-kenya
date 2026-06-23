import { Link } from 'react-router-dom'
import { Heart, ArrowLeft, Trash2 } from 'lucide-react'
import { useWishlistStore } from '../store/wishlistStore'
import Button from '../components/Button'
import Card from '../components/Card'

export default function WishlistPage() {
  const { items, removeItem, clearAll } = useWishlistStore()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Wishlist</h1>
          <p className="mt-1 text-sm text-gray-500">
            {items.length} {items.length === 1 ? 'item' : 'items'} saved
          </p>
        </div>
        {items.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearAll}>
            <Trash2 className="mr-1 h-4 w-4" />
            Clear all
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <Card className="py-16 text-center">
          <Heart className="mx-auto h-12 w-12 text-gray-300" />
          <h2 className="mt-4 text-lg font-semibold text-gray-900">Your wishlist is empty</h2>
          <p className="mt-1 text-sm text-gray-500">
            Start browsing and save equipment you're interested in
          </p>
          <Link to="/listings">
            <Button variant="outline" className="mt-4">
              <ArrowLeft className="mr-1 h-4 w-4" />
              Browse Equipment
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Link
              key={item._id}
              to={`/listings/${item._id}`}
              className="group overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                <img
                  src={item.images[0]}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                />
                <button
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    removeItem(item._id)
                  }}
                  className="absolute right-2 top-2 rounded-full bg-white/80 p-1.5 text-red-500 hover:bg-white"
                >
                  <Heart className="h-4 w-4 fill-current" />
                </button>
              </div>
              <div className="p-4">
                <h3 className="text-sm font-semibold text-gray-900">{item.title}</h3>
                <p className="mt-1 text-xs text-gray-500">{item.location}</p>
                <p className="mt-2 text-lg font-bold text-indigo-600">
                  ${item.dailyRate}
                  <span className="text-xs font-normal text-gray-500"> /day</span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
