const prisma = require('../config/prisma');

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

/**
 * Resolves the target employeeId based on user role.
 * - EMPLOYEE: Always resolves to their own linked employee record (ignores requestedEmployeeId).
 * - ADMIN / HR: Uses requestedEmployeeId and verifies it belongs to the same company.
 */
async function resolveTargetEmployeeId({ userId, companyId, role, requestedEmployeeId }) {
  if (role === 'EMPLOYEE') {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });

    const selfEmployee = user
      ? await prisma.employee.findFirst({
          where: { email: user.email, companyId },
        })
      : null;

    if (!selfEmployee) {
      throw createHttpError(
        'No employee profile linked to your account. Contact HR or Admin.',
        404
      );
    }

    return selfEmployee.id;
  }

  if (!requestedEmployeeId) {
    throw createHttpError('Employee ID is required', 400);
  }

  const employee = await prisma.employee.findFirst({
    where: { id: requestedEmployeeId, companyId },
  });

  if (!employee) {
    throw createHttpError('Employee not found in your company', 404);
  }

  return employee.id;
}

module.exports = { resolveTargetEmployeeId, createHttpError };
