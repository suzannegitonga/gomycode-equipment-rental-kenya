import { useState } from 'react'
import Button from './Button'
import StarRating from './StarRating'

interface ReviewFormProps {
  onSubmit: (rating: number, comment: string) => void
  loading?: boolean
}

export default function ReviewForm({ onSubmit, loading }: ReviewFormProps) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (rating === 0) return
    onSubmit(rating, comment)
    setRating(0)
    setComment('')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Your Rating</label>
        <StarRating rating={rating} onRatingChange={setRating} size="w-7 h-7" />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Your Review
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={4}
          placeholder="Share your experience with this equipment... (min 10 characters)"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </div>

      <Button type="submit" disabled={rating === 0 || comment.length < 10} loading={loading}>
        Submit Review
      </Button>
    </form>
  )
}
