import { CalendarPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function LeavesPage() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    employeeId: '',
    leaveType: 'SICK',
    startDate: '',
    endDate: '',
    reason: '',
  });

  const canApprove = user?.role === 'ADMIN' || user?.role === 'HR';
  const isAdminOrHr = canApprove;

  async function loadData() {
    try {
      const requests = [api.get('/leaves')];
      if (isAdminOrHr) {
        requests.push(api.get('/employees'));
      }
      const [leaveRes, empRes] = await Promise.all(requests);
      setLeaves(leaveRes.data.data);

      if (empRes) {
        setEmployees(empRes.data.data);
        if (empRes.data.data.length > 0 && !form.employeeId) {
          setForm((prev) => ({ ...prev, employeeId: String(empRes.data.data[0].id) }));
        }
      }
    } catch {
      setError('Failed to load leaves data');
    }
  }

  useEffect(() => {
    loadData();
  }, [isAdminOrHr]);

  async function handleApply(e) {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        leaveType: form.leaveType,
        startDate: form.startDate,
        endDate: form.endDate,
        reason: form.reason,
      };
      if (isAdminOrHr) {
        payload.employeeId = Number(form.employeeId);
      }

      await api.post('/leaves', payload);
      setForm((prev) => ({ ...prev, startDate: '', endDate: '', reason: '' }));
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to apply leave');
    }
  }

  async function handleStatus(leaveId, status) {
    setError('');
    try {
      await api.patch(`/leaves/${leaveId}/status`, { status });
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update leave status');
    }
  }

  const filteredLeaves =
    filter === 'ALL' ? leaves : leaves.filter((lv) => lv.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Leave Management</h2>
          <p className="text-sm text-slate-500">Submit leave requests and track approvals</p>
        </div>

        <div className="flex gap-1.5 bg-white p-1 rounded-xl border border-slate-200">
          {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                filter === tab
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 text-red-700 rounded-xl text-sm border border-red-200">
          {error}
        </div>
      )}

      <form
        onSubmit={handleApply}
        className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2 text-slate-800 font-semibold">
          <CalendarPlus className="w-5 h-5 text-blue-600" />
          <h3>Apply for Leave</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {isAdminOrHr ? (
            <select
              value={form.employeeId}
              onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
              className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.firstName} {emp.lastName}
                </option>
              ))}
            </select>
          ) : (
            <div className="px-3.5 py-2 border border-slate-200 bg-slate-50 rounded-xl text-sm text-slate-700 flex items-center">
              {user?.fullName} (Self)
            </div>
          )}

          <select
            value={form.leaveType}
            onChange={(e) => setForm({ ...form, leaveType: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
          >
            <option value="SICK">SICK</option>
            <option value="CASUAL">CASUAL</option>
            <option value="ANNUAL">ANNUAL</option>
          </select>

          <input
            type="text"
            required
            placeholder="Reason"
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
          />

          <input
            type="date"
            required
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
          />

          <input
            type="date"
            required
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
          />

          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition"
          >
            Submit Leave
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="py-3.5 px-4">Employee</th>
              <th className="py-3.5 px-4">Type</th>
              <th className="py-3.5 px-4">Dates</th>
              <th className="py-3.5 px-4">Reason</th>
              <th className="py-3.5 px-4">Status</th>
              {canApprove && <th className="py-3.5 px-4 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredLeaves.map((lv) => (
              <tr key={lv.id} className="hover:bg-slate-50">
                <td className="py-3.5 px-4 font-medium text-slate-800">
                  {lv.employee?.firstName} {lv.employee?.lastName}
                </td>
                <td className="py-3.5 px-4">{lv.leaveType}</td>
                <td className="py-3.5 px-4 text-slate-600">
                  {lv.startDate.split('T')[0]} → {lv.endDate.split('T')[0]}
                </td>
                <td className="py-3.5 px-4 text-slate-600">{lv.reason}</td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      lv.status === 'APPROVED'
                        ? 'bg-emerald-100 text-emerald-700'
                        : lv.status === 'REJECTED'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {lv.status}
                  </span>
                </td>
                {canApprove && (
                  <td className="py-3.5 px-4 text-right space-x-2">
                    {lv.status === 'PENDING' && (
                      <>
                        <button
                          onClick={() => handleStatus(lv.id, 'APPROVED')}
                          className="text-emerald-600 hover:text-emerald-800 font-medium"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleStatus(lv.id, 'REJECTED')}
                          className="text-red-600 hover:text-red-800 font-medium"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
