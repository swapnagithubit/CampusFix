'use client'

import { useMemo, useState } from 'react'
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  Filter,
  Home,
  LifeBuoy,
  MapPin,
  Menu,
  Plus,
  Search,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react'

type Status = 'In progress' | 'Awaiting review' | 'Resolved' | 'Submitted'
type Report = {
  id: string
  title: string
  category: string
  place: string
  status: Status
  date: string
  initials: string
  color: 'sage' | 'blue' | 'gold' | 'mint'
  description: string
}

const starterReports: Report[] = [
  { id: 'CF-2048', title: 'Study room lights flickering', category: 'Electrical', place: 'Alden Library · 2nd floor', status: 'In progress', date: 'Today, 10:42 AM', initials: 'AL', color: 'sage', description: 'The lights above the east study tables keep flickering. It has been happening since yesterday afternoon.' },
  { id: 'CF-2043', title: 'Water fountain needs attention', category: 'Plumbing', place: 'North Hall · Lobby', status: 'Awaiting review', date: 'Yesterday, 4:18 PM', initials: 'NH', color: 'blue', description: 'The fountain near the main entrance has low pressure and the basin is draining slowly.' },
  { id: 'CF-2031', title: 'Heating in lecture hall', category: 'Climate', place: 'Wright Hall · Room 108', status: 'Resolved', date: 'May 18, 9:07 AM', initials: 'WH', color: 'gold', description: 'The room was unusually cold during morning lectures.' },
  { id: 'CF-2025', title: 'Loose desk in the common area', category: 'Furniture', place: 'Cedar Commons · Ground floor', status: 'Submitted', date: 'May 16, 2:31 PM', initials: 'CC', color: 'mint', description: 'One of the desks by the windows has a loose leg and wobbles.' },
]

const navItems = [
  { name: 'Overview', icon: Home },
  { name: 'My reports', icon: Wrench },
  { name: 'Campus updates', icon: Bell },
]
const statusOptions = ['All reports', 'In progress', 'Awaiting review', 'Resolved', 'Submitted']

function StatusPill({ status }: { status: Status }) {
  return <span className={`status-pill status-${status.toLowerCase().replaceAll(' ', '-')}`}><i />{status}</span>
}

function ReportModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: (report: Omit<Report, 'id' | 'date' | 'initials' | 'color' | 'status'>) => void }) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Facilities')
  const [place, setPlace] = useState('')
  const [description, setDescription] = useState('')
  const [submitted, setSubmitted] = useState(false)

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit({ title, category, place, description })
    setSubmitted(true)
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="report-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button className="icon-button modal-close" onClick={onClose} aria-label="Close report form"><X size={19} /></button>
        {submitted ? <div className="submitted-state"><div className="success-mark"><Check size={22} /></div><p className="eyebrow">REPORT RECEIVED</p><h2 id="modal-title">You&apos;ve got it.</h2><p>Your report is in the queue. We&apos;ll keep you posted as it moves forward.</p><button className="primary-button" onClick={onClose}>Back to overview <ArrowRight size={16} /></button></div> : <>
          <p className="eyebrow">HELP MAKE CAMPUS BETTER</p><h2 id="modal-title">Report an issue</h2><p className="modal-intro">A few details help our facilities team get to the right place, faster.</p>
          <form className="report-form" onSubmit={submit}>
            <label>What needs attention?<input autoFocus maxLength={100} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Broken light in study room" required /></label>
            <div className="form-pair"><label>Issue type<select value={category} onChange={(event) => setCategory(event.target.value)}><option>Facilities</option><option>Electrical</option><option>Plumbing</option><option>Cleaning</option><option>Wi-Fi & technology</option><option>Safety</option><option>Other</option></select></label><label>Building or area<input value={place} onChange={(event) => setPlace(event.target.value)} placeholder="Building, room, or area" required /></label></div>
            <label>Tell us a little more<textarea rows={4} maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What did you notice? Anything else we should know?" required /></label>
            <div className="form-footer"><span>Your name is shared with the facilities team.</span><button className="primary-button" type="submit">Submit report <ArrowRight size={16} /></button></div>
          </form>
        </>}
      </section>
    </div>
  )
}

