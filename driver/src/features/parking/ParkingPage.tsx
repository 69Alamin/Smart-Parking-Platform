import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../../components/layout/PageHeader'
import { http } from '../../lib/http'
import type { Location } from '../../mocks/db'

export function ParkingPage() {
  const query = useQuery({ queryKey: ['locations'], queryFn: () => http<Location[]>('/api/v1/locations') })
  return (
    <>
      <PageHeader eyebrow="EXPLORE" title="Find Parking" subtitle="Search nearby parking locations in Dhaka." />
      {query.isLoading ? <div className="skeleton-grid">{[1,2,3].map((n) => <div className="skeleton-card" key={n} />)}</div> : null}
      {query.isError ? <div className="error-state"><h2>Could not load parking locations</h2><button className="secondary-button" onClick={() => query.refetch()}>Retry</button></div> : null}
      {query.data ? (
        <section className="location-grid">
          {query.data.map((location) => (
            <article className="location-card" key={location.id}>
              <img src={location.imageUrl} alt="" />
              <span className="live-chip">{location.freeSpaces} spaces</span>
              <div className="location-body">
                <h2>{location.name}</h2>
                <p>{location.area} · {location.distanceKm} km</p>
                <div className="feature-tags">{location.features.slice(0, 3).map((feature) => <span key={feature}>{feature}</span>)}</div>
                <strong>৳{location.hourlyRate}/hour</strong>
              </div>
            </article>
          ))}
        </section>
      ) : null}
    </>
  )
}
