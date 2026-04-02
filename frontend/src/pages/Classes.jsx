import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Button, Modal, Form, Input, Select, InputNumber, message, Space, Popconfirm, Card, Typography, List } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, BookOutlined } from '@ant-design/icons';
import api, { classAPI } from '../api/client';
import { useSelector } from 'react-redux';

const { Option } = Select;
const { Text } = Typography;

const Classes = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchClasses();
    if (user?.role === 'admin') {
      fetchTeachers();
    }
  }, [user]);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const response = await classAPI.getAllClasses();
      const allClasses = response.data.data;
      
      if (user?.role === 'student' && user?.id) {
         // Filter to only show the class the student is registered in.
         const studentClasses = allClasses.filter(c => c.students && c.students.some(s => s._id === user.id || s === user.id));
         setClasses(studentClasses);
      } else {
         setClasses(allClasses);
      }
    } catch (error) {
      console.error(error);
      message.error(error.response?.data?.message || 'Failed to fetch classes');
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const response = await api.get('/users');
      const allUsers = response.data.users || [];
      setTeachers(allUsers.filter(u => u.role === 'teacher'));
    } catch (error) {
      console.error('Failed to fetch teachers:', error);
    }
  };

  const handleAddClass = () => {
    setEditingId(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEditClass = (record) => {
    setEditingId(record._id);
    form.setFieldsValue({
      name: record.name,
      section: record.section,
      classTeacher: record.classTeacher?._id,
      capacity: record.capacity,
      academicYear: record.academicYear
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await classAPI.deleteClass(id);
      message.success('Class deleted successfully');
      fetchClasses();
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to delete class');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingId) {
        await classAPI.updateClass(editingId, values);
        message.success('Class updated successfully');
      } else {
        await classAPI.createClass(values);
        message.success('Class created successfully');
      }
      setIsModalVisible(false);
      fetchClasses();
    } catch (error) {
      if (error.errorFields) {
         return;
      }
      if (error.response) {
        message.error(error.response.data.message || 'Operation failed');
      } else {
        message.error('An unexpected error occurred');
      }
    }
  };

  const columns = [
    {
      title: 'Class Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Section',
      dataIndex: 'section',
      key: 'section',
    },
    {
      title: 'Class Teacher',
      key: 'classTeacher',
      render: (_, record) => record.classTeacher ? `${record.classTeacher.firstName} ${record.classTeacher.lastName}` : 'Not Assigned',
    },
    {
      title: 'Students Registered',
      dataIndex: 'students',
      key: 'students',
      render: (students) => students?.length || 0,
    }
  ];

  // Admins/Teachers get capacity column, students don't usually need to see max capacity in grid but it doesn't hurt. 
  // Let's add capacity and actions conditionally.
  if (user?.role === 'admin' || user?.role === 'teacher') {
    columns.push({
      title: 'Capacity',
      dataIndex: 'capacity',
      key: 'capacity',
    });
    columns.push({
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button type="default" size="small" icon={<EyeOutlined />} onClick={() => navigate(`/classes/${record._id}`)}>
            Manage Section
          </Button>
          {(user?.role === 'admin' || user?.role === 'teacher') && (
            <Button type="primary" size="small" icon={<EditOutlined />} onClick={() => handleEditClass(record)}>
              Edit
            </Button>
          )}
          {user?.role === 'admin' && (
            <Popconfirm
              title="Delete Class"
              description="Are you sure you want to delete this class?"
              onConfirm={() => handleDelete(record._id)}
            >
              <Button type="primary" danger size="small" icon={<DeleteOutlined />}>
                Delete
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    });
  }

  return (
    <Card
      title={user?.role === 'student' ? 'My Class & Section' : 'Classes'}
      extra={
        (user?.role === 'admin' || user?.role === 'teacher') && (
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAddClass}>
            Add Class
          </Button>
        )
      }
    >
      <Table
        columns={columns}
        dataSource={classes}
        loading={loading}
        rowKey="_id"
        pagination={{ pageSize: 10 }}
        expandable={user?.role === 'student' ? {
          expandedRowRender: (record) => (
            <div style={{ padding: '20px', background: '#fafafa', borderRadius: '8px' }}>
              <h3>Subjects Taught</h3>
              {record.subjects && record.subjects.length > 0 ? (
                <List
                  grid={{ gutter: 16, column: 3 }}
                  dataSource={record.subjects}
                  renderItem={subject => (
                    <List.Item>
                      <Card size="small" title={<><BookOutlined /> {subject.name}</>} bordered={false}>
                         <Text type="secondary">Subject Code:</Text> {subject.code} <br/>
                         <Text type="secondary">Taught by:</Text> {subject.teacher ? `${subject.teacher.firstName} ${subject.teacher.lastName}` : 'Not Assigned'}
                      </Card>
                    </List.Item>
                  )}
                />
              ) : (
                <Text>No subjects assigned yet.</Text>
              )}
            </div>
          )
        } : undefined}
      />

      <Modal
        title={editingId ? 'Edit Class' : 'Add New Class'}
        open={isModalVisible}
        onOk={handleSubmit}
        onCancel={() => setIsModalVisible(false)}
        okText={editingId ? 'Update' : 'Create'}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="Class Name"
            rules={[{ required: true, message: 'Please enter class name (e.g., Grade 10)' }]}
          >
            <Input placeholder="e.g., Grade 10" />
          </Form.Item>

          <Form.Item
            name="section"
            label="Section"
            rules={[{ required: true, message: 'Please enter section' }]}       
          >
            <Input placeholder="e.g., A, B, C" />
          </Form.Item>

          <Form.Item
            name="classTeacher"
            label="Class Teacher"
            rules={[{ required: true, message: 'Please select an existing teacher from the list' }]}
          >
            <Select
              placeholder={teachers.length === 0 ? "No teachers found. Please register a Teacher first." : "Select a teacher from dropdown"}
              showSearch
              disabled={teachers.length === 0}
              notFoundContent="No teacher found. Please create a teacher in Users & Admin."
              optionFilterProp="label"
              options={teachers.map(t => ({
                label: `${t.firstName} ${t.lastName}`,
                value: t._id
              }))}
            />
          </Form.Item>

          <Form.Item
            name="capacity"
            label="Capacity"
            rules={[{ required: true, message: 'Please enter class capacity' }]}            initialValue={30}
          >
            <InputNumber min={1} max={200} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="academicYear"
            label="Academic Year"
            rules={[{ required: true, message: 'Please enter academic year' }]} 
            initialValue={`${new Date().getFullYear()}-${new Date().getFullYear() + 1}`}
          >
            <Input placeholder="e.g., 2024-2025" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default Classes;