export default function CampusFixDashboard() {
  const [activeNav, setActiveNav] = useState('Overview')
  const [filter, setFilter] = useState('All reports')
  const [query, setQuery] = useState('')
  const [reportModal, setReportModal] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [reports, setReports] = useState(starterReports)
  const [selectedReport, setSelectedReport] = useState<Report | null>(null)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [role, setRole] = useState<'Student' | 'Facilities'>('Student')

  const filteredReports = useMemo(() => reports.filter((report) => {
    const matchesStatus = filter === 'All reports' || report.status === filter
    const text = `${report.title} ${report.category} ${report.place} ${report.id}`.toLowerCase()
    return matchesStatus && text.includes(query.toLowerCase())
  }), [filter, query, reports])

  function addReport(data: Omit<Report, 'id' | 'date' | 'initials' | 'color' | 'status'>) {
    setReports((current) => [{ ...data, id: `CF-${2050 + current.length}`, date: 'Just now', initials: 'MC', color: 'sage', status: 'Submitted' }, ...current])
  }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
      <a className="brand" href="#overview" onClick={() => setActiveNav('Overview')}><span className="brand-mark"><Wrench size={18} strokeWidth={2.5} /></span><span>campusfix<span className="brand-period">.</span></span></a>
      <div className="workspace-switch"><div className="workspace-avatar">J</div><div className="workspace-copy"><strong>JNTUH-University</strong><span>Campus workspace</span></div><ChevronDown size={15} /></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav className="main-nav" aria-label="Main navigation">{navItems.map(({ name, icon: Icon }) => <button key={name} className={`nav-item ${activeNav === name ? 'nav-active' : ''}`} onClick={() => { setActiveNav(name); setMobileMenu(false) }}><Icon size={18} strokeWidth={1.8} /><span>{name}</span>{name === 'Campus updates' && <span className="nav-count">2</span>}</button>)}</nav>
      <button className="create-report-link" onClick={() => setReportModal(true)}><span><Plus size={17} /></span>New report</button>
      <div className="sidebar-spacer" />
      <div className="sidebar-help"><div className="help-icon"><LifeBuoy size={18} /></div><strong>Need a hand?</strong><p>We&apos;re here to help make things right.</p><button onClick={() => setActiveNav('Campus updates')}>Visit help center <ArrowRight size={14} /></button></div>
      <button className="profile-switch" onClick={() => setRole((current) => current === 'Student' ? 'Facilities' : 'Student')} aria-label="Switch between student and facilities views"><div className="profile-avatar">MC</div><div className="profile-copy"><strong>Morgan Chen</strong><span>{role} account</span></div><Settings2 size={17} /></button>
    </aside>

    <main className="main-area">
      <header className="topbar"><button className="mobile-menu-button icon-button" onClick={() => setMobileMenu((open) => !open)} aria-label="Toggle menu"><Menu size={20} /></button><div className="breadcrumbs"><span>JNTUH-University</span><span className="crumb-divider">/</span><strong>{activeNav}</strong></div><div className="topbar-actions"><button className="role-switch" onClick={() => setRole((current) => current === 'Student' ? 'Facilities' : 'Student')}><span className="role-dot" />{role} view <ChevronDown size={14} /></button><div className="notification-wrap"><button className={`icon-button notification-button ${showNotifications ? 'is-active' : ''}`} onClick={() => setShowNotifications((value) => !value)} aria-label="Notifications"><Bell size={18} /><i /></button>{showNotifications && <div className="notification-popover"><div className="popover-heading"><strong>Notifications</strong><span>2 new</span></div><div className="notification-item"><span className="notification-symbol"><CheckCircle2 size={16} /></span><div><strong>Report resolved</strong><p>Your heating request at Wright Hall is complete.</p><small>Yesterday</small></div></div><div className="notification-item"><span className="notification-symbol notification-symbol-lime"><Sparkles size={16} /></span><div><strong>Campus update</strong><p>Library study rooms reopen at 8am tomorrow.</p><small>2 days ago</small></div></div><button className="all-notifications" onClick={() => { setActiveNav('Campus updates'); setShowNotifications(false) }}>View all updates <ArrowRight size={14} /></button></div>}</div><div className="topbar-divider" /><button className="topbar-avatar" aria-label="Open profile">MC</button></div></header>

      <div className="content-wrap">
        <section className="welcome-row"><div><p className="eyebrow welcome-eyebrow">JNTUH CAMPUS <span /> STUDENT DASHBOARD</p><h1>{activeNav === 'Overview' ? 'Campus dashboard' : activeNav}</h1><p className="welcome-subtitle">{activeNav === 'Overview' ? 'A better campus starts with the little things.' : activeNav === 'My reports' ? 'Every report you make helps keep campus moving.' : 'The latest from around JNTUH-University.'}</p></div><button className="primary-button new-report-button" onClick={() => setReportModal(true)}><Plus size={18} />Report an issue</button></section>

        {activeNav === 'Campus updates' ? <section className="updates-panel"><div className="section-heading"><div><p className="eyebrow">AROUND CAMPUS</p><h2>Good things are happening.</h2></div></div>{[{ icon: CheckCircle2, title: 'Wright Hall heating is back on', text: 'The heating issue reported in room 108 has been resolved. Thanks for helping us spot it.', time: 'Yesterday · Facilities team', color: 'update-sage' }, { icon: Sparkles, title: 'Library study rooms reopen tomorrow', text: 'Our second-floor study rooms will be available again starting at 8:00 AM.', time: 'May 18 · Campus services', color: 'update-lime' }, { icon: Wrench, title: 'Water fountain maintenance scheduled', text: 'The North Hall lobby fountain is scheduled for service this afternoon.', time: 'May 17 · Facilities team', color: 'update-blue' }].map((item) => <article className="update-card" key={item.title}><span className={`update-icon ${item.color}`}><item.icon size={19} /></span><div><h3>{item.title}</h3><p>{item.text}</p><small>{item.time}</small></div><ArrowRight size={17} /></article>)}</section> : <>
          <section className="hero-card"><div className="hero-content"><div className="hero-kicker"><span className="hero-kicker-dot" /> YOUR CAMPUS, CARED FOR</div><h2>Small fixes.<br /><span>Big difference.</span></h2><p>See something that could be better? Let us know. Your campus team is ready to help.</p><button className="hero-button" onClick={() => setReportModal(true)}>Tell us about it <ArrowRight size={16} /></button><div className="hero-footnote"><span className="avatar-stack"><i>JD</i><i>AL</i><i>MK</i></span><span>Joining <strong>1,284 students</strong> making a difference</span></div></div><div className="hero-illustration" aria-hidden="true"><div className="sun-disc"/><div className="campus-building building-back"><div className="building-windows" /></div><div className="campus-building building-front"><div className="building-roof"/><div className="building-windows"><i/><i/><i/><i/><i/><i/><i/><i/></div><div className="building-door"/></div><div className="campus-tree tree-one"><i/><span/></div><div className="campus-tree tree-two"><i/><span/></div><div className="path-line"/><div className="hero-sticker"><Check size={15}/><span>On the list</span></div><div className="illustration-grain"/></div></section>

          <section className="stats-grid" aria-label="Report summary"><article className="stat-card"><div className="stat-top"><span>YOUR REPORTS</span><span className="stat-icon"><Wrench size={16}/></span></div><div className="stat-value">{reports.length.toString().padStart(2, '0')}<span className="stat-trend"><ArrowUpRight size={14}/> +2 this month</span></div><div className="stat-bottom"><span>All time</span><div className="mini-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i className="bar-current"/></div></div></article><article className="stat-card"><div className="stat-top"><span>IN PROGRESS</span><span className="stat-icon stat-icon-amber"><Clock3 size={16}/></span></div><div className="stat-value">{reports.filter((r) => r.status === 'In progress').length.toString().padStart(2, '0')}<span className="stat-context">being worked on</span></div><div className="stat-bottom"><span>Avg. response 1.4 days</span><span className="trend-positive"><ArrowDownRight size={14}/> 12%</span></div></article><article className="stat-card"><div className="stat-top"><span>RESOLVED</span><span className="stat-icon stat-icon-green"><CheckCircle2 size={16}/></span></div><div className="stat-value">{reports.filter((r) => r.status === 'Resolved').length.toString().padStart(2, '0')}<span className="stat-context">issues taken care of</span></div><div className="stat-bottom"><span>Campus-wide this week</span><span className="trend-positive">↑ 8%</span></div></article></section>

          <section className="reports-section"><div className="section-heading"><div><p className="eyebrow">YOUR ACTIVITY</p><h2>{activeNav === 'My reports' ? 'All your reports' : 'Recent reports'} <span className="report-count">{filteredReports.length}</span></h2></div><button className="text-action" onClick={() => setActiveNav('My reports')}>View all reports <ArrowRight size={15}/></button></div><div className="report-toolbar"><div className="filter-tabs" role="group" aria-label="Filter reports by status">{statusOptions.slice(0, 4).map((item) => <button key={item} className={filter === item ? 'filter-active' : ''} onClick={() => setFilter(item)}>{item === 'All reports' ? 'All' : item === 'Awaiting review' ? 'In review' : item}{item === 'All reports' && <span>{reports.length}</span>}</button>)}</div><div className="report-tools"><label className="search-field"><Search size={16}/><input aria-label="Search your reports" placeholder="Search reports" value={query} onChange={(event) => setQuery(event.target.value)}/>{query && <button onClick={() => setQuery('')} aria-label="Clear search"><X size={14}/></button>}</label><button className="filter-icon-button" onClick={() => setFilter(filter === 'Submitted' ? 'All reports' : 'Submitted')} aria-label="Toggle submitted filter"><SlidersHorizontal size={17}/></button></div></div>
            <div className="reports-list">{filteredReports.length ? filteredReports.map((report) => <button className="report-row" key={report.id} onClick={() => setSelectedReport(report)}><span className={`report-location-icon location-${report.color}`}><MapPin size={18}/></span><span className="report-info"><strong>{report.title}</strong><span>{report.place} <i/> {report.id}</span></span><span className="report-category">{report.category}</span><StatusPill status={report.status}/><span className="report-date">{report.date}</span><ArrowRight className="report-arrow" size={16}/></button>) : <div className="empty-results"><Search size={20}/><strong>No reports found</strong><span>Try a different search or status filter.</span></div>}</div>
            <button className="reports-footer" onClick={() => { setActiveNav('My reports'); setFilter('All reports') }}>See all reports <ArrowRight size={15}/></button>
          </section>

          <section className="bottom-grid"><article className="impact-card"><div className="impact-top"><div><p className="eyebrow">YOUR CAMPUS IMPACT</p><h2>It adds up.</h2></div><span className="impact-icon"><Sparkles size={18}/></span></div><p>Every report helps create a campus that works better for everyone.</p><div className="impact-progress"><div><span>JNTUH community progress</span><strong>72%</strong></div><span className="progress-track"><i/></span></div><div className="impact-foot"><span><span className="impact-dot"/> 126 issues resolved this semester</span><ArrowUpRight size={16}/></div></article><article className="help-card"><div className="help-card-icon"><CircleHelp size={20}/></div><div><p className="eyebrow">HERE TO HELP</p><h2>Not sure where to start?</h2><p>Our quick guide walks you through reporting an issue.</p><button onClick={() => setActiveNav('Campus updates')}>Explore the help center <ArrowRight size={15}/></button></div></article></section>
        </>}
        <footer className="page-footer"><span>CampusFix <span>·</span> JNTUH-University</span><span>Making campus better, together.</span></footer>
      </div>
    </main>

    {reportModal && <ReportModal onClose={() => setReportModal(false)} onSubmit={addReport}/>} {selectedReport && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSelectedReport(null)}><section className="report-modal detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title"><button className="icon-button modal-close" onClick={() => setSelectedReport(null)} aria-label="Close report details"><X size={19}/></button><p className="eyebrow">REPORT {selectedReport.id}</p><h2 id="detail-title">{selectedReport.title}</h2><div className="detail-status"><StatusPill status={selectedReport.status}/><span>{selectedReport.date}</span></div><div className="detail-place"><MapPin size={16}/>{selectedReport.place}<span>·</span>{selectedReport.category}</div><p className="detail-description">{selectedReport.description}</p><div className="timeline"><div className="timeline-entry"><span className="timeline-dot timeline-done"><Check size={11}/></span><div><strong>Report submitted</strong><small>{selectedReport.date}</small></div></div><div className={`timeline-entry ${selectedReport.status !== 'Submitted' ? 'timeline-current' : ''}`}><span className="timeline-dot">{selectedReport.status !== 'Submitted' ? <Wrench size={12}/> : <Clock3 size={12}/>}</span><div><strong>{selectedReport.status === 'Submitted' ? 'Waiting for review' : selectedReport.status === 'Resolved' ? 'Issue resolved' : selectedReport.status === 'Awaiting review' ? 'Under review' : 'Facilities team is on it'}</strong><small>{selectedReport.status === 'Resolved' ? 'Completed by the facilities team' : 'We’ll notify you when there’s an update'}</small></div></div></div><button className="primary-button detail-done" onClick={() => setSelectedReport(null)}>Done <Check size={16}/></button></section></div>}
  </div>
}
