import React, { useState } from 'react';
import { Form, Input, Button, Card, message, Spin } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../api/client';
import { loginSuccess, loginFailure, setLoading } from '../slices/authSlice';
import './Login.css';

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const onFinish = async (values) => {
    try {
      setIsLoading(true);
      dispatch(setLoading(true));
      const response = await authAPI.login({
        email: values.email,
        password: values.password,
      });

      dispatch(loginSuccess({
        user: response.data.user,
        token: response.data.token,
      }));

      message.success('Login successful!');
      navigate('/dashboard');
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Login failed';
      dispatch(loginFailure(errorMsg));
      message.error(errorMsg);
    } finally {
      setIsLoading(false);
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="login-container">
      <Card className="login-card">
        <div className="login-header">
          <h1>School Management System</h1>
          <p>Login to your account</p>
        </div>

        <Spin spinning={isLoading}>
          <Form
            name="login"
            onFinish={onFinish}
            layout="vertical"
          >
            <Form.Item
              name="email"
              rules={[
                { required: true, message: 'Please input your email!' },
                { type: 'email', message: 'Please input a valid email!' },
              ]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="Email"
                size="large"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[
                { required: true, message: 'Please input your password!' },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Password"
                size="large"
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                block
                size="large"
                loading={isLoading}
              >
                Login
              </Button>
            </Form.Item>
          </Form>
        </Spin>

        <div className="login-links">
          <p>
            Don't have an account? <Link to="/register">Create Account</Link>
          </p>
        </div>
      </Card>
    </div>
  );
};

export default Login;
