import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, InputNumber, message, Card, Space, DatePicker, Tabs, Tag, Collapse, Typography, Row, Col } from 'antd';
import { PlusOutlined, BookOutlined } from '@ant-design/icons';
import { examAPI, userAPI, classAPI } from '../api/client';
import { useSelector } from 'react-redux';

const { TabPane } = Tabs;
const { Panel } = Collapse;
const { Title, Text } = Typography;

const StudentSubjectResults = ({ studentId, subjectId }) => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      try {
        const response = await examAPI.getStudentResults({ studentId });
        const AllResults = response.data.data || [];
        // Filter by subject
        const subjectResults = AllResults.filter(r => (r.subject?._id || r.subject) === subjectId);
        setResults(subjectResults);
      } catch (error) {
        // ignore or message
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [studentId, subjectId]);

  const columns = [
    { title: 'Exam Title', dataIndex: ['exam', 'title'], key: 'title' },
    { title: 'Date', dataIndex: ['exam', 'examDate'], key: 'examDate', render: d => new Date(d).toLocaleDateString() },
    { title: 'Score', key: 'score', render: (_, r) => `${r.marksObtained} / ${r.totalMarks}` },
    { title: 'Percentage', dataIndex: 'percentage', key: 'percentage', render: p => `${p}%` },
    { title: 'Status', dataIndex: 'status', key: 'status', render: s => <Tag color={s === 'pass' ? 'green' : 'red'}>{s?.toUpperCase()}</Tag> },
  ];

  return <Table size="small" columns={columns} dataSource={results} rowKey="_id" loading={loading} pagination={false} />;
};

const StudentSubjects = ({ student, subjects }) => {
  return (
    <Collapse ghost>
      {(subjects || []).map(sub => (
        <Panel header={<Space><BookOutlined/> {sub.name} ({sub.code})</Space>} key={sub._id}>
          <StudentSubjectResults studentId={student._id} subjectId={sub._id} />
        </Panel>
      ))}
    </Collapse>
  );
};


