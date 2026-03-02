import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  return (
    <div style={{ padding: '32px', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>
        ⭐ ReviewKit Dashboard
      </h1>
      <p style={{ color: '#64748b' }}>Welcome, {session.user.name ?? session.user.email}</p>
    </div>
  )
}
