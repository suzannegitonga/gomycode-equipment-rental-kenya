import { useState, useMemo } from 'react'
import { Search, SlidersHorizontal, Grid3X3, List, X } from 'lucide-react'
import { mockListings, mockListingsCategories } from '../types/mockData'
import ListingCard from '../components/ListingCard'
import Input from '../components/Input'
import Select from '../components/Select'
import Button from '../components/Button'
import { CardSkeleton } from '../components/SkeletonLoader'

type ViewMode = 'grid' | 'list'

const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
]

const conditionOptions = [
  { value: '', label: 'All Conditions' },
  { value: 'new', label: 'New' },
  { value: 'like-new', label: 'Like New' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
  { value: 'poor', label: 'Poor' },
]

export default function BrowsePage() {
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [condition, setCondition] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [priceMin, setPriceMin] = useState('')
  const [priceMax, setPriceMax] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [loading] = useState(false)

  const filteredListings = useMemo(() => {
    let items = [...mockListings]

    if (search) {
      const q = search.toLowerCase()
      items = items.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.description.toLowerCase().includes(q) ||
          l.location.toLowerCase().includes(q),
      )
    }

    if (category) {
      items = items.filter((l) => l.category === category)
    }

    if (condition) {
      items = items.filter((l) => l.condition === condition)
    }

    if (priceMin) {
      items = items.filter((l) => l.dailyRate >= Number(priceMin))
    }

    if (priceMax) {
      items = items.filter((l) => l.dailyRate <= Number(priceMax))
    }

    switch (sortBy) {
      case 'price-asc':
        items.sort((a, b) => a.dailyRate - b.dailyRate)
        break
      case 'price-desc':
        items.sort((a, b) => b.dailyRate - a.dailyRate)
        break
      case 'rating':
        items.sort((a, b) => b.averageRating - a.averageRating)
        break
      default:
        items.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
    }

    return items
  }, [search, category, condition, sortBy, priceMin, priceMax])

  const clearFilters = () => {
    setSearch('')
    setCategory('')
    setCondition('')
    setPriceMin('')
    setPriceMax('')
    setSortBy('newest')
  }

  const hasActiveFilters = search || category || condition || priceMin || priceMax

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Browse Equipment</h1>
        <p className="mt-1 text-gray-600">
          Find the perfect equipment for your next project
        </p>
      </div>

      {/* Search & View Toggle */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search equipment, category, or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant={showFilters ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </Button>

          <div className="flex rounded-lg border border-gray-300">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 ${viewMode === 'grid' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <Grid3X3 className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 ${viewMode === 'list' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="mb-6 rounded-lg border border-gray-200 bg-white p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Select
              label="Category"
              options={[
                { value: '', label: 'All Categories' },
                ...mockListingsCategories.map((c) => ({ value: c, label: c })),
              ]}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
            <Select
              label="Condition"
              options={conditionOptions}
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
            />
            <Input
              label="Min Price ($/day)"
              type="number"
              min="0"
              placeholder="0"
              value={priceMin}
              onChange={(e) => setPriceMin(e.target.value)}
            />
            <Input
              label="Max Price ($/day)"
              type="number"
              min="0"
              placeholder="1000"
              value={priceMax}
              onChange={(e) => setPriceMax(e.target.value)}
            />
            <Select
              label="Sort By"
              options={sortOptions}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            />
          </div>
          {hasActiveFilters && (
            <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">
              <span>{filteredListings.length} results</span>
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 text-indigo-600 hover:text-indigo-500"
              >
                <X className="h-3 w-3" />
                Clear all filters
              </button>
            </div>
          )}
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className={viewMode === 'grid' ? 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3' : 'space-y-4'}>
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-lg font-medium text-gray-900">No equipment found</p>
          <p className="mt-1 text-sm text-gray-500">
            Try adjusting your search or filters
          </p>
          <Button variant="outline" className="mt-4" onClick={clearFilters}>
            Clear Filters
          </Button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredListings.map((item) => (
            <ListingCard key={item._id} equipment={item} />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredListings.map((item) => (
            <ListingCard key={item._id} equipment={item} />
          ))}
        </div>
      )}
    </div>
  )
}
