import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import apiClient from '../api/client'
import { Icon } from '../components/Navbar'

const metrics = [
  ['products', 'Products'], ['orders', 'Orders'], ['contacts', 'Pending contacts'], ['reviews', 'Reviews'],
]
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function Activity({ data }) {
  const [source, setSource] = useState('all')
  const records = source === 'all' ? Object.values(data).flat() : data[source]
  const year = new Date().getFullYear()
  const counts = months.map(() => 0)
  for (const record of records) {
    const date = new Date(record.createdAt)
    if (date.getFullYear() === year) counts[date.getMonth()]++
  }
  const step = Math.max(1, Math.ceil(Math.max(...counts) / 4))
  return <section className="panel activity">
    <div className="panel-heading">
      <h2>Store activity · {year}</h2>
      <select aria-label="Activity type" value={source} onChange={e => setSource(e.target.value)}>
        <option value="all">All records</option>
        {Object.keys(data).map(key => <option key={key} value={key}>{key[0].toUpperCase() + key.slice(1)}</option>)}
      </select>
    </div>
    <p className="subtle">New records by month</p>
    <div className="plot">
      {[4, 3, 2, 1, 0].map(tick => <div key={tick} className="gridline" style={{ bottom: tick * 25 + '%' }}><span>{tick * step}</span></div>)}
      {counts.map((count, i) => <div className="column" key={months[i]} aria-label={months[i] + ': ' + count} role="img" tabIndex={0}>
        <div className="bar" style={{ height: count / (step * 4) * 100 + '%' }}><b>{count}</b></div>
        <span>{months[i]}</span>
      </div>)}
      {!counts.some(Boolean) && <p className="chart-empty">No activity recorded this year</p>}
    </div>
  </section>
}

function Storage({ stats }) {
  if (!stats) return <Link className="panel" to="/security">Check database storage →</Link>
  const total = stats.storageBytes + stats.indexBytes
  const percent = total ? stats.storageBytes / total * 100 : 0
  const unit = total >= 1048576 ? 'MiB' : 'KiB'
  const size = (total / (unit === 'MiB' ? 1048576 : 1024)).toLocaleString(undefined, { maximumFractionDigits: 1 })
  return <Link to="/security" className="panel storage-card">
    <div className="panel-heading"><h2>Database storage</h2><Icon name="arrow" /></div>
    <div className="ring" style={{ '--share': percent + '%', background: total ? undefined : 'var(--line)' }}>
      <strong>{size}<small>{unit} allocated</small></strong>
    </div>
    <div className="legend"><span>Documents</span><span>Indexes</span></div>
  </Link>
}

function Avatar({ name }) {
  return <span aria-hidden="true" className="avatar">{name?.trim().slice(0, 1).toUpperCase() || 'M'}</span>
}

export default function Dashboard() {
  const [snapshot, setSnapshot] = useState(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    const get = async path => (await apiClient.get('/api/' + path, { signal: controller.signal })).data
    Promise.all([
      get('auth/verify'), get('admin/storage').catch(() => null),
      ...metrics.map(([key]) => get(key)), get('collections'),
    ]).then(([user, storage, products, orders, contacts, reviews, collections]) => {
      if (!controller.signal.aborted) setSnapshot({
        email: user.adminEmail, storage,
        data: { products: products.products, orders: orders.orders, contacts: contacts.contacts, reviews: reviews.reviews, collections: collections.collections },
      })
    }).catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [])

  if (failed) return <main className="p-8" role="alert">Couldn’t load dashboard. <button className="underline" onClick={() => window.location.reload()}>Try again</button></main>
  if (!snapshot) return <main className="p-8" role="status">Loading dashboard…</main>
  const { data, email, storage } = snapshot
  const pending = data.contacts.filter(c => !c.status || c.status === 'new')
  return <main className="overview">
    <h1 className="sr-only">Dashboard</h1>
    <div className="metrics">
      {metrics.map(([key, label]) => <Link className="panel metric" key={key} to={'/' + key}>
        <span className="metric-icon"><Icon name={key} /></span>
        <div><span>{label}</span><strong>{(key === 'contacts' ? pending : data[key]).length.toLocaleString()}</strong></div>
      </Link>)}
    </div>
    <Link className="panel profile" to="/security"><Avatar name={email} /><div><h2>Administrator</h2><p className="subtle">{email}</p></div></Link>
    <Activity data={data} />
    <section className="panel messages">
      <h2>Recent messages</h2>
      <div className="inbox-list">
        {data.contacts.slice(0, 3).map(contact => <Link key={contact.id} to="/contacts">
          <Avatar name={contact.name} /><div><strong>{contact.name}</strong><p className="subtle">{contact.subject || contact.message}</p></div>
        </Link>)}
        {!data.contacts.length && <p className="subtle">No messages yet</p>}
      </div>
      <Link className="outline-link" to="/contacts">View contacts</Link>
    </section>
    <section className="panel recent-orders">
      <div className="panel-heading"><h2>Recent orders</h2><Link to="/orders">View all →</Link></div>
      <div className="overflow-x-auto">
        <table>
          <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            {data.orders.slice(0, 5).map(order => <tr key={order.id}>
              <td>{order.orderNumber}</td><td>{order.customerName}</td>
              <td>{order.total != null && Number.isFinite(Number(order.total)) ? '$' + Number(order.total).toFixed(2) : '—'}</td>
              <td className="capitalize">{order.status}</td><td>{new Date(order.createdAt).toLocaleDateString()}</td>
            </tr>)}
          </tbody>
        </table>
      </div>
      {!data.orders.length && <p className="subtle py-8 text-center">No orders yet</p>}
    </section>
    <Storage stats={storage} />
  </main>
}
