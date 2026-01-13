import axios from 'axios'

const API_BASE_URL = 'http://127.0.0.1:8000/api/payroll'

// Get auth token
const getAuthToken = () => {
  const token = localStorage.getItem('access_token')
  return token ? `Bearer ${token}` : ''
}

// ============ Salary Structure APIs ============

export const createSalaryStructure = async (data) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/salary-structures`, data, {
      headers: { Authorization: getAuthToken() }
    })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.detail || 'Failed to create salary structure'
    }
  }
}

export const getAllSalaryStructures = async (skip = 0, limit = 100) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/salary-structures`, {
      headers: { Authorization: getAuthToken() },
      params: { skip, limit }
    })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.detail || 'Failed to fetch salary structures'
    }
  }
}

export const getSalaryStructure = async (structureId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/salary-structures/${structureId}`, {
      headers: { Authorization: getAuthToken() }
    })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.detail || 'Failed to fetch salary structure'
    }
  }
}

export const getEmployeeActiveSalaryStructure = async (employeeId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/employees/${employeeId}/salary-structure`, {
      headers: { Authorization: getAuthToken() }
    })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.detail || 'Failed to fetch salary structure'
    }
  }
}

export const getEmployeeSalaryStructures = async (employeeId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/employees/${employeeId}/salary-structures`, {
      headers: { Authorization: getAuthToken() }
    })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.detail || 'Failed to fetch salary structures'
    }
  }
}

export const updateSalaryStructure = async (structureId, data) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/salary-structures/${structureId}`, data, {
      headers: { Authorization: getAuthToken() }
    })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.detail || 'Failed to update salary structure'
    }
  }
}

// ============ Payroll Processing APIs ============

export const generatePayroll = async (data) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/payroll`, data, {
      headers: { Authorization: getAuthToken() }
    })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.detail || 'Failed to generate payroll'
    }
  }
}

export const generateBulkPayroll = async (month, year) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/payroll/generate-bulk?month=${month}&year=${year}`,
      {},
      {
        headers: { Authorization: getAuthToken() }
      }
    )
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.detail || 'Failed to generate bulk payroll'
    }
  }
}

export const getPayrollRecords = async (filters = {}) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/payroll`, {
      headers: { Authorization: getAuthToken() },
      params: filters // { month, year, status, skip, limit }
    })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.detail || 'Failed to fetch payroll records'
    }
  }
}

export const getPayrollRecord = async (recordId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/payroll/${recordId}`, {
      headers: { Authorization: getAuthToken() }
    })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.detail || 'Failed to fetch payroll record'
    }
  }
}

export const getEmployeePayrollRecords = async (employeeId, limit = 12) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/employees/${employeeId}/payroll`, {
      headers: { Authorization: getAuthToken() },
      params: { limit }
    })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.detail || 'Failed to fetch payroll records'
    }
  }
}

export const updatePayrollRecord = async (recordId, data) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/payroll/${recordId}`, data, {
      headers: { Authorization: getAuthToken() }
    })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.detail || 'Failed to update payroll record'
    }
  }
}

export const deletePayrollRecord = async (recordId) => {
  try {
    await axios.delete(`${API_BASE_URL}/payroll/${recordId}`, {
      headers: { Authorization: getAuthToken() }
    })
    return { success: true }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.detail || 'Failed to delete payroll record'
    }
  }
}

export const approvePayroll = async (recordId, approvalData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/payroll/${recordId}/approve`, approvalData, {
      headers: { Authorization: getAuthToken() }
    })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.detail || 'Failed to approve payroll'
    }
  }
}

export const processPayment = async (recordId, paymentData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/payroll/${recordId}/payment`, paymentData, {
      headers: { Authorization: getAuthToken() }
    })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.detail || 'Failed to process payment'
    }
  }
}

// ============ Payslip APIs ============

export const getPayslip = async (payslipId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/payslips/${payslipId}`, {
      headers: { Authorization: getAuthToken() }
    })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.detail || 'Failed to fetch payslip'
    }
  }
}

export const getEmployeePayslips = async (employeeId, limit = 12) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/employees/${employeeId}/payslips`, {
      headers: { Authorization: getAuthToken() },
      params: { limit }
    })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.detail || 'Failed to fetch payslips'
    }
  }
}

// ============ Statutory Compliance APIs ============

export const generateStatutoryCompliance = async (month, year) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/statutory-compliance`, null, {
      headers: { Authorization: getAuthToken() },
      params: { month, year }
    })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.detail || 'Failed to generate statutory compliance'
    }
  }
}

export const getStatutoryCompliance = async (filters = {}) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/statutory-compliance`, {
      headers: { Authorization: getAuthToken() },
      params: filters // { month, year }
    })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.detail || 'Failed to fetch statutory compliance'
    }
  }
}

const payrollService = {
  // Salary Structure
  createSalaryStructure,
  getAllSalaryStructures,
  getSalaryStructure,
  getEmployeeActiveSalaryStructure,
  getEmployeeSalaryStructures,
  updateSalaryStructure,
  // Payroll
  generatePayroll,
  generateBulkPayroll,
  getPayrollRecords,
  getPayrollRecord,
  getEmployeePayrollRecords,
  updatePayrollRecord,
  deletePayrollRecord,
  approvePayroll,
  processPayment,
  // Payslips
  getPayslip,
  getEmployeePayslips,
  // Statutory Compliance
  generateStatutoryCompliance,
  getStatutoryCompliance
}

export default payrollService
