import React, { useState, useEffect } from 'react';
import { Table, Card, Typography, Select, message, Spin, Button, Space, Tag, Popconfirm, Tabs } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;

const Users = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('admin');
  const [activeUserTab, setActiveUserTab] = useState('student');

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    fetchUsers();
  }, [user, navigate]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/users');
      setUsers(response.data.users);
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to fetch users');  
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.put(`/users/${userId}/role`, { role: newRole });
      message.success('User role updated successfully');
      fetchUsers();
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to update role');  
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      await api.delete(`/users/${userId}`);
      message.success('User deleted successfully');
      fetchUsers();
    } catch (error) {
      message.error('Failed to delete user');
    }
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (_, record) => `${record.firstName} ${record.lastName}`,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role, record) => (
        <Select
          value={role}
          style={{ width: 120 }}
          onChange={(val) => handleRoleChange(record._id, val)}
          disabled={record._id === user.id} // prevent self-demotion directly here
        >
          <Option value="student">Student</Option>
          <Option value="teacher">Teacher</Option>
          <Option value="parent">Parent</Option>
          <Option value="admin">Admin</Option>
        </Select>
      ),
      filters: [
        { text: 'Admin', value: 'admin' },
        { text: 'Teacher', value: 'teacher' },
        { text: 'Student', value: 'student' },
        { text: 'Parent', value: 'parent' },
      ],
      onFilter: (value, record) => record.role === value,
    },
    {
      title: 'Account Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? 'Active' : 'Inactive'}
        </Tag>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          {record._id !== user.id && (
            <Popconfirm
              title="Delete the user"
              description="Are you sure you want to delete this user?"
              onConfirm={() => handleDeleteUser(record._id)}
              okText="Yes"
              cancelText="No"
            >
              <Button type="primary" danger icon={<DeleteOutlined />}>
                Delete
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  if (user?.role !== 'admin') {
    return null; // Will navigate away anyway
  }

  const admins = users.filter(u => u.role === 'admin');
  const students = users.filter(u => u.role === 'student');
  const teachers = users.filter(u => u.role === 'teacher');
  const parents = users.filter(u => u.role === 'parent');

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>User Management (Admin)</Title>
        <Text>Manage all registered users in the system. View records, update roles, and manage permissions.</Text>
      </div>

      <Card>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <Spin size="large" />
          </div>
        ) : (
          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            <TabPane tab="Admin" key="admin">
              <Table
                columns={columns}
                dataSource={admins}
                rowKey="_id"
                pagination={{ pageSize: 10 }}
              />
            </TabPane>
            <TabPane tab="User" key="user">
              <Tabs activeKey={activeUserTab} onChange={setActiveUserTab} type="card">
                <TabPane tab="Student" key="student">
                  <Table
                    columns={columns}
                    dataSource={students}
                    rowKey="_id"
                    pagination={{ pageSize: 10 }}
                  />
                </TabPane>
                <TabPane tab="Teacher" key="teacher">
                  <Table
                    columns={columns}
                    dataSource={teachers}
                    rowKey="_id"
                    pagination={{ pageSize: 10 }}
                  />
                </TabPane>
                <TabPane tab="Parents" key="parent">
                  <Table
                    columns={columns}
                    dataSource={parents}
                    rowKey="_id"
                    pagination={{ pageSize: 10 }}
                  />
                </TabPane>
              </Tabs>
            </TabPane>
          </Tabs>
        )}
      </Card>
    </div>
  );
};

export default Users;
