import { PageHeader } from '../../components/layout/PageHeader'
export function PaymentsPage() {
  return <><PageHeader eyebrow="BILLING" title="Payments & Receipts" subtitle="View payments and download receipts." /><div className="empty-state"><h2>No payment summary yet</h2><p>Payment tools will be added in Phase 5.</p></div></>
}
