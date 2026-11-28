import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function LeavesPage() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    employeeId: '',
    leaveType: 'SICK',
    startDate: '',
    endDate: '',
    reason: '',
  });

  const canApprove = user?.role === 'ADMIN' || user?.role === 'HR';

  async function loadData() {
    try {
      const [empRes, leaveRes] = await Promise.all([
        api.get('/employees'),
        api.get('/leaves'),
      ]);
      setEmployees(empRes.data.data);
      setLeaves(leaveRes.data.data);
      if (empRes.data.data.length > 0 && !form.employeeId) {
        setForm((prev) => ({ ...prev, employeeId: String(empRes.data.data[0].id) }));
      }
    } catch {
      setError('Failed to load leaves data');
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleApply(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/leaves', {
        ...form,
        employeeId: Number(form.employeeId),
      });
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

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Leave Management</h2>

      {error && (
        <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm border border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleApply} className="bg-white p-6 rounded-xl shadow-sm space-y-4">
        <h3 className="text-lg font-semibold text-slate-800">Apply for Leave</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select
            value={form.employeeId}
            onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          >
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.firstName} {emp.lastName}
              </option>
            ))}
          </select>

          <select
            value={form.leaveType}
            onChange={(e) => setForm({ ...form, leaveType: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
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
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />

          <input
            type="date"
            required
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />

          <input
            type="date"
            required
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />

          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition"
          >
            Submit Leave
          </button>
        </div>
      </form>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="py-3 px-4">Employee</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Dates</th>
              <th className="py-3 px-4">Reason</th>
              <th className="py-3 px-4">Status</th>
              {canApprove && <th className="py-3 px-4 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leaves.map((lv) => (
              <tr key={lv.id} className="hover:bg-slate-50">
                <td className="py-3 px-4 font-medium text-slate-800">
                  {lv.employee?.firstName} {lv.employee?.lastName}
                </td>
                <td className="py-3 px-4">{lv.leaveType}</td>
                <td className="py-3 px-4 text-slate-600">
                  {lv.startDate.split('T')[0]} → {lv.endDate.split('T')[0]}
                </td>
                <td className="py-3 px-4 text-slate-600">{lv.reason}</td>
                <td className="py-3 px-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      lv.status === 'APPROVED'
                        ? 'bg-green-100 text-green-700'
                        : lv.status === 'REJECTED'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {lv.status}
                  </span>
                </td>
                {canApprove && (
                  <td className="py-3 px-4 text-right space-x-2">
                    {lv.status === 'PENDING' && (
                      <>
                        <button
                          onClick={() => handleStatus(lv.id, 'APPROVED')}
                          className="text-green-600 hover:text-green-800 font-medium"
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