import { BriefcaseBusiness, ChartNoAxesCombined } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navigation = [
  { label: 'Applications', to: '/applications', icon: BriefcaseBusiness },
  { label: 'Insights', to: '/insights', icon: ChartNoAxesCombined },
]

function Sidebar({ applicationCount }) {
  return (
    <aside className="sidebar">
      <NavLink className="brand" to="/insights" aria-label="ApplyTrack home">
        <span className="brand-mark"><BriefcaseBusiness size={18} strokeWidth={2} /></span>
        <span>ApplyTrack</span>
      </NavLink>
      <div className="workspace-switcher">
        <span className="workspace-avatar">MK</span>
        <span className="workspace-copy"><strong>Manoj Kapal</strong><small>Personal workspace</small></span>
      </div>
      <span className="nav-caption">WORKSPACE</span>
      <nav className="primary-nav" aria-label="Main navigation">
        {navigation.map(({ label, to, icon: Icon }) => (
          <NavLink
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            to={to}
            key={label}
          >
            <Icon size={18} strokeWidth={1.8} />
            <span>{label}</span>
            {label === 'Applications' && <span className="nav-count">{applicationCount}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">ApplyTrack <span>·</span> Application management</div>
    </aside>
  )
}

export default Sidebar
