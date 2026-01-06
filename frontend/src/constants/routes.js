// Public routes
export const PUBLIC_ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  HR_LOGIN: '/hr/login',
  EMPLOYEE_LOGIN: '/employee/login',
  CANDIDATE_LOGIN: '/candidate/login'
}

// HR Portal routes
export const HR_ROUTES = {
  DASHBOARD: '/hr/dashboard',
  EMPLOYEES: '/hr/employees',
  EMPLOYEE_PROFILE: '/hr/employees/:id',
  ATTENDANCE: '/hr/attendance',
  LEAVE_MANAGEMENT: '/hr/leave-management'
}

// Employee Portal routes
export const EMPLOYEE_ROUTES = {
  DASHBOARD: '/employee/dashboard',
  PROFILE: '/employee/profile',
  LEAVES: '/employee/leaves',
  ATTENDANCE: '/employee/attendance',
  DOCUMENTS: '/employee/documents'
}

// Candidate Portal routes
export const CANDIDATE_ROUTES = {
  DASHBOARD: '/candidate/dashboard',
  JOBS: '/candidate/jobs',
  JOB_DETAILS: '/candidate/jobs/:id',
  APPLICATIONS: '/candidate/applications',
  APPLY: '/candidate/apply/:id'
}

// Helper to build route with params
export function buildRoute(route, params = {}) {
  let builtRoute = route
  Object.keys(params).forEach(key => {
    builtRoute = builtRoute.replace(`:${key}`, params[key])
  })
  return builtRoute
}
