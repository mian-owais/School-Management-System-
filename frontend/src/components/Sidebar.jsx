import React from 'react';
import { Layout, Menu } from 'antd';
import {
  DashboardOutlined,
  BookOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
  DollarOutlined,
  TeamOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import './Sidebar.css';

const { Sider } = Layout;

const Sidebar = () => {
  const { user } = useSelector((state) => state.auth);

  const menuItems = [
    {
      key: 'dashboard',
      icon: <DashboardOutlined />,
      label: <Link to="/dashboard">Dashboard</Link>,
    },
    {
      key: 'classes',
      icon: <BookOutlined />,
      label: <Link to="/classes">Classes</Link>,
    },
    {
      key: 'attendance',
      icon: <CheckCircleOutlined />,
      label: <Link to="/attendance">Attendance</Link>,
    },
    {
      key: 'exams',
      icon: <FileTextOutlined />,
      label: <Link to="/exams">Exams & Results</Link>,
    },
    {
      key: 'fees',
      icon: <DollarOutlined />,
      label: <Link to="/fees">Fees</Link>,
    },
    {
      key: 'materials',
      icon: <BookOutlined />,
      label: <Link to="/materials">Course Materials</Link>,
    },
    {
      key: 'teachers',
      icon: <TeamOutlined />,
      label: <Link to="/teachers">Teachers</Link>,
      visible: user?.role === 'admin' || user?.role === 'teacher',
    },
    {
      key: 'students',
      icon: <TeamOutlined />,
      label: <Link to="/students">Students</Link>,
      visible: user?.role === 'admin' || user?.role === 'teacher',
    },
    {
      key: 'timetable',
      icon: <CalendarOutlined />,
      label: <Link to="/timetable">Timetable</Link>,
    },
    {
      key: 'users',
      icon: <TeamOutlined />,
      label: <Link to="/users">Users & Admin</Link>,
      visible: user?.role === 'admin',
    },
  ];

  const filteredItems = menuItems.filter((item) => item.visible !== false);

  return (
    <Sider className="sidebar" trigger={null} collapsible>
      <Menu
        mode="inline"
        defaultSelectedKeys={['dashboard']}
        items={filteredItems}
      />
    </Sider>
  );
};

export default Sidebar;
