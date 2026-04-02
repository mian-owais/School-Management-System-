import React, { useState, useEffect } from 'react';
import { Card, Typography, Spin, message, Alert, Table, Select, Empty, Tag, Descriptions } from 'antd';
import { useSelector } from 'react-redux';
import { timetableAPI, classAPI } from '../api/client';

const { Title, Text } = Typography;

const Timetable = () => {
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);
  const [timetableData, setTimetableData] = useState(null);
  
  // For Admin/Teacher
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);

  useEffect(() => {
    if (user?.role === 'student') {
      fetchStudentClassAndTimetable();
    } else {
      fetchClasses();
    }
  }, [user]);

  const fetchClasses = async () => {
    try {
      const response = await classAPI.getAllClasses();
      setClasses(response.data.data);
    } catch (error) {
      console.error('Failed to fetch classes:', error);
    }
  };

  const fetchStudentClassAndTimetable = async () => {
    setLoading(true);
    try {
      const response = await classAPI.getAllClasses();
      const allClasses = response.data.data;
      const studentClass = allClasses.find(c => c.students && c.students.some(s => s._id === user.id || s === user.id));
      
      if (studentClass) {
        setSelectedClass(studentClass._id);
        fetchTimetable(studentClass._id);
      } else {
        setLoading(false);
      }
    } catch (error) {
      message.error('Failed to fetch your class information');
      setLoading(false);
    }
  };

  const fetchTimetable = async (classId) => {
    setLoading(true);
    try {
      const res = await timetableAPI.getTimetableByClass(classId);
      setTimetableData(res.data.data);
    } catch (error) {
      // Don't show error if it's just a 404 (no timetable created yet)
      if (error.response?.status !== 404) {
        message.warning('Could not load timetable at this time');
      }
      setTimetableData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleClassSelect = (classId) => {
    setSelectedClass(classId);
    fetchTimetable(classId);
  };

  const renderTimetable = () => {
    if (!timetableData || !timetableData.schedule || timetableData.schedule.length === 0) {
      return <Empty description="No timetable found for this class." />;
    }

    // Determine max periods to create dynamic columns
    let maxPeriods = 0;
    timetableData.schedule.forEach(dayInfo => {
      dayInfo.periods.forEach(p => {
         if (p.periodNo > maxPeriods) maxPeriods = p.periodNo;
      });
    });
    
    if (maxPeriods === 0) return <Empty description="No periods scheduled." />;

    const columns = [
      {
        title: 'Day',
        dataIndex: 'day',
        key: 'day',
        width: 120,
        render: (text) => <Text strong>{text}</Text>
      }
    ];

    for (let i = 1; i <= maxPeriods; i++) {
       columns.push({
         title: `Period ${i}`,
         dataIndex: `p${i}`,
         key: `p${i}`,
         render: (periodInfo) => {
            if (!periodInfo) return <Text type="secondary">-</Text>;
            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', background: '#fafafa', padding: '8px', borderRadius: '4px' }}>
                <Text strong style={{ color: '#1890ff' }}>{periodInfo.subject?.name || 'Subject'}</Text>
                {periodInfo.teacher && (
                   <Text type="secondary" style={{ fontSize: '12px' }}>
                     {periodInfo.teacher.firstName} {periodInfo.teacher.lastName}
                   </Text>
                )}
                <div style={{ fontSize: '11px', color: '#888', marginTop: '4px' }}>
                  {periodInfo.startTime} - {periodInfo.endTime}
                </div>
                {periodInfo.room && (
                  <Tag style={{ width: 'fit-content', marginTop: '4px' }}>Room: {periodInfo.room}</Tag>
                )}
              </div>
            );
         }
       });
    }

    const dataSource = timetableData.schedule.map(d => {
       const row = { key: d.day, day: d.day };
       d.periods.forEach(p => {
          row[`p${p.periodNo}`] = p;
       });
       return row;
    });

    const daysOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    dataSource.sort((a, b) => daysOrder.indexOf(a.day) - daysOrder.indexOf(b.day));

    return (
      <Table 
        columns={columns} 
        dataSource={dataSource} 
        pagination={false} 
        bordered
        size="middle"
        scroll={{ x: 'max-content' }}
      />
    );
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>Class Timetable</Title>
        <Text>View your weekly schedule of classes and subjects.</Text>
      </div>

      <Card>
        {(user?.role === 'admin' || user?.role === 'teacher') && (
          <div style={{ marginBottom: 20 }}>
             <Text strong style={{ marginRight: 10 }}>Select Class: </Text>
             <Select 
               placeholder="Choose a class to view its timetable" 
               style={{ width: 300 }} 
               onChange={handleClassSelect}
               value={selectedClass}
             >
               {classes.map(c => (
                 <Select.Option key={c._id} value={c._id}>{c.name} - {c.section}</Select.Option>
               ))}
             </Select>
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <Spin size="large" />
          </div>
        ) : (
          <div>
            {!selectedClass && user?.role === 'student' && (
               <Alert type="warning" message="You are not enrolled in any active class." showIcon />
            )}
            {selectedClass && renderTimetable()}
          </div>
        )}
      </Card>
    </div>
  );
};

export default Timetable;
