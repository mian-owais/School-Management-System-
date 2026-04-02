import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Card, Typography, message, Tag, Tooltip, Button, Modal, Form, Input, Select, Space, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { userAPI, classAPI } from '../api/client';
import { useSelector } from 'react-redux';

const { Title, Text } = Typography;
const { Option } = Select;

const Students = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    if (user?.role === 'student') {
      navigate('/dashboard');
      return;
    }
    fetchStudents();
    fetchClasses();
  }, [user, navigate]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await userAPI.getStudents();
      setStudents(response.data.students);
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await classAPI.getAllClasses();
      setClasses(response.data.data);
    } catch (error) {
      console.error('Failed to fetch classes:', error);
    }
  };

  const handleAddStudent = () => {
    setEditingId(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEditStudent = (record) => {
    setEditingId(record._id);
    form.setFieldsValue({
      enrollmentNumber: record.enrollmentNumber,
      firstName: record.firstName,
      lastName: record.lastName,
      email: record.email,
      classId: record.class?._id,
      password: '' // Keep empty so we don't accidentally send old hashes
    });
    setIsModalVisible(true);
  };

  const handleDeleteStudent = async (id) => {
    try {
      setLoading(true);
      await userAPI.deleteUser(id);
      message.success('Student deleted successfully');
      fetchStudents();
    } catch (error) {
       message.error('Failed to delete student');
    } finally {
       setLoading(false);
    }
  };

  const handleModalSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      
      if (editingId) {
        // If password is blank, remove it so it's not overridden empty
        const payload = { ...values };
        if (!payload.password) delete payload.password;
        await userAPI.adminUpdateUser(editingId, payload);
        message.success('Student updated successfully!');
      } else {
        await userAPI.adminCreateUser({ ...values, role: 'student' });
        message.success('Student added successfully!');
      }
      
      setIsModalVisible(false);
      fetchStudents();
    } catch (error) {
      message.error(error.response?.data?.message || 'Action failed');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: 'Roll No',
      dataIndex: 'enrollmentNumber',
      key: 'enrollmentNumber',
      render: (text) => text ? <Text strong>{text}</Text> : 'N/A',
    },
    {
      title: 'Student Name',
      key: 'name',
      render: (_, record) => `${record.firstName} ${record.lastName}`,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Class & Section',
      key: 'classInfo',
      render: (_, record) => record.class ? <Tag color="blue">{record.class.name} - {record.class.section}</Tag> : <Text type="warning">Unassigned</Text>,
      filters: Array.from(new Set(students.map(s => s.class?.name).filter(Boolean))).map(name => ({ text: name, value: name })),
      onFilter: (value, record) => record.class?.name === value,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => user?.role === 'admin' ? (
        <Space>
           <Button type="primary" size="small" icon={<EditOutlined />} onClick={() => handleEditStudent(record)}>
              Edit
            </Button>
            <Popconfirm title="Delete Student?" onConfirm={() => handleDeleteStudent(record._id)}>
              <Button type="primary" danger size="small" icon={<DeleteOutlined />}>
                Delete
              </Button>
            </Popconfirm>
        </Space>
      ) : null,
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <Title level={2}>Students Directory</Title>
          <Text>Manage all registered students, assign them to classes, and view their credentials.</Text>
        </div>
        {user?.role === 'admin' && (
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAddStudent} size="large">
            Add New Student
          </Button>
        )}
      </div>

      <Card>
        <Table
          columns={columns}
          dataSource={students}
          rowKey="_id"
          pagination={{ pageSize: 12 }}
          loading={loading}
        />
      </Card>

      <Modal
        title={editingId ? "Edit Student Details" : "Register New Student"}
        open={isModalVisible}
        onOk={handleModalSubmit}
        onCancel={() => setIsModalVisible(false)}
        okText={editingId ? "Save Changes" : "Register Student"}
        confirmLoading={loading}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="enrollmentNumber" label="Registration / Roll Number" rules={[{ required: true, message: 'Please provide a roll/reg number' }]}>
            <Input placeholder="e.g. REG-001" />
          </Form.Item>

          <Form.Item name="firstName" label="First Name" rules={[{ required: true }]}>
            <Input placeholder="John" />
          </Form.Item>

          <Form.Item name="lastName" label="Last Name" rules={[{ required: true }]}>
            <Input placeholder="Doe" />
          </Form.Item>

          <Form.Item name="email" label="Student Login Email" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="student@school.com" />
          </Form.Item>

          <Form.Item name="password" label={editingId ? "New Password (leave blank to keep current)" : "Student Portal Password"} rules={[{ required: !editingId, min: 6 }]}>
            <Input.Password placeholder="Min 6 characters" />
          </Form.Item>

          <Form.Item name="classId" label="Assign to Class & Section" rules={[{ required: true }]}>
            <Select placeholder="Select a specific class and section">
              {classes.map(c => (
                <Option key={c._id} value={c._id}>{c.name} - Section {c.section}</Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Students;
