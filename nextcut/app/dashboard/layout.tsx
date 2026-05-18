import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { UserButton } from '@clerk/nextjs'
import { SidebarNav } from './_components/sidebar-nav'
import { QueryProvider } from './_components/query-provider'
import { Logo } from '@/components/ui/logo'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await currentUser()
  if (!user) redirect('/sign-in')

  return (
    <div className="dashboard-shell">
      {/* ── Sidebar ─────────────────────────────────────────── */}
      <aside className="dashboard-sidebar">
        {/* Logo */}
        <div className="sidebar-logo">
          <Logo size="sm" bg={false} style={{ height: '50px', width: 'auto' }} />
        </div>

        {/* Separador */}
        <div className="sidebar-divider" />

        {/* Navegación */}
        <SidebarNav />

        {/* Usuario en la parte inferior */}
        <div className="sidebar-user">
          <div className="sidebar-divider" />
          <div className="sidebar-user-row">
            <UserButton
              appearance={{
                elements: {
                  avatarBox: 'sidebar-avatar',
                },
              }}
            />
            <div className="sidebar-user-info">
              <p className="sidebar-user-name">
                {user.firstName ?? 'Administrador'}
              </p>
              <p className="sidebar-user-email">
                {user.emailAddresses[0]?.emailAddress ?? ''}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Contenido principal ──────────────────────────────── */}
      <main className="dashboard-main">
        <QueryProvider>
          {children}
        </QueryProvider>
      </main>

      <style>{`
        /* Shell */
        .dashboard-shell {
          display: flex;
          min-height: 100vh;
          background: #060609;
          font-family: var(--font-manrope, sans-serif);
        }

        /* Sidebar */
        .dashboard-sidebar {
          width: 240px;
          min-height: 100vh;
          background: #0a0a12;
          border-right: 1px solid rgba(219, 183, 101, 0.1);
          display: flex;
          flex-direction: column;
          padding: 24px 0;
          position: sticky;
          top: 0;
          height: 100vh;
          flex-shrink: 0;
        }

        /* Logo */
        .sidebar-logo {
          padding: 0 20px 20px;
          overflow: hidden;
        }

        /* Divider */
        .sidebar-divider {
          height: 1px;
          background: rgba(219, 183, 101, 0.1);
          margin: 0 20px 16px;
        }

        /* Nav */
        .sidebar-nav {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding: 0 12px;
        }
        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 9px 12px;
          border-radius: 8px;
          color: rgba(253, 252, 249, 0.5);
          font-size: 13.5px;
          font-weight: 500;
          text-decoration: none;
          transition: background 0.15s, color 0.15s;
        }
        .sidebar-link:hover {
          background: rgba(219, 183, 101, 0.08);
          color: #dbb765;
        }
        .sidebar-link--active {
          background: rgba(219, 183, 101, 0.12);
          color: #dbb765;
          font-weight: 600;
        }
        .sidebar-link--active:hover {
          background: rgba(219, 183, 101, 0.15);
        }

        /* Usuario */
        .sidebar-user {
          padding: 0;
        }
        .sidebar-user-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 20px;
        }
        .sidebar-avatar {
          width: 30px !important;
          height: 30px !important;
        }
        .sidebar-user-info {
          min-width: 0;
          flex: 1;
        }
        .sidebar-user-name {
          font-size: 12.5px;
          font-weight: 600;
          color: rgba(253, 252, 249, 0.8);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .sidebar-user-email {
          font-size: 10.5px;
          color: rgba(253, 252, 249, 0.3);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* Main content */
        .dashboard-main {
          flex: 1;
          min-width: 0;
          padding: 32px 36px;
          overflow-y: auto;
        }
      `}</style>
    </div>
  )
}
