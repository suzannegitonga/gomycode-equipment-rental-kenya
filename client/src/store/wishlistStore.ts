import { create } from 'zustand'
import type { IEquipment } from '../types'

interface WishlistState {
  items: IEquipment[]
  toggleItem: (equipment: IEquipment) => void
  isInWishlist: (id: string) => boolean
  removeItem: (id: string) => void
  clearAll: () => void
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: [],
  toggleItem: (equipment) => {
    const exists = get().items.find((i) => i._id === equipment._id)
    if (exists) {
      set((state) => ({
        items: state.items.filter((i) => i._id !== equipment._id),
      }))
    } else {
      set((state) => ({
        items: [...state.items, equipment],
      }))
    }
  },
  isInWishlist: (id) => {
    return get().items.some((i) => i._id === id)
  },
  removeItem: (id) => {
    set((state) => ({
      items: state.items.filter((i) => i._id !== id),
    }))
  },
  clearAll: () => set({ items: [] }),
}))
