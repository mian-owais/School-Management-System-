import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Select, DatePicker, message, Card, Tabs, Tag, Collapse } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { attendanceAPI, classAPI, userAPI } from '../api/client';
import { useSelector } from 'react-redux';

const Attendance = () => {
  const { user } = useSelector((state) => state.auth);
  const [attendance, setAttendance] = useState([]);
  const [teacherAttendance, setTeacherAttendance] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [activeTab, setActiveTab] = useState('student');
  const [form] = Form.useForm();

  useEffect(() => {
    if (user?.role === 'student') {
      fetchStudentAttendance();
    } else if (user?.role === 'admin' || user?.role === 'teacher') {
      fetchClasses();
      if (user?.role === 'admin') {
        fetchTeachersAndAttendance();
      }
    }
  }, [user]);

  const fetchStudentAttendance = async () => {
    try {
      setLoading(true);
      const response = await attendanceAPI.getStudentAttendance({});
      setAttendance(response.data.data);
    } catch (error) {
      if (error.response?.status !== 401 && error.response?.status !== 403) {
        message.error('Failed to fetch attendance');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await classAPI.getAllClasses();
      setClasses(response.data.data || []);
    } catch (error) {
      message.error('Failed to fetch classes');
    }
  };

  const fetchTeachersAndAttendance = async () => {
    try {
      setLoading(true);
      const [teachersRes, attrRes] = await Promise.all([
        userAPI.getTeachers(),
        attendanceAPI.getTeachersAttendance()
      ]);
      setTeachers(teachersRes.data.teachers || []);
      setTeacherAttendance(attrRes.data.data || []);
    } catch (error) {
      message.error('Failed to fetch teachers attendance');
    } finally {
      setLoading(false);
    }
  };

  const fetchClassAttendance = async (classId) => {
    try {
      setLoading(true);
      const response = await attendanceAPI.getClassAttendance({ classId, date: new Date().toISOString() });
      setAttendance(response.data.data);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAttendance = async (values) => {
    try {
      if (activeTab === 'teacher') {
        await attendanceAPI.markTeacherAttendance({
          teacherId: values.teacherId,
          date: values.date,
          status: values.status
        });
        fetchTeachersAndAttendance();
      } else {
        await attendanceAPI.markAttendance({
          students: [values.studentId],
          classId: values.classId,
          date: values.date,
          status: values.status
        });
      }
      message.success('Attendance marked successfully');
      setIsModalVisible(false);
      form.resetFields();
    } catch (error) {
      message.error('Failed to mark attendance');
    }
  };

  const columns = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const colors = { present: 'green', absent: 'red', leave: 'orange' };
        return <Tag color={colors[status]}>{status?.toUpperCase()}</Tag>;
      },
    }
  ];

  const teacherColumns = [
    {
      title: 'Teacher',
      key: 'teacherName',
      render: (_, record) => `${record.teacher?.firstName} ${record.teacher?.lastName}`,
    },
    ...columns
  ];

  return (
    <Card
      title="Attendance Records"
      extra={
        (user?.role === 'admin' || user?.role === 'teacher') && (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalVisible(true)}>
            Mark Attendance
          </Button>
        )
      }
    >
      {user?.role === 'admin' ? (
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <Tabs.TabPane tab="Teachers" key="teacher">
            <Table
              columns={teacherColumns}
              dataSource={teacherAttendance}
              rowKey="_id"
              loading={loading}
              pagination={{ pageSize: 12 }}
            />
          </Tabs.TabPane>
          <Tabs.TabPane tab="Students" key="student">
            <Collapse accordion>
              {(classes || []).map(cls => (
                <Collapse.Panel header={`${cls.name} - ${cls.section}`} key={cls._id}>
                  <Button onClick={() => fetchClassAttendance(cls._id)} style={{ marginBottom: 16 }}>
                    Load Attendance
                  </Button>
                  <Table
                    columns={[
                      { title: 'Student', key: 'student', render: (_, r) => `${r.student?.firstName} ${r.student?.lastName}` },
                      ...columns
                    ]}
                    dataSource={attendance.filter(a => a.class === cls._id || (a.class && a.class._id === cls._id))}
                    rowKey="_id"
                    loading={loading}
                  />
                </Collapse.Panel>
              ))}
            </Collapse>
          </Tabs.TabPane>
        </Tabs>
      ) : (
        <Table
          columns={columns}
          dataSource={attendance}
          loading={loading}
          rowKey="_id"
          pagination={{ pageSize: 12 }}
        />
      )}

      <Modal
        title="Mark Attendance"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={handleMarkAttendance} layout="vertical">
          {activeTab === 'teacher' ? (
            <Form.Item name="teacherId" label="Teacher" rules={[{ required: true }]}>
              <Select placeholder="Select teacher">
                {(teachers || []).map(t => (
                  <Select.Option key={t._id} value={t._id}>{t.firstName} {t.lastName}</Select.Option>
                ))}
              </Select>
            </Form.Item>
          ) : (
             <>
              <Form.Item name="classId" label="Class" rules={[{ required: true }]}>
                <Select placeholder="Select class" onChange={(val) => {
                  const selectedClass = classes.find(c => c._id === val);
                  setStudents(selectedClass ? selectedClass.students : []);
                  form.setFieldsValue({ studentId: undefined });
                }}>
                  {(classes || []).map(c => (
                    <Select.Option key={c._id} value={c._id}>{c.name} - {c.section}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item name="studentId" label="Student" rules={[{ required: true }]}>
                 <Select placeholder="Select student">
                    {(students || []).map(s => (
                       <Select.Option key={s._id} value={s._id}>{s.firstName} {s.lastName}</Select.Option>
                    ))}
                 </Select>
              </Form.Item>
             </>
          )}
          <Form.Item name="date" label="Date" rules={[{ required: true }]}>
            <DatePicker />
          </Form.Item>
          <Form.Item name="status" label="Status" rules={[{ required: true }]}>
            <Select options={[
              { label: 'Present', value: 'present' },
              { label: 'Absent', value: 'absent' },
              { label: 'Leave', value: 'leave' },
            ]} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            Mark Attendance
          </Button>
        </Form>
      </Modal>
    </Card>
  );
};

export default Attendance;
