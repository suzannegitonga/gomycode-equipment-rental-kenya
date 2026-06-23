import { useParams, useNavigate } from 'react-router-dom'
import { useUIStore } from '../store/uiStore'
import { mockListings } from '../types/mockData'
import CreateListingPage from './CreateListingPage'

export default function EditListingPage() {
  const { id } = useParams<{ id: string }>()
  const { addToast } = useUIStore()
  const navigate = useNavigate()

  const listing = mockListings.find((l) => l._id === id)

  if (!listing) {
    addToast('error', 'Listing not found')
    navigate('/owner/listings')
    return null
  }

  return <CreateListingPage />
}
