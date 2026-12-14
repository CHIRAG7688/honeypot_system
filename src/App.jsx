import { useEffect, useState } from 'react'
import { Shield, Activity, Globe, Terminal, RefreshCw } from 'lucide-react'

export default function App() {
  const [stats, setStats] = useState({
    total_attacks: 0,
    unique_ips: 0,
    total_commands: 0
  })

  const [sessions, setSessions] = useState([])
  const [commands, setCommands] = useState([])
  const [status, setStatus] = useState('Connecting...')

  async function loadData() {
    try {
      const [s, a, c] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/sessions'),
        fetch('/api/commands')
      ])

      if (!s.ok || !a.ok || !c.ok) throw new Error('API error')

      setStats(await s.json())
      setSessions(await a.json())
      setCommands(await c.json())
      setStatus('Connected')
    } catch {
      setStatus('Disconnected')
    }
  }

  useEffect(() => {
    loadData()
    const timer = setInterval(loadData, 5000)
    return () => clearInterval(timer)
  }, [])

  const cards = [
    { title: 'Total Attacks', value: stats.total_attacks, icon: Shield },
    { title: 'Unique IPs', value: stats.unique_ips, icon: Globe },
    { title: 'Commands Captured', value: stats.total_commands, icon: Terminal }
  ]

  return (
    <div className="min-h-screen p-6 md:p-10">
      <header className="flex flex-wrap justify-between gap-4 items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold text-emerald-400">
            <Shield className="inline mr-2" /> HoneypotX
          </h1>
          <p className="text-slate-400 mt-2">SSH Threat Monitoring Dashboard</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={status === 'Connected' ? 'text-emerald-400' : 'text-red-400'}>
            ● {status}
          </span>
          <button onClick={loadData} className="bg-slate-800 p-3 rounded-lg">
            <RefreshCw size={18} />
          </button>
        </div>
      </header>

      <h2 className="text-xl font-semibold mb-5">Security Overview</h2>

      <div className="grid md:grid-cols-3 gap-5 mb-10">
        {cards.map(({ title, value, icon: Icon }) => (
          <div key={title} className="panel p-6">
            <Icon className="text-emerald-400 mb-4" size={28} />
            <p className="text-slate-400">{title}</p>
            <h2 className="text-4xl font-bold mt-3">{value}</h2>
          </div>
        ))}
      </div>

      <section className="panel p-5 mb-8 overflow-x-auto">
        <h2 className="text-xl font-semibold mb-5">
          <Activity className="inline mr-2 text-emerald-400" />
          Recent SSH Sessions
        </h2>
        <table className="w-full text-left text-sm">
          <thead className="text-slate-400">
            <tr>
              <th className="p-3">Source IP</th>
              <th className="p-3">Username</th>
              <th className="p-3">Start Time</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((s) => (
              <tr key={s.session_id} className="border-t border-slate-700">
                <td className="p-3 text-emerald-300">{s.src_ip}</td>
                <td className="p-3">{s.username}</td>
                <td className="p-3">{s.start_time}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!sessions.length && <p className="text-slate-400 py-4">No sessions captured yet.</p>}
      </section>

      <section className="panel p-5 overflow-x-auto">
        <h2 className="text-xl font-semibold mb-5">
          <Terminal className="inline mr-2 text-purple-400" />
          Captured Commands
        </h2>
        <table className="w-full text-left text-sm">
          <thead className="text-slate-400">
            <tr>
              <th className="p-3">Command</th>
              <th className="p-3">MITRE Tactic</th>
              <th className="p-3">Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {commands.map((c) => (
              <tr key={c.id} className="border-t border-slate-700">
                <td className="p-3 text-purple-300">{c.command}</td>
                <td className="p-3">{c.mitre_tactic}</td>
                <td className="p-3">{c.timestamp}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!commands.length && <p className="text-slate-400 py-4">No commands captured yet.</p>}
      </section>

      <footer className="text-center text-slate-500 text-sm mt-10">
        HoneypotX · React + Flask + SQLite
      </footer>
    </div>
  )
}
