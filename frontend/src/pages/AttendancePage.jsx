import { useEffect, useState } from 'react';
import api from '../services/api';

export default function AttendancePage() {
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadData() {
    try {
      const [empRes, attRes] = await Promise.all([
        api.get('/employees'),
        api.get('/attendance'),
      ]);
      setEmployees(empRes.data.data);
      setRecords(attRes.data.data);
      if (empRes.data.data.length > 0 && !selectedEmployeeId) {
        setSelectedEmployeeId(String(empRes.data.data[0].id));
      }
    } catch {
      setError('Failed to load attendance data');
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleAction(type) {
    setError('');
    setMessage('');
    if (!selectedEmployeeId) {
      setError('Please select an employee');
      return;
    }

    try {
      const res = await api.post(`/attendance/${type}`, {
        employeeId: Number(selectedEmployeeId),
      });
      setMessage(res.data.message);
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Action failed');
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Attendance</h2>

      {message && (
        <div className="p-3 bg-green-50 text-green-700 rounded-lg text-sm border border-green-200">
          {message}
        </div>
      )}
      {error && (
        <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm border border-red-200">
          {error}
        </div>
      )}

      <div className="bg-white p-6 rounded-xl shadow-sm flex flex-wrap items-center gap-4">
        <select
          value={selectedEmployeeId}
          onChange={(e) => setSelectedEmployeeId(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm min-w-60"
        >
          {employees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.firstName} {emp.lastName} ({emp.department})
            </option>
          ))}
        </select>

        <button
          onClick={() => handleAction('check-in')}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition"
        >
          Check In
        </button>

        <button
          onClick={() => handleAction('check-out')}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition"
        >
          Check Out
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Employee</th>
              <th className="py-3 px-4">Check In</th>
              <th className="py-3 px-4">Check Out</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {records.map((rec) => (
              <tr key={rec.id} className="hover:bg-slate-50">
                <td className="py-3 px-4">{rec.date.split('T')[0]}</td>
                <td className="py-3 px-4 font-medium text-slate-800">
                  {rec.employee?.firstName} {rec.employee?.lastName}
                </td>
                <td className="py-3 px-4 text-slate-600">
                  {rec.checkIn ? new Date(rec.checkIn).toLocaleTimeString() : '-'}
                </td>
                <td className="py-3 px-4 text-slate-600">
                  {rec.checkOut ? new Date(rec.checkOut).toLocaleTimeString() : '-'}
                </td>
                <td className="py-3 px-4">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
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