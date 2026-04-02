const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_HOST,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Send email helper
const sendEmail = async (email, subject, htmlContent) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: subject,
      html: htmlContent,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.response);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};

// Email templates
const emailTemplates = {
  welcomeStudent: (firstName, email, password) => `
    <h2>Welcome to School Management System</h2>
    <p>Dear ${firstName},</p>
    <p>Your account has been created successfully.</p>
    <p><strong>Login Credentials:</strong></p>
    <p>Email: ${email}</p>
    <p>Temporary Password: ${password}</p>
    <p>Please login and change your password.</p>
  `,

  examNotification: (studentName, examTitle, examDate) => `
    <h2>Exam Notification</h2>
    <p>Dear ${studentName},</p>
    <p>This is to inform you about an upcoming exam:</p>
    <p><strong>Exam: ${examTitle}</strong></p>
    <p><strong>Date: ${examDate}</strong></p>
    <p>Please prepare well for the exam.</p>
  `,

  feeReminder: (studentName, amount, dueDate) => `
    <h2>Fee Payment Reminder</h2>
    <p>Dear ${studentName},</p>
    <p>This is a reminder for your fee payment.</p>
    <p><strong>Amount Due: Rs. ${amount}</strong></p>
    <p><strong>Due Date: ${dueDate}</strong></p>
    <p>Please make the payment on time.</p>
  `,

  resultNotification: (studentName, examTitle, marks, totalMarks) => `
    <h2>Exam Results</h2>
    <p>Dear ${studentName},</p>
    <p>Your exam results are now available.</p>
    <p><strong>Exam: ${examTitle}</strong></p>
    <p><strong>Marks: ${marks} / ${totalMarks}</strong></p>
    <p>Login to view detailed results.</p>
  `,

  leaveApproved: (studentName, startDate, endDate) => `
    <h2>Leave Approved</h2>
    <p>Dear ${studentName},</p>
    <p>Your leave request has been approved.</p>
    <p><strong>From: ${startDate}</strong></p>
    <p><strong>To: ${endDate}</strong></p>
  `,
};

module.exports = { sendEmail, emailTemplates };
