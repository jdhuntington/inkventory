import { Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { SidebarLayout } from '../catalyst/sidebar-layout'
import {
  Sidebar, SidebarHeader, SidebarBody, SidebarFooter,
  SidebarSection, SidebarItem, SidebarLabel, SidebarHeading, SidebarSpacer,
} from '../catalyst/sidebar'
import QuickCapture from './QuickCapture'

const collectionLinks = [
  { to: '/pens', label: 'Pens', icon: PenIcon },
  { to: '/inks', label: 'Inks', icon: InkIcon },
  { to: '/papers', label: 'Papers', icon: PaperIcon },
]

const activityLinks = [
  { to: '/inked', label: 'Currently Inked', icon: ActiveIcon },
  { to: '/fills', label: 'Fill History', icon: HistoryIcon },
  { to: '/writing-samples', label: 'Writing Samples', icon: SampleIcon },
]

export default function Layout() {
  const { isAuthenticated, logout } = useAuth()
  const location = useLocation()

  const isCurrent = (path: string) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  const sidebar = (
    <Sidebar>
      <SidebarHeader>
        <SidebarItem href="/" current={isCurrent('/')}>
          <span className="text-lg font-bold tracking-tight">Inkventory</span>
        </SidebarItem>
      </SidebarHeader>

      <SidebarBody>
        <SidebarSection>
          <SidebarHeading>Collection</SidebarHeading>
          {collectionLinks.map(link => (
            <SidebarItem key={link.to} href={link.to} current={isCurrent(link.to)}>
              <link.icon />
              <SidebarLabel>{link.label}</SidebarLabel>
            </SidebarItem>
          ))}
        </SidebarSection>

        <SidebarSection>
          <SidebarHeading>Activity</SidebarHeading>
          {activityLinks.map(link => (
            <SidebarItem key={link.to} href={link.to} current={isCurrent(link.to)}>
              <link.icon />
              <SidebarLabel>{link.label}</SidebarLabel>
            </SidebarItem>
          ))}
        </SidebarSection>

        <SidebarSpacer />
      </SidebarBody>

      <SidebarFooter>
        <SidebarSection>
          {isAuthenticated ? (
            <SidebarItem onClick={logout}>
              <LogoutIcon />
              <SidebarLabel>Logout</SidebarLabel>
            </SidebarItem>
          ) : (
            <SidebarItem href="/login">
              <LoginIcon />
              <SidebarLabel>Login</SidebarLabel>
            </SidebarItem>
          )}
        </SidebarSection>
      </SidebarFooter>
    </Sidebar>
  )

  const navbar = (
    <div className="flex flex-1 items-center justify-end gap-4 py-2.5">
      <span className="text-sm font-semibold text-zinc-950">Inkventory</span>
    </div>
  )

  return (
    <>
      <SidebarLayout navbar={navbar} sidebar={sidebar}>
        <Outlet />
      </SidebarLayout>
      <QuickCapture />
    </>
  )
}

// --- Sidebar Icons (16x16, clean line style) ---

function PenIcon() {
  return (
    <svg data-slot="icon" className="size-5 shrink-0 fill-zinc-500" viewBox="0 0 20 20" fill="currentColor">
      <path d="M2.695 14.763l-1.262 3.154a.5.5 0 00.65.65l3.155-1.262a4 4 0 001.343-.885L17.5 5.5a2.121 2.121 0 00-3-3L3.58 13.42a4 4 0 00-.885 1.343z" />
    </svg>
  )
}

function InkIcon() {
  return (
    <svg data-slot="icon" className="size-5 shrink-0 fill-zinc-500" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M10 2a.75.75 0 01.75.75v.258a33.186 33.186 0 016.668.83.75.75 0 01-.336 1.461 31.28 31.28 0 00-1.103-.232l1.702 7.545a.75.75 0 01-.387.832A4.981 4.981 0 0115 14c-.825 0-1.606-.2-2.294-.556a.75.75 0 01-.387-.832l1.77-7.849a31.743 31.743 0 00-3.339-.254v11.505a20.01 20.01 0 013.078.235.75.75 0 11-.218 1.487 18.64 18.64 0 00-5.22 0 .75.75 0 11-.218-1.487 20.012 20.012 0 013.078-.235V4.51a31.743 31.743 0 00-3.339.254l1.77 7.849a.75.75 0 01-.387.832A4.981 4.981 0 015 14c-.825 0-1.606-.2-2.294-.556a.75.75 0 01-.387-.832l1.702-7.545c-.372.07-.74.148-1.103.232a.75.75 0 01-.336-1.462 33.186 33.186 0 016.668-.829V2.75A.75.75 0 0110 2zM5 12.662l1.342-5.948A28.372 28.372 0 005 7.124a28.372 28.372 0 00-1.342.59L5 12.663zm10 0l1.342-5.948a28.372 28.372 0 00-1.342-.59 28.372 28.372 0 00-1.342.59L15 12.663z" clipRule="evenodd" />
    </svg>
  )
}

function PaperIcon() {
  return (
    <svg data-slot="icon" className="size-5 shrink-0 fill-zinc-500" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M4.5 2A1.5 1.5 0 003 3.5v13A1.5 1.5 0 004.5 18h11a1.5 1.5 0 001.5-1.5V7.621a1.5 1.5 0 00-.44-1.06l-4.12-4.122A1.5 1.5 0 0011.378 2H4.5zm2.25 8.5a.75.75 0 000 1.5h6.5a.75.75 0 000-1.5h-6.5zm0 3a.75.75 0 000 1.5h6.5a.75.75 0 000-1.5h-6.5z" clipRule="evenodd" />
    </svg>
  )
}

function ActiveIcon() {
  return (
    <svg data-slot="icon" className="size-5 shrink-0 fill-zinc-500" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
    </svg>
  )
}

function HistoryIcon() {
  return (
    <svg data-slot="icon" className="size-5 shrink-0 fill-zinc-500" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z" clipRule="evenodd" />
    </svg>
  )
}

function SampleIcon() {
  return (
    <svg data-slot="icon" className="size-5 shrink-0 fill-zinc-500" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M1 5.25A2.25 2.25 0 013.25 3h13.5A2.25 2.25 0 0119 5.25v9.5A2.25 2.25 0 0116.75 17H3.25A2.25 2.25 0 011 14.75v-9.5zm1.5 5.81v3.69c0 .414.336.75.75.75h13.5a.75.75 0 00.75-.75v-2.69l-2.22-2.219a.75.75 0 00-1.06 0l-1.91 1.909-4.97-4.969a.75.75 0 00-1.06 0L2.5 11.06zm12.22-4.81a1.25 1.25 0 112.5 0 1.25 1.25 0 01-2.5 0z" clipRule="evenodd" />
    </svg>
  )
}

function LogoutIcon() {
  return (
    <svg data-slot="icon" className="size-5 shrink-0 fill-zinc-500" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M3 4.25A2.25 2.25 0 015.25 2h5.5A2.25 2.25 0 0113 4.25v2a.75.75 0 01-1.5 0v-2a.75.75 0 00-.75-.75h-5.5a.75.75 0 00-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 00.75-.75v-2a.75.75 0 011.5 0v2A2.25 2.25 0 0110.75 18h-5.5A2.25 2.25 0 013 15.75V4.25z" clipRule="evenodd" />
      <path fillRule="evenodd" d="M6 10a.75.75 0 01.75-.75h9.546l-1.048-.943a.75.75 0 111.004-1.114l2.5 2.25a.75.75 0 010 1.114l-2.5 2.25a.75.75 0 11-1.004-1.114l1.048-.943H6.75A.75.75 0 016 10z" clipRule="evenodd" />
    </svg>
  )
}

function LoginIcon() {
  return (
    <svg data-slot="icon" className="size-5 shrink-0 fill-zinc-500" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M3 4.25A2.25 2.25 0 015.25 2h5.5A2.25 2.25 0 0113 4.25v2a.75.75 0 01-1.5 0v-2a.75.75 0 00-.75-.75h-5.5a.75.75 0 00-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 00.75-.75v-2a.75.75 0 011.5 0v2A2.25 2.25 0 0110.75 18h-5.5A2.25 2.25 0 013 15.75V4.25z" clipRule="evenodd" />
      <path fillRule="evenodd" d="M19 10a.75.75 0 00-.75-.75H8.704l1.048-.943a.75.75 0 10-1.004-1.114l-2.5 2.25a.75.75 0 000 1.114l2.5 2.25a.75.75 0 101.004-1.114l-1.048-.943h9.546A.75.75 0 0019 10z" clipRule="evenodd" />
    </svg>
  )
}
