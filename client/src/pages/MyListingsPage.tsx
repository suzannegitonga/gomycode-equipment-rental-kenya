import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Package, MapPin, PlusCircle, Edit3, Trash2 } from 'lucide-react'
import { getMyListings, deleteEquipment } from '../services/equipmentService'
import type { IEquipment } from '../types'
import Card from '../components/Card'
import Badge from '../components/Badge'
import Button from '../components/Button'
import { CardSkeleton } from '../components/SkeletonLoader'

export default function MyListingsPage() {
  const navigate = useNavigate()
  const [listings, setListings] = useState<IEquipment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    console.log('=== MY LISTINGS PAGE ===')
    setLoading(true)
    setError('')
    getMyListings()
      .then((res) => {
        console.log('My listings response:', res)
        setListings(res.data ?? [])
      })
      .catch((err) => {
        console.error('Failed to load my listings:', err)
        setError('Failed to load your listings')
      })
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return
    try {
      await deleteEquipment(id)
      setListings((prev) => prev.filter((l) => l._id !== id))
    } catch (err) {
      console.error('Failed to delete listing:', err)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    )
  }

  if (error) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-medium text-gray-900">{error}</p>
        <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Listings</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your equipment listings</p>
        </div>
        <Button onClick={() => navigate('/owner/listings/new')}>
          <PlusCircle className="mr-1 h-4 w-4" />
          Add Listing
        </Button>
      </div>

      {listings.length === 0 ? (
        <Card>
          <div className="flex flex-col items-center py-12">
            <Package className="mb-3 h-12 w-12 text-gray-300" />
            <p className="text-lg font-medium text-gray-900">No listings yet</p>
            <p className="mt-1 text-sm text-gray-500">Create your first listing to start renting equipment</p>
            <Button className="mt-4" onClick={() => navigate('/owner/listings/new')}>
              <PlusCircle className="mr-1 h-4 w-4" />
              Create Listing
            </Button>
          </div>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs font-medium text-gray-500 uppercase">
                  <th className="pb-3 pr-4">Equipment</th>
                  <th className="pb-3 pr-4">Price</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 pr-4">Rentals</th>
                  <th className="pb-3 pr-4">Rating</th>
                  <th className="pb-3 pr-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {listings.map((l) => (
                  <tr key={l._id} className="border-b last:border-0">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={l.images[0] || ''}
                          alt=""
                          className="h-10 w-10 rounded object-cover"
                        />
                        <div>
                          <Link
                            to={`/listings/${l._id}`}
                            className="font-medium text-gray-900 hover:text-indigo-600"
                          >
                            {l.title}
                          </Link>
                          <p className="flex items-center gap-1 text-xs text-gray-500">
                            <MapPin className="h-3 w-3" />
                            {l.location}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4">${l.dailyRate}/day</td>
                    <td className="py-3 pr-4">
                      <Badge variant={l.isAvailable ? 'success' : 'danger'} size="sm">
                        {l.isAvailable ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4">{l.reviewCount}</td>
                    <td className="py-3 pr-4">{l.averageRating.toFixed(1)}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/owner/listings/${l._id}/edit`)}
                          className="rounded p-1.5 text-indigo-600 hover:bg-indigo-50"
                          title="Edit"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(l._id)}
                          className="rounded p-1.5 text-red-500 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
