import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Add token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401/403 errors by logging out user
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || (error.response.status === 403 && error.response.data?.message === 'Invalid or expired token'))) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (data) => apiClient.post('/auth/login', data),
  getProfile: () => apiClient.get('/auth/profile'),
  updateProfile: (data) => apiClient.put('/auth/profile', data),
  changePassword: (data) => apiClient.post('/auth/change-password', data),
};
// User APIs
export const userAPI = {
  getAllUsers: () => apiClient.get('/users'),
  getTeachers: () => apiClient.get('/users/teachers'),
  getStudents: () => apiClient.get('/users/students'),
  adminCreateUser: (userData) => apiClient.post('/users/admin-create', userData),
  adminUpdateUser: (id, userData) => apiClient.put(`/users/admin-update/${id}`, userData),
  updateUserRole: (id, role) => apiClient.put(`/users/${id}/role`, { role }),
  deleteUser: (id) => apiClient.delete(`/users/${id}`),
};
// Classes APIs
export const classAPI = {
  getAllClasses: () => apiClient.get('/classes'),
  getClassById: (id) => apiClient.get(`/classes/${id}`),
  createClass: (data) => apiClient.post('/classes', data),
  updateClass: (id, data) => apiClient.put(`/classes/${id}`, data),
  deleteClass: (id) => apiClient.delete(`/classes/${id}`),
};

// Attendance APIs
export const attendanceAPI = {
  markAttendance: (data) => apiClient.post('/attendance/mark', data),
  getStudentAttendance: (params) => apiClient.get('/attendance/student', { params }),
  getClassAttendance: (params) => apiClient.get('/attendance/class', { params }),
  markTeacherAttendance: (data) => apiClient.post('/attendance/teacher', data),
  getTeachersAttendance: (params) => apiClient.get('/attendance/teacher', { params }),
};

// Exam APIs
export const examAPI = {
  getAllExams: (params) => apiClient.get('/exams', { params }),
  getExamById: (id) => apiClient.get(`/exams/${id}`),
  createExam: (data) => apiClient.post('/exams', data),
  addResults: (examId, data) => apiClient.post(`/exams/${examId}/results`, data),
  getExamResults: (examId) => apiClient.get(`/exams/${examId}/results`),
  getStudentResults: (params) => apiClient.get('/exams/results/student', { params }),
};
// Fee APIs
export const feeAPI = {
  createFee: (data) => apiClient.post('/fees', data),
  getStudentFees: (params) => apiClient.get('/fees/student', { params }),       
  recordPayment: (data) => apiClient.post('/fees/payment/record', data),        
};
// Notification APIs
export const notificationAPI = {
  sendNotification: (data) => apiClient.post('/notifications', data),
  getUserNotifications: (params) => apiClient.get('/notifications', { params }),
  markAsRead: (id) => apiClient.patch(`/notifications/${id}/read`),
};

// Materials APIs
export const materialAPI = {
  uploadMaterial: (formData) =>
    apiClient.post('/materials/upload', formData),
  getMaterialsBySubject: (params) => apiClient.get('/materials/subject', { params }),
  getMaterialsByClass: (classId) => apiClient.get(`/materials/class/${classId}`),
};

// Timetable APIs
export const timetableAPI = {
  getTimetableByClass: (classId) => apiClient.get(`/timetables/${classId}`),
  upsertTimetable: (data) => apiClient.post('/timetables', data),
};

export default apiClient;
