import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Table, Button, Switch, InputNumber, Select, message, Spin, Typography, Card, Tag } from 'antd';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';
import api from '../api/client';

const { Title, Text } = Typography;
const { Option } = Select;

const ClassDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [classInfo, setClassInfo] = useState(null);
  const [records, setRecords] = useState([]);

  useEffect(() => {
    fetchClassData();
  }, [id]);

  const fetchClassData = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/class-records/${id}`);
      setClassInfo(res.data.classInfo);
      setRecords(res.data.records);
    } catch (e) {
      message.error('Failed to load class details');
      navigate('/classes');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRecord = async (recordId, field, value) => {
    // Optimistic update
    setRecords(records.map(r => r.id === recordId ? { ...r, [field]: value } : r));
    
    try {
      await api.put(`/class-records/record/${recordId}`, { [field]: value });
    } catch (e) {
      message.error(`Failed to update ${field}`);
      fetchClassData(); // Revert on failure
    }
  };

  const columns = [
    {
      title: 'Roll No',
      dataIndex: 'enrollmentNumber',
      key: 'enrollmentNumber',
      fixed: 'left',
      width: 100,
      render: (text) => <Text strong>{text}</Text>
    },
    {
      title: 'Student Name',
      dataIndex: 'name',
      key: 'name',
      fixed: 'left',
      width: 180,
    },
    {
      title: 'Today\'s Attendance',
      dataIndex: 'todayAttendance',
      key: 'todayAttendance',
      width: 150,
      render: (text, record) => (
        <Select 
          value={text} 
          style={{ width: '100%' }}
          onChange={(val) => handleUpdateRecord(record.id, 'todayAttendance', val)}
          status={text === 'not_marked' ? 'warning' : ''}
        >
          <Option value="not_marked">Not Marked</Option>
          <Option value="present">Present</Option>
          <Option value="absent">Absent</Option>
        </Select>
      )
    },
    {
      title: 'Absent / Present Total',
      key: 'attendanceCounts',
      width: 180,
      render: (_, record) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Text type="success" style={{ fontSize: '10px' }}>Present</Text>
            <InputNumber 
              size="small" min={0} value={record.attendancePresent} 
              onChange={(val) => handleUpdateRecord(record.id, 'attendancePresent', val)} 
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Text type="danger" style={{ fontSize: '10px' }}>Absent</Text>
            <InputNumber 
              size="small" min={0} value={record.attendanceAbsent} 
              onChange={(val) => handleUpdateRecord(record.id, 'attendanceAbsent', val)} 
            />
          </div>
        </div>
      )
    },
    {
      title: 'Quiz 1',
      dataIndex: 'quiz1',
      width: 90,
      render: (text, record) => (
        <InputNumber size="small" min={0} max={100} value={text} onChange={(val) => handleUpdateRecord(record.id, 'quiz1', val)} />
      )
    },
    {
      title: 'Quiz 2',
      dataIndex: 'quiz2',
      width: 90,
      render: (text, record) => (
        <InputNumber size="small" min={0} max={100} value={text} onChange={(val) => handleUpdateRecord(record.id, 'quiz2', val)} />
      )
    },
    {
      title: 'Quiz 3',
      dataIndex: 'quiz3',
      width: 90,
      render: (text, record) => (
        <InputNumber size="small" min={0} max={100} value={text} onChange={(val) => handleUpdateRecord(record.id, 'quiz3', val)} />
      )
    },
    {
      title: 'Quiz 4',
      dataIndex: 'quiz4',
      width: 90,
      render: (text, record) => (
        <InputNumber size="small" min={0} max={100} value={text} onChange={(val) => handleUpdateRecord(record.id, 'quiz4', val)} />
      )
    },
    {
      title: 'Fee Status',
      dataIndex: 'feeSubmitted',
      key: 'feeSubmitted',
      width: 120,
      render: (text, record) => (
        <Switch 
          checkedChildren="Paid" 
          unCheckedChildren="Pending" 
          checked={text}
          onChange={(val) => handleUpdateRecord(record.id, 'feeSubmitted', val)}
          style={{ background: text ? '#52c41a' : '#ff4d4f' }}
        />
      )
    }
  ];

  if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}><Spin size="large" /></div>;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px', gap: '15px' }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/classes')} />
        <Title level={2} style={{ margin: 0 }}>
          {classInfo?.name} <Tag color="blue" style={{ fontSize: '16px', marginLeft: '10px' }}>Section {classInfo?.section}</Tag>
        </Title>
      </div>
      
      <Card>
        <div style={{ marginBottom: '15px', color: '#666' }}>
          <Text strong>Class Teacher: </Text> {classInfo?.classTeacher?.firstName} {classInfo?.classTeacher?.lastName}
          <span style={{ margin: '0 15px' }}>|</span>
          <Text strong>Academic Year: </Text> {classInfo?.academicYear}
          <span style={{ margin: '0 15px' }}>|</span>
          <Text strong>Total Students Registered: </Text> {records.length} / {classInfo?.capacity}
        </div>
        
        <Table 
          columns={columns} 
          dataSource={records} 
          rowKey="id" 
          pagination={false}
          scroll={{ x: 1200 }}
          bordered
          size="middle"
        />
      </Card>
    </div>
  );
};

export default ClassDetails;
