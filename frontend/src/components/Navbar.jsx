import React, { useRef, useState } from 'react';
import { Layout, Dropdown, Avatar, Badge, message, Upload, Spin } from 'antd';
import { UserOutlined, BellOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { logout, loginSuccess } from '../slices/authSlice';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import './Navbar.css';

const { Header } = Layout;

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, token } = useSelector((state) => state.auth);
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleMenuClick = (e) => {
    if (e.key === 'logout') {
      handleLogout();
    } else if (e.key === 'profile') {
      navigate('/profile');
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Check file type
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
    if (!isJpgOrPng) {
      message.error('You can only upload JPG/PNG file!');
      return;
    }

    // Check size (< 5MB)
    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      message.error('Image must be smaller than 5MB!');
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('profileImage', file);

      const response = await api.post('/auth/upload-profile-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.user) {
        dispatch(loginSuccess({ user: response.data.user, token }));
        message.success('Profile picture updated successfully!');
      }
    } catch (error) {
      console.error('Error uploading image', error);
      message.error(error.response?.data?.message || 'Failed to upload profile picture');
    } finally {
      setUploading(false);
      // Reset input so the same file could be selected again
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <Header className="navbar">
      <div className="navbar-brand">
        <h2>School Management System</h2>
      </div>
      <div className="navbar-right">
        <Badge count={5} showZero>
          <BellOutlined className="navbar-icon" />
        </Badge>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ position: 'relative', cursor: 'pointer' }} onClick={handleAvatarClick} title="Click to upload profile picture">
            {uploading ? (
              <Avatar size={40} icon={<Spin size="small" />} />
            ) : (
              <Avatar size={40} src={user?.profileImage} icon={!user?.profileImage && <UserOutlined />} />
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              accept="image/png, image/jpeg" 
              onChange={handleFileChange} 
            />
          </div>
          <Dropdown menu={{
            items: [
              { key: 'profile', label: 'Profile' },
              { key: 'logout', label: 'Logout' }
            ],
            onClick: handleMenuClick
          }}>
            <span className="navbar-user" style={{ cursor: 'pointer' }}>{user?.firstName}</span>
          </Dropdown>
        </div>
      </div>
    </Header>
  );
};

export default Navbar;
