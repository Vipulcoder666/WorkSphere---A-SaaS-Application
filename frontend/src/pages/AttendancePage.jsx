import { LogIn, LogOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function AttendancePage() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const isAdminOrHr = user?.role === 'ADMIN' || user?.role === 'HR';

  async function loadData() {
    try {
      const requests = [api.get('/attendance')];
      if (isAdminOrHr) {
        requests.push(api.get('/employees'));
      }
      const [attRes, empRes] = await Promise.all(requests);
      setRecords(attRes.data.data);

      if (empRes) {
        setEmployees(empRes.data.data);
        if (empRes.data.data.length > 0 && !selectedEmployeeId) {
          setSelectedEmployeeId(String(empRes.data.data[0].id));
        }
      }
    } catch {
      setError('Failed to load attendance data');
    }
  }

  useEffect(() => {
    loadData();
  }, [isAdminOrHr]);

  async function handleAction(type) {
    setError('');
    setMessage('');
    if (isAdminOrHr && !selectedEmployeeId) {
      setError('Please select an employee');
      return;
    }

    try {
      const payload = isAdminOrHr ? { employeeId: Number(selectedEmployeeId) } : {};
      const res = await api.post(`/attendance/${type}`, payload);
      setMessage(res.data.message);
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Action failed');
    }
  }

  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecord = records.find((r) => {
    const matchesDate = r.date.startsWith(todayStr);
    if (!isAdminOrHr) return matchesDate;
    return matchesDate && String(r.employeeId) === String(selectedEmployeeId);
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Attendance</h2>
        <p className="text-sm text-slate-500">Mark daily check-in / check-out and track history</p>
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

      {/* Selected Employee + ERP Dual Check-In/Out Cards */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {isAdminOrHr ? (
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm min-w-64"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.firstName} {emp.lastName} ({emp.department})
                </option>
              ))}
            </select>
          ) : (
            <div className="px-3.5 py-2 border border-slate-200 bg-slate-50 rounded-xl text-sm text-slate-700 font-medium">
              {user?.fullName} (Self)
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => handleAction('check-in')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-medium transition"
            >
              <LogIn className="w-4 h-4" />
              <span>Check In</span>
            </button>

            <button
              onClick={() => handleAction('check-out')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-sm font-medium transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Check Out</span>
            </button>
          </div>
        </div>

        {/* ERP-Style Selected Day Attendance Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <LogIn className="w-4 h-4 text-emerald-600" />
              <span>Today&apos;s Check In</span>
            </div>
            <p className="text-lg font-bold text-slate-800 mt-1.5">
              {todayRecord?.checkIn
                ? new Date(todayRecord.checkIn).toLocaleTimeString()
                : 'No Check-In'}
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <LogOut className="w-4 h-4 text-amber-600" />
              <span>Today&apos;s Check Out</span>
            </div>
            <p className="text-lg font-bold text-slate-800 mt-1.5">
              {todayRecord?.checkOut
                ? new Date(todayRecord.checkOut).toLocaleTimeString()
                : 'No Check-Out'}
            </p>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="py-3.5 px-4">Date</th>
              <th className="py-3.5 px-4">Employee</th>
              <th className="py-3.5 px-4">Check In</th>
              <th className="py-3.5 px-4">Check Out</th>
              <th className="py-3.5 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {records.map((rec) => (
              <tr key={rec.id} className="hover:bg-slate-50">
                <td className="py-3.5 px-4">{rec.date.split('T')[0]}</td>
                <td className="py-3.5 px-4 font-medium text-slate-800">
                  {rec.employee?.firstName} {rec.employee?.lastName}
                </td>
                <td className="py-3.5 px-4 text-slate-600">
                  {rec.checkIn ? new Date(rec.checkIn).toLocaleTimeString() : '-'}
                </td>
                <td className="py-3.5 px-4 text-slate-600">
                  {rec.checkOut ? new Date(rec.checkOut).toLocaleTimeString() : '-'}
                </td>
                <td className="py-3.5 px-4">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                    {rec.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
