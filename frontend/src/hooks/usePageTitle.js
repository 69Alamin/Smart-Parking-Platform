import { useEffect } from 'react'

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ParkFlow` : 'ParkFlow – Smart Parking Platform'
  }, [title])
}
