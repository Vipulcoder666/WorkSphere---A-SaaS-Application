const prisma = require('../config/prisma');
const { resolveTargetEmployeeId, createHttpError } = require('../utils/resolveEmployee');

async function applyLeave({
  employeeId,
  userId,
  role,
  companyId,
  leaveType,
  startDate,
  endDate,
  reason,
}) {
  const targetEmployeeId = await resolveTargetEmployeeId({
    userId,
    companyId,
    role,
    requestedEmployeeId: employeeId,
  });

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (end < start) {
    throw createHttpError('End date cannot be earlier than start date', 400);
  }

  return prisma.leaveRequest.create({
    data: {
      employeeId: targetEmployeeId,
      companyId,
      leaveType,
      startDate: start,
      endDate: end,
      reason,
    },
  });
}

async function getLeaves({ companyId, userId, role, status }) {
  const whereClause = { companyId };

  if (role === 'EMPLOYEE') {
    const selfEmployeeId = await resolveTargetEmployeeId({ userId, companyId, role });
    whereClause.employeeId = selfEmployeeId;
  }

  if (status) {
    whereClause.status = status;
  }

  return prisma.leaveRequest.findMany({
    where: whereClause,
    include: {
      employee: {
        select: { id: true, firstName: true, lastName: true, department: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

async function updateLeaveStatus({ leaveId, companyId, status }) {
  const existing = await prisma.leaveRequest.findFirst({
    where: { id: leaveId, companyId },
  });

  if (!existing) {
    throw createHttpError('Leave request not found', 404);
  }

  if (existing.status !== 'PENDING') {
    throw createHttpError(`Leave request is already ${existing.status}`, 400);
  }

  return prisma.leaveRequest.update({
    where: { id: leaveId },
    data: { status },
  });
}

module.exports = { applyLeave, getLeaves, updateLeaveStatus };
