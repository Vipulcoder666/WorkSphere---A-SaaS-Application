import { Activity, CheckCircle2, CreditCard } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const PLANS = [
  { name: 'FREE', limit: '10 Employees', price: '₹0 / month' },
  { name: 'PRO', limit: '100 Employees', price: 'Simulated Pro' },
  { name: 'ENTERPRISE', limit: '10,000 Employees', price: 'Simulated Enterprise' },
];

export default function SettingsPage() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState(null);
  const [logs, setLogs] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const isAdmin = user?.role === 'ADMIN';

  async function loadData() {
    try {
      const subRes = await api.get('/subscriptions');
      setSubscription(subRes.data.data);

      if (isAdmin) {
        const logRes = await api.get('/audit-logs');
        setLogs(logRes.data.data);
      }
    } catch {
      setError('Failed to load subscription or audit logs');
    }
  }

  useEffect(() => {
    loadData();
  }, [isAdmin]);

  async function handleUpgrade(plan) {
    setError('');
    setMessage('');
    try {
      const res = await api.patch('/subscriptions/upgrade', { plan });
      setSubscription(res.data.data);
      setMessage(`Plan updated to ${plan}`);
      if (isAdmin) loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update plan');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Plan &amp; Audit Logs</h2>
        <p className="text-sm text-slate-500">
          Manage your SaaS subscription limits and review security activity
        </p>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl text-sm border border-emerald-200">
          {message}
        </div>
      )}
      {error && (
        <div className="p-3 bg-red-50 text-red-700 rounded-xl text-sm border border-red-200">
          {error}
        </div>
      )}

      {/* Subscription Plans */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <CreditCard className="w-5 h-5 text-blue-600" />
          <h3 className="text-base font-semibold text-slate-800">Subscription Plan</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PLANS.map((p) => {
            const active = subscription?.plan === p.name;
            return (
              <div
                key={p.name}
                className={`p-5 rounded-2xl border transition ${
                  active
                    ? 'border-blue-600 bg-blue-50/40'
                    : 'border-slate-200 bg-slate-50/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-800">{p.name}</span>
                  {active && <CheckCircle2 className="w-5 h-5 text-blue-600" />}
                </div>
                <p className="text-lg font-bold text-slate-900 mt-2">{p.price}</p>
                <p className="text-xs text-slate-500 mt-1">Up to {p.limit}</p>

                {isAdmin && !active && (
                  <button
                    onClick={() => handleUpgrade(p.name)}
                    className="mt-4 w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition"
                  >
                    Switch to {p.name}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Audit Logs */}
      {isAdmin && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-semibold text-slate-800">Recent Audit Logs</h3>
          </div>

          {logs.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No audit logs recorded yet.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Entity</th>
                  <th className="py-3 px-4">Performed By</th>
                  <th className="py-3 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-800">{log.action}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {log.entity} {log.entityId ? `#${log.entityId}` : ''}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {log.user?.fullName || 'System'}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
