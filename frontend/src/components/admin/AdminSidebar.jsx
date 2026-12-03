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
      <div className="border-b border-white/10 px-7 py-7">
        <p className="font-heading text-xl font-extrabold tracking-[0.12em] text-warm-white">
          JKI
        </p>
        <p className="mt-1 text-xs font-semibold tracking-widest text-gold">
          HOME CHURCH
        </p>
        <p className="mt-5 text-[10px] font-bold tracking-[0.2em] text-silver">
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
