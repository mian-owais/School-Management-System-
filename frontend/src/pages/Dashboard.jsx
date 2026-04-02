import React, { useState, useEffect } from 'react';
import { Layout, Row, Col, Card, Statistic, Button, Space, Typography, message } from 'antd';
import { 
  UserOutlined, 
  BookOutlined, 
  FileTextOutlined, 
  DollarOutlined, 
  TeamOutlined, 
  BarChartOutlined 
} from '@ant-design/icons';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

const { Content } = Layout;
const { Title, Text } = Typography;

const Dashboard = () => {
  const [studentStats, setStudentStats] = useState({ exams: 3, attendance: '92%', courses: 5 });
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    classes: 5,
    students: 150,
    teachers: 20,
    exams: 12,
    fees: 150000,
  });

  useEffect(() => {
    // If admin, we could fetch real statistics here
    if (user?.role === 'admin') {
      // Mocking fetch stats
      setStats({
        classes: 12,
        students: 450,
        teachers: 35,
        exams: 24,
        fees: 850000,
      });
    }
  }, [user]);

  const AdminDashboard = () => (
    <>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Total Students" value={stats.students} prefix={<UserOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Total Teachers" value={stats.teachers} prefix={<TeamOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Total Classes" value={stats.classes} prefix={<BookOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Revenue (Fees)" value={stats.fees} prefix={<DollarOutlined />} suffix="Rs" />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
        <Col xs={24} lg={12}>
          <Card title="Quick Admin Actions" bordered={false}>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <Button type="primary" block onClick={() => navigate('/users')}>
                Manage All Users (Approve / Role Assignment)
              </Button>
              <Button block onClick={() => navigate('/classes')}>
                Assign Teachers to Classes
              </Button>
              <Button block onClick={() => navigate('/fees')}>
                Manage Dues & Financial Records
              </Button>
              <Button block onClick={() => message.info('Parent Meeting module coming soon')}>
                Arrange Parent Meetings
              </Button>
            </Space>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="System Alerts & Performance" bordered={false}>
            <ul style={{ paddingLeft: '20px' }}>
              <li><Text type="danger">3 Students have poor recent test results. (Action Required)</Text></li>
              <li><Text type="warning">5 Teachers have pending attendance records.</Text></li>
              <li><Text type="success">Monthly Fee Collection is up by 15%.</Text></li>
              <li><Text>New Parent registrations awaiting approval (2).</Text></li>
            </ul>
          </Card>
        </Col>
      </Row>
    </>
  );

  const DefaultDashboard = () => (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic title="Classes" value={stats.classes} prefix={<BookOutlined />} />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic title="My Students/Mates" value={stats.students} prefix={<UserOutlined />} />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic title="Exams" value={stats.exams} prefix={<FileTextOutlined />} />
        </Card>
      </Col>
      {user?.role !== 'teacher' && (
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Fee Status" value={stats.fees} prefix={<DollarOutlined />} suffix="Rs" />
          </Card>
        </Col>
      )}
    </Row>
  );

  return (
    <Content style={{ padding: '24px' }}>
      <div className="dashboard-header" style={{ marginBottom: '24px' }}>
        <Title level={2}>Welcome, {user?.firstName}!</Title>
        <Text type="secondary">You are logged in as <strong>{user?.role.toUpperCase()}</strong></Text>
      </div>

      {user?.role === 'admin' ? <AdminDashboard /> : <DefaultDashboard />}
    </Content>
  );
};

export default Dashboard;