const Exams = () => {
  const { user } = useSelector((state) => state.auth);
  const [exams, setExams] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [myResults, setMyResults] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [activeTab, setActiveTab] = useState('exams');
  const [form] = Form.useForm();

  useEffect(() => {
    fetchExams();
    if (user?.role === 'admin') {
      fetchTeachers();
      fetchClasses();
      setActiveTab('teachers');
    } else if (user?.role === 'teacher') {
       fetchClasses();
       setActiveTab('exams');
    } else if (user?.role === 'student') {
      fetchMyResults();
      setActiveTab('results');
    }
  }, [user]);

  const fetchExams = async () => {
    try {
      setLoading(true);
      const response = await examAPI.getAllExams();
      setExams(response.data.data || []);
    } catch (error) {
      if (error.response?.status !== 401 && error.response?.status !== 403) {   
        message.error('Failed to fetch exams');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const response = await userAPI.getTeachers();
      setTeachers(response.data.teachers || []);
    } catch (error) {
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await classAPI.getAllClasses();
      setClasses(response.data.data || []);
    } catch (error) {
    }
  };

  const fetchMyResults = async () => {
    try {
      setLoading(true);
      const response = await examAPI.getStudentResults({}); // Will use logged-in student's id
      setMyResults(response.data.data || []);
    } catch (error) {
      if (error.response?.status !== 401 && error.response?.status !== 403) {   
        message.error('Failed to fetch results');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateExam = async (values) => {
    try {
      await examAPI.createExam(values);
      message.success('Exam created successfully');
      setIsModalVisible(false);
      form.resetFields();
      fetchExams();
    } catch (error) {
      message.error('Failed to create exam');
    }
  };

  const onClassFilterChange = async (classId) => {
    try {
      setLoading(true);
      const response = classId ? await examAPI.getAllExams({ classId }) : await examAPI.getAllExams();
      setExams(response.data.data || []);
    } catch (e) {} finally { setLoading(false); }
  }

  // Common exam columns
  const examColumns = [
    { title: 'Exam Title', dataIndex: 'title', key: 'title' },
    { title: 'Subject', dataIndex: ['subject', 'name'], key: 'subject' },
    { title: 'Class & Section', key: 'class', render: (_, r) => `${r.class?.name || 'N/A'} - ${r.class?.section || 'N/A'}` },
    { title: 'Date', dataIndex: 'examDate', key: 'examDate', render: (date) => new Date(date).toLocaleDateString() },
    { title: 'Total / Passing', key: 'marks', render: (_, r) => `${r.totalMarks} / ${r.passingMarks}` }
  ];

  // Admin: Teacher columns
  const teacherColumns = [
    { title: 'Name', key: 'name', render: (_, r) => `${r.firstName} ${r.lastName}` },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Exams Conducted', key: 'count', render: (_, r) => exams.filter(e => e.createdBy?._id === r._id).length },
  ];

  const resultColumns = [
    { title: 'Exam Title', dataIndex: ['exam', 'title'], key: 'exam' },
    { title: 'Subject', dataIndex: ['subject', 'name'], key: 'subject' },
    { title: 'Marks Obtained', dataIndex: 'marksObtained', key: 'marksObtained', render: (marks, record) => (
        <Tag color={marks >= (record.exam?.passingMarks || record.totalMarks / 2) ? 'green' : 'red'}>  
          {marks} / {record.totalMarks || 100}
        </Tag>
      )
    },
    { title: 'Remarks', dataIndex: 'remarks', key: 'remarks' },
  ];

  return (
    <Card
      title="Exams & Results"
      extra={
        (user?.role === 'admin' || user?.role === 'teacher') && (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalVisible(true)}>
            Create Exam
          </Button>
        )
      }
    >
      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        {user?.role === 'admin' && (
          <>
            <TabPane tab="Teachers" key="teachers">
              <Table 
                dataSource={teachers}
                columns={teacherColumns}
                rowKey="_id"
                expandable={{
                  expandedRowRender: (record) => {
                    const teacherExams = exams.filter(e => e.createdBy?._id === record._id);
                    return (
                      <div style={{ margin: '10px 20px' }}>
                        <Title level={5}>Exams Conducted by {record.firstName}</Title>
                        <Table size="middle" dataSource={teacherExams} columns={examColumns} rowKey="_id" pagination={false} />
                      </div>
                    );
                  }
                }}
              />
            </TabPane>
            <TabPane tab="Students" key="students">
              <Collapse accordion>
                {(classes || []).map(cls => (
                  <Panel header={<Text strong>{cls.name} - Section {cls.section}</Text>} key={cls._id}>
                    <Table 
                      dataSource={cls.students || []} 
                      rowKey="_id"
                      columns={[
                        { title: 'Roll No', dataIndex: 'enrollmentNumber', key: 'enrollmentNumber' },
                        { title: 'Student Name', key: 'name', render: (_, r) => `${r.firstName} ${r.lastName}` },
                        { title: 'Email', dataIndex: 'email', key: 'email' }
                      ]}
                      expandable={{
                        expandedRowRender: (student) => (
                           <div style={{ margin: '10px 20px', padding: '10px', background: '#f9f9f9', borderRadius: '8px' }}>
                             <Title level={5}>Registered Subjects & Results</Title>
                             <StudentSubjects student={student} subjects={cls.subjects} />
                           </div>
                        )
                      }}
                    />
                  </Panel>
                ))}
              </Collapse>
            </TabPane>
          </>
        )}

        {(user?.role === 'admin' || user?.role === 'teacher') && (
          <TabPane tab="All Exams" key="exams">
            <div style={{ marginBottom: 16 }}>
               <Select placeholder="Filter by class" allowClear onChange={onClassFilterChange} style={{ width: 200 }}>
                  {(classes || []).map(c => (
                     <Select.Option key={c._id} value={c._id}>{c.name} - {c.section}</Select.Option>
                  ))}
               </Select>
            </div>
            <Table
              columns={examColumns}
              dataSource={exams}
              loading={loading}
              rowKey="_id"
              pagination={{ pageSize: 12 }}
            />
          </TabPane>
        )}

        {user?.role === 'student' && (
          <TabPane tab="My Grades" key="results">
            <Table
              columns={resultColumns}
              dataSource={myResults}
              loading={loading}
              rowKey="_id"
              pagination={{ pageSize: 10 }}
            />
          </TabPane>
        )}
      </Tabs>

      <Modal title="Create Exam" open={isModalVisible} onCancel={() => setIsModalVisible(false)} footer={null}>
        <Form form={form} onFinish={handleCreateExam} layout="vertical">        
          <Form.Item name="title" label="Exam Title (e.g., Quiz 1, Mid Exam)" rules={[{ required: true }]}>
            <Input placeholder="Enter exam title" />
          </Form.Item>
          <Form.Item name="classId" label="Class" rules={[{ required: true }]}>   
            <Select placeholder="Select class" onChange={(val) => {
                form.setFieldsValue({ subject: undefined });
            }}>
              {(classes || []).map(c => (
                 <Select.Option key={c._id} value={c._id}>{c.name} - {c.section}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item 
            noStyle 
            shouldUpdate={(prev, curr) => prev.classId !== curr.classId}
          >
            {({ getFieldValue }) => {
              const selectedClassId = getFieldValue('classId');
              const selectedClass = classes.find(c => c._id === selectedClassId);
              const subjectsOptions = selectedClass ? selectedClass.subjects : [];
              
              return (
                <Form.Item name="subject" label="Subject" rules={[{ required: true }]}>
                  <Select placeholder="Select subject" disabled={!selectedClassId}>
                    {(subjectsOptions || []).map(s => (
                       <Select.Option key={s._id} value={s._id}>{s.name}</Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              );
            }}
          </Form.Item>
          
          <Row gutter={16}>
             <Col span={12}>
                <Form.Item name="examDate" label="Exam Date" rules={[{ required: true }]}>
                  <DatePicker style={{ width: '100%' }} />
                </Form.Item>
             </Col>
             <Col span={6}>
                 <Form.Item name="startTime" label="Start Time" rules={[{ required: true }]}>
                   <Input type="time" />
                 </Form.Item>
             </Col>
             <Col span={6}>
                 <Form.Item name="endTime" label="End Time" rules={[{ required: true }]}>
                   <Input type="time" />
                 </Form.Item>
             </Col>
          </Row>
          
          <Row gutter={16}>
             <Col span={12}>
                <Form.Item name="totalMarks" label="Total Marks" rules={[{ required: true }]}>
                  <InputNumber min={1} style={{ width: '100%' }} />
                </Form.Item>
             </Col>
             <Col span={12}>
                <Form.Item name="passingMarks" label="Passing Marks" rules={[{ required: true }]}>
                  <InputNumber min={1} style={{ width: '100%' }} />
                </Form.Item>
             </Col>
          </Row>

          <Button type="primary" htmlType="submit" block>
            Create Exam
          </Button>
        </Form>
      </Modal>
    </Card>
  );
};

export default Exams;
