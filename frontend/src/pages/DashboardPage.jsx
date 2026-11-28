import {
  BadgeCheck,
  CalendarCheck,
  Clock,
  CreditCard,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function getWeekDays() {
  const days = [];
  const today = new Date();
  for (let i = -4; i <= 1; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    days.push({
      dateNum: d.getDate(),
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      isToday: i === 0,
    });
  }
  return days;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  const isAdmin = user?.role === 'ADMIN';
  const isAdminOrHr = user?.role === 'ADMIN' || user?.role === 'HR';
  const weekDays = getWeekDays();

  useEffect(() => {
    if (!isAdminOrHr) return;

    api
      .get('/dashboard/stats')
      .then((res) => setStats(res.data.data))
      .catch(() => setError('Failed to load dashboard stats'));
  }, [isAdminOrHr]);

  const quickActions = [
    {
      label: 'Mark Attendance',
      to: '/attendance',
      icon: Clock,
      bg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Apply Leave',
      to: '/leaves',
      icon: CalendarCheck,
      bg: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Employees',
      to: '/employees',
      icon: Users,
      bg: 'bg-blue-50 text-blue-600',
    },
    ...(isAdmin
      ? [
          {
            label: 'Team & Roles',
            to: '/users',
            icon: ShieldCheck,
            bg: 'bg-purple-50 text-purple-600',
          },
        ]
      : []),
    ...(isAdminOrHr
      ? [
          {
            label: 'Plan & Audit',
            to: '/settings',
            icon: CreditCard,
            bg: 'bg-indigo-50 text-indigo-600',
          },
        ]
      : []),
  ];

  const attendanceRate =
    stats && stats.totalEmployees > 0
      ? Math.round((stats.presentToday / stats.totalEmployees) * 100)
      : 0;

  const maxDeptCount =
    stats?.departmentStats?.length > 0
      ? Math.max(...stats.departmentStats.map((d) => d.count))
      : 1;

  return (
    <div className="space-y-6">
      {/* Week Calendar Strip + Digital ID Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700">This Week</h3>
            <span className="text-xs text-slate-400">
              {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </span>
          </div>
          <div className="grid grid-cols-6 gap-2.5">
            {weekDays.map((day) => (
              <div
                key={day.dateNum}
                className={`py-3 rounded-xl text-center border transition ${
                  day.isToday
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-200'
                    : 'bg-slate-50 text-slate-700 border-slate-100'
                }`}
              >
                <p className="text-lg font-bold">{day.dateNum}</p>
                <p
                  className={`text-xs mt-0.5 ${
                    day.isToday ? 'text-blue-100' : 'text-slate-400'
                  }`}
                >
                  {day.dayName}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ERP-Style Blue Gradient Digital ID Card */}
        <div className="rounded-2xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white p-6 shadow-md flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-blue-200">WorkSphere ID</p>
              <h3 className="text-xl font-bold mt-1">{user?.fullName}</h3>
              <p className="text-sm text-blue-100">{user?.email}</p>
            </div>
            <BadgeCheck className="w-7 h-7 text-blue-200" />
          </div>
          <div className="mt-6 pt-4 border-t border-white/15 flex items-center justify-between text-xs text-blue-100">
            <span>Role: {user?.role}</span>
            <span>Company #{user?.companyId}</span>
          </div>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div>
        <h3 className="text-sm font-semibold text-slate-600 mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.to}
                to={action.to}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col items-center justify-center text-center gap-2.5 hover:border-blue-300 hover:shadow-sm transition"
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${action.bg}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs sm:text-sm font-medium text-slate-700">
                  {action.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Admin / HR Analytics */}
      {isAdminOrHr && (
        <>
          {error && (
            <div className="p-3 bg-red-50 text-red-700 rounded-xl text-sm border border-red-200">
              {error}
            </div>
          )}

          {stats && (
            <>
              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  title="Total Employees"
                  value={stats.totalEmployees}
                  icon={Users}
                  iconBg="bg-blue-50 text-blue-600"
                />
                <StatCard
                  title="Present Today"
                  value={stats.presentToday}
                  icon={UserCheck}
                  iconBg="bg-emerald-50 text-emerald-600"
                />
                <StatCard
                  title="Absent Today"
                  value={stats.absentToday}
                  icon={UserX}
                  iconBg="bg-amber-50 text-amber-600"
                />
                <StatCard
                  title="Pending Leaves"
                  value={stats.pendingLeaves}
                  icon={CalendarCheck}
                  iconBg="bg-purple-50 text-purple-600"
                />
              </div>

              {/* Charts Row (MaterialPro Inspired) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Department Bar Chart */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
                  <h3 className="text-base font-semibold text-slate-800 mb-1">
                    Department Overview
                  </h3>
                  <p className="text-xs text-slate-400 mb-5">
                    Employee headcount distribution across departments
                  </p>

                  {stats.departmentStats.length === 0 ? (
                    <p className="text-sm text-slate-400 py-8 text-center">
                      No employees added yet.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {stats.departmentStats.map((dept) => {
                        const widthPct = Math.round((dept.count / maxDeptCount) * 100);
                        return (
                          <div key={dept.department}>
                            <div className="flex justify-between text-sm mb-1.5">
                              <span className="font-medium text-slate-700">{dept.department}</span>
                              <span className="font-semibold text-slate-800">
                                {dept.count} {dept.count === 1 ? 'employee' : 'employees'}
                              </span>
                            </div>
                            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-blue-500 to-teal-400 rounded-full transition-all duration-500"
                                style={{ width: `${widthPct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Attendance Donut Ring */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col items-center justify-center">
                  <h3 className="text-base font-semibold text-slate-800 self-start">
                    Today&apos;s Attendance
                  </h3>
                  <p className="text-xs text-slate-400 self-start mb-6">
                    Live check-in ratio
                  </p>

                  <div className="relative w-36 h-36 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <circle
                        cx="18"
                        cy="18"
                        r="15.9"
                        fill="none"
                        stroke="#f1f5f9"
                        strokeWidth="3.5"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="15.9"
                        fill="none"
                        stroke="#2563eb"
                        strokeWidth="3.5"
                        strokeDasharray={`${attendanceRate}, 100`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute text-center">
                      <p className="text-2xl font-bold text-slate-800">{attendanceRate}%</p>
                      <p className="text-[11px] text-slate-400">Present</p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center gap-6 text-xs text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                      Present ({stats.presentToday})
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                      Absent ({stats.absentToday})
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, iconBg }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex items-center justify-between">
      <div>
        <p className="text-xs font-medium text-slate-500">{title}</p>
        <p className="text-3xl font-bold text-slate-800 mt-1.5">{value}</p>
      </div>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${iconBg}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );
}
