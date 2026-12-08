import { NavLink, useNavigate } from 'react-router'
import { useAdminAuth } from '../../contexts/useAdminAuth'

const navigationGroups = [
  {
    title: 'OVERVIEW',
    items: ['Dashboard'],
  },
  {
    title: 'CONTENT MANAGEMENT',
    items: [
      'Themes',
      'Devotionals',
      'Speakers & Flyers',
      'Service Schedules',
      'Sermons',
      'Gallery',
      'Announcements',
    ],
  },
  {
    title: 'WEBSITE MANAGEMENT',
    items: [
      'Homepage Settings',
      'Church Settings',
      'Church Documents',
      'Media Library',
    ],
  },
  {
    title: 'ACCOUNT',
    items: ['Profile', 'Security & Sessions'],
  },
]

function AdminSidebar() {
  const { logout } = useAdminAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    try {
      await logout()
    } finally {
      navigate('/admin/login', { replace: true })
    }
  }

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-white/10 bg-charcoal lg:min-h-screen lg:w-72 lg:border-b-0 lg:border-r">
      <div className="flex flex-col items-center border-b border-white/10 px-7 py-8 text-center">
        <div className="mb-4 h-20 w-20 overflow-hidden rounded-full border border-white/10 bg-charcoal shadow-lg">
          <img
            src="/images/jki-home-logo.jpg"
            alt="Logo JKI Home Church"
            className="h-full w-full rounded-full object-cover"
          />
        </div>

        <p className="font-heading text-lg font-extrabold tracking-wide text-warm-white">
          JKI Home Church
        </p>

        <p className="mt-3 text-[10px] font-bold tracking-[0.2em] text-gold">
          ADMINISTRATION
        </p>
      </div>

      <nav className="flex-1 space-y-7 overflow-y-auto px-5 py-7">
        {navigationGroups.map((group) => (
          <div key={group.title}>
            <p className="px-3 text-[10px] font-bold tracking-[0.18em] text-muted">
              {group.title}
            </p>

            <ul className="mt-3 space-y-1">
              {group.items.map((item) => (
                <li key={item}>
                  {item === 'Dashboard' ? (
                    <NavLink
                      to="/admin"
                      end
                      className={({ isActive }) =>
                        `block rounded-md px-3 py-2.5 text-sm transition ${
                          isActive
                            ? 'bg-gold/10 font-semibold text-gold'
                            : 'text-silver hover:bg-white/5 hover:text-warm-white'
                        }`
                      }
                    >
                      {item}
                    </NavLink>
                  ) : item === 'Themes' || item === 'Devotionals' ? (
                    <NavLink
                      to={item === 'Themes' ? '/admin/themes' : '/admin/devotionals'}
                      className={({ isActive }) =>
                        `block rounded-md px-3 py-2.5 text-sm transition ${
                          isActive
                            ? 'bg-gold/10 font-semibold text-gold'
                            : 'text-silver hover:bg-white/5 hover:text-warm-white'
                        }`
                      }
                    >
                      {item}
                    </NavLink>
                  ) : item === 'Speakers & Flyers' ? (
                    <NavLink
                      to="/admin/speaker-flyers"
                      className={({ isActive }) =>
                        `block rounded-md px-3 py-2.5 text-sm transition ${
                          isActive
                            ? 'bg-gold/10 font-semibold text-gold'
                            : 'text-silver hover:bg-white/5 hover:text-warm-white'
                        }`
                      }
                    >
                      {item}
                    </NavLink>
                  ) : item === 'Service Schedules' ? (
                    <NavLink
                      to="/admin/service-schedules"
                      className={({ isActive }) =>
                        `block rounded-md px-3 py-2.5 text-sm transition ${
                          isActive
                            ? 'bg-gold/10 font-semibold text-gold'
                            : 'text-silver hover:bg-white/5 hover:text-warm-white'
                        }`
                      }
                    >
                      {item}
                    </NavLink>
                  ) : item === 'Sermons' ? (
                    <NavLink
                      to="/admin/sermons"
                      className={({ isActive }) =>
                        `block rounded-md px-3 py-2.5 text-sm transition ${
                          isActive
                            ? 'bg-gold/10 font-semibold text-gold'
                            : 'text-silver hover:bg-white/5 hover:text-warm-white'
                        }`
                      }
                    >
                      {item}
                    </NavLink>
                  ) : item === 'Gallery' ? (
                    <NavLink
                      to="/admin/gallery"
                      className={({ isActive }) =>
                        `block rounded-md px-3 py-2.5 text-sm transition ${
                          isActive
                            ? 'bg-gold/10 font-semibold text-gold'
                            : 'text-silver hover:bg-white/5 hover:text-warm-white'
                        }`
                      }
                    >
                      {item}
                    </NavLink>
                  ) : item === 'Announcements' ? (
                    <NavLink
                      to="/admin/announcements"
                      className={({ isActive }) =>
                        `block rounded-md px-3 py-2.5 text-sm transition ${
                          isActive
                            ? 'bg-gold/10 font-semibold text-gold'
                            : 'text-silver hover:bg-white/5 hover:text-warm-white'
                        }`
                      }
                    >
                      {item}
                    </NavLink>
                  ) : item === 'Homepage Settings' ? (
                    <NavLink
                      to="/admin/homepage-settings"
                      className={({ isActive }) =>
                        `block rounded-md px-3 py-2.5 text-sm transition ${
                          isActive
                            ? 'bg-gold/10 font-semibold text-gold'
                            : 'text-silver hover:bg-white/5 hover:text-warm-white'
                        }`
                      }
                    >
                      {item}
                    </NavLink>
                  ) : item === 'Church Settings' ? (
                    <NavLink
                      to="/admin/church-settings"
                      className={({ isActive }) =>
                        `block rounded-md px-3 py-2.5 text-sm transition ${
                          isActive
                            ? 'bg-gold/10 font-semibold text-gold'
                            : 'text-silver hover:bg-white/5 hover:text-warm-white'
                        }`
                      }
                    >
                      {item}
                    </NavLink>
                  ) : item === 'Church Documents' ? (
                    <NavLink
                      to="/admin/church-documents"
                      className={({ isActive }) =>
                        `block rounded-md px-3 py-2.5 text-sm transition ${
                          isActive
                            ? 'bg-gold/10 font-semibold text-gold'
                            : 'text-silver hover:bg-white/5 hover:text-warm-white'
                        }`
                      }
                    >
                      {item}
                    </NavLink>
                  ) : item === 'Media Library' ? (
                    <NavLink
                      to="/admin/media-library"
                      className={({ isActive }) =>
                        `block rounded-md px-3 py-2.5 text-sm transition ${
                          isActive
                            ? 'bg-gold/10 font-semibold text-gold'
                            : 'text-silver hover:bg-white/5 hover:text-warm-white'
                        }`
                      }
                    >
                      {item}
                    </NavLink>
                  ) : item === 'Profile' ? (
                    <NavLink
                      to="/admin/profile"
                      className={({ isActive }) =>
                        `block rounded-md px-3 py-2.5 text-sm transition ${
                          isActive
                            ? 'bg-gold/10 font-semibold text-gold'
                            : 'text-silver hover:bg-white/5 hover:text-warm-white'
                        }`
                      }
                    >
                      {item}
                    </NavLink>
                  ) : item === 'Security & Sessions' ? (
                    <NavLink
                      to="/admin/security"
                      className={({ isActive }) =>
                        `block rounded-md px-3 py-2.5 text-sm transition ${
                          isActive
                            ? 'bg-gold/10 font-semibold text-gold'
                            : 'text-silver hover:bg-white/5 hover:text-warm-white'
                        }`
                      }
                    >
                      {item}
                    </NavLink>
                  ) : (
                    <span
                      className={`block rounded-md px-3 py-2.5 text-sm ${
                        item === 'Dashboard'
                          ? 'bg-gold/10 font-semibold text-gold'
                          : 'text-silver'
                      }`}
                    >
                      {item}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 px-7 py-5">
        <p className="text-xs text-muted">JKI Home Church</p>
        <p className="mt-1 text-[10px] tracking-wider text-silver">
          ADMIN PANEL
        </p>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-5 flex w-full items-center gap-2 rounded-md border border-white/10 px-3 py-2.5 text-left text-sm text-silver transition hover:border-red-400/30 hover:bg-red-400/10 hover:text-red-300"
        >
          <span aria-hidden="true">↪</span>
          Logout
        </button>
      </div>
    </aside>
  )
}

export default AdminSidebar
