import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  const isAdminOrHr = user?.role === 'ADMIN' || user?.role === 'HR';

  useEffect(() => {
    if (!isAdminOrHr) return;

    api
      .get('/dashboard/stats')
      .then((res) => setStats(res.data.data))
      .catch(() => setError('Failed to load dashboard stats'));
  }, [isAdminOrHr]);

  if (!isAdminOrHr) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-2xl font-bold text-slate-800">Welcome, {user?.fullName}!</h2>
        <p className="text-slate-600 mt-2">
          Use the sidebar to mark your daily Attendance or submit Leave Requests.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Company Dashboard</h2>

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>
      )}

      {!stats ? (
        <p className="text-slate-500">Loading stats...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard title="Total Employees" value={stats.totalEmployees} color="text-blue-600" />
            <StatCard title="Present Today" value={stats.presentToday} color="text-green-600" />
            <StatCard title="Absent Today" value={stats.absentToday} color="text-amber-600" />
            <StatCard title="Pending Leaves" value={stats.pendingLeaves} color="text-purple-600" />
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">
              Employees by Department
            </h3>
            {stats.departmentStats.length === 0 ? (
              <p className="text-slate-500 text-sm">No employees added yet.</p>
            ) : (
              <div className="space-y-3">
                {stats.departmentStats.map((dept) => (
                  <div
                    key={dept.department}
                    className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0"
                  >
                    <span className="font-medium text-slate-700">{dept.department}</span>
                    <span className="px-3 py-1 bg-slate-100 text-slate-800 rounded-full text-sm font-semibold">
                      {dept.count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ title, value, color }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-5">
      <p className="text-sm text-slate-500">{title}</p>
      <p className={`text-3xl font-bold mt-2 ${color}`}>{value}</p>
    </div>
  );
}