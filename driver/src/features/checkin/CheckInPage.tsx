import { PageHeader } from '../../components/layout/PageHeader'
export function CheckInPage() {
  return <><PageHeader eyebrow="PARKING SESSION" title="Check-in / Check-out" subtitle="Manage today's parking session." /><div className="empty-state"><h2>Ready to check in</h2><p>No active check-in flow is available in this Phase 1 build.</p></div></>
}
