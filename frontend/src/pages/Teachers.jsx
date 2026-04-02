import React, { useState, useEffect } from 'react';
import { Table, Card, Typography, message, Spin, Tag, Button, Modal, Form, Input, Select, Space, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { userAPI, classAPI } from '../api/client';
import { useSelector } from 'react-redux';

const { Title, Text } = Typography;
const { Option } = Select;

const Teachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const { user } = useSelector((state) => state.auth);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchTeachers();
    fetchClasses();
  }, []);

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const response = await userAPI.getTeachers();
      setTeachers(response.data.teachers);
    } catch (error) {
      message.error('Failed to fetch teachers');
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

  const handleAddTeacher = () => {
    setEditingId(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEditTeacher = (record) => {
    setEditingId(record._id);
    form.setFieldsValue({
      firstName: record.firstName,
      lastName: record.lastName,
      email: record.email,
      phone: record.phone,
      password: '',
      assignedClasses: record.assignedClasses?.map(c => c._id) || [],
      assignedSubjects: record.assignedSubjects || [] // Display tags
    });
    setIsModalVisible(true);
  };

  const handleDeleteTeacher = async (id) => {
    try {
      setLoading(true);
      await userAPI.deleteUser(id);
      message.success('Teacher deleted successfully');
      fetchTeachers();
    } catch (error) {
      message.error('Failed to delete teacher');
    } finally {
      setLoading(false);
    }
  };

  const handleModalSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      
      const payload = { ...values, role: 'teacher' };
      if (!payload.password) delete payload.password; // Don't override if blank

      if (editingId) {
        await userAPI.adminUpdateUser(editingId, payload);
        message.success('Teacher updated successfully!');
      } else {
        await userAPI.adminCreateUser(payload);
        message.success('Teacher added successfully!');
      }
      
      setIsModalVisible(false);
      fetchTeachers();
      // Wait a short bit to allow background class saving
      setTimeout(fetchTeachers, 1500); 
    } catch (error) {
      message.error(error.response?.data?.message || 'Action failed');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: 'Teacher Name',
      key: 'name',
      render: (_, record) => `${record.firstName} ${record.lastName}`,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Subjects / Expertise',
      key: 'subjects',
      render: (_, record) => {
        if (!record.assignedSubjects || record.assignedSubjects.length === 0) return <Text type="secondary">N/A</Text>;
        return record.assignedSubjects.map(sub => <Tag color="purple" key={sub}>{sub}</Tag>);
      }
    },
    {
      title: 'Assigned Classes',
      key: 'assignedClasses',
      render: (_, record) => {
        if (!record.assignedClasses || record.assignedClasses.length === 0) {
          return <Text type="secondary">None</Text>;
        }
        return (
          <>
            {record.assignedClasses.map((cls, idx) => (
              <Tag color="blue" key={cls._id || idx}>
                {cls.name} - {cls.section}
              </Tag>
            ))}
          </>
        );
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => user?.role === 'admin' ? (
        <Space>
           <Button type="primary" size="small" icon={<EditOutlined />} onClick={() => handleEditTeacher(record)}>
              Edit
            </Button>
            <Popconfirm title="Delete Teacher?" onConfirm={() => handleDeleteTeacher(record._id)}>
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
          <Title level={2}>Teachers Roster</Title>
          <Text>Manage all registered teachers, their credentials, subjects, and assigned classes.</Text>
        </div>
        {user?.role === 'admin' && (
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAddTeacher} size="large">
            Add New Teacher
          </Button>
        )}
      </div>

      <Card>
        <Table
          columns={columns}
          dataSource={teachers}
          rowKey="_id"
          pagination={{ pageSize: 12 }}
          loading={loading}
        />
      </Card>

      <Modal
        title={editingId ? "Edit Teacher Details" : "Register New Teacher"}
        open={isModalVisible}
        onOk={handleModalSubmit}
        onCancel={() => setIsModalVisible(false)}
        okText={editingId ? "Save Changes" : "Register Teacher"}
        confirmLoading={loading}
        width={600}
      >
        <Form form={form} layout="vertical">
          <div style={{ display: 'flex', gap: '16px' }}>
            <Form.Item name="firstName" label="First Name" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Input placeholder="John" />
            </Form.Item>
            <Form.Item name="lastName" label="Last Name" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Input placeholder="Smith" />
            </Form.Item>
          </div>

          <Form.Item name="email" label="Teacher Login Email" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="teacher@school.com" />
          </Form.Item>

          <div style={{ display: 'flex', gap: '16px' }}>
             <Form.Item name="phone" label="Phone Number" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Input placeholder="+1 234 567 8900" />
            </Form.Item>
            <Form.Item name="password" label={editingId ? "New Password (Optional)" : "Portal Password"} rules={[{ required: !editingId, min: 6 }]} style={{ flex: 1 }}>
              <Input.Password placeholder="Min 6 characters" />
            </Form.Item>
          </div>

          <Form.Item name="assignedSubjects" label="Teaching Subjects (Type & Press Enter)" help="e.g. Mathematics, Physics, English">
            <Select mode="tags" placeholder="e.g. Mathematics" />
          </Form.Item>

          <Form.Item name="assignedClasses" label="Assign to Classes / Sections" help="A teacher will be marked as the main teacher for the selected classes.">
             <Select mode="multiple" placeholder="Select classes and sections">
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

export default Teachers;
