import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Select, DatePicker, message, Card, Space, Statistic, Row, Col } from 'antd';
import { PlusOutlined, DollarOutlined, CheckOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { feeAPI } from '../api/client';

const Fees = () => {
  const [fees, setFees] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchFees();
  }, []);

  const fetchFees = async () => {
    try {
      setLoading(true);
      const response = await feeAPI.getStudentFees({});
      setFees(response.data.data);
      setSummary(response.data.summary);
    } catch (error) {
      message.error('Failed to fetch fees');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFee = async (values) => {
    try {
      await feeAPI.createFee(values);
      message.success('Fee record created successfully');
      setIsModalVisible(false);
      form.resetFields();
      fetchFees();
    } catch (error) {
      message.error('Failed to create fee record');
    }
  };

  const columns = [
    {
      title: 'Student',
      dataIndex: ['student', 'firstName'],
      key: 'student',
    },
    {
      title: 'Month',
      dataIndex: 'month',
      key: 'month',
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount) => `Rs. ${amount}`,
    },
    {
      title: 'Due Date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const colors = { paid: '#52c41a', pending: '#faad14', overdue: '#f5222d' };
        return <span style={{ color: colors[status] }}>{status.toUpperCase()}</span>;
      },
    },
  ];

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Fees"
              value={summary.totalFees || 0}
              prefix={<DollarOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Paid"
              value={summary.totalPaid || 0}
              prefix={<CheckOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Pending"
              value={summary.totalPending || 0}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Overdue"
              value={summary.totalOverdue || 0}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="Fee Records"
        extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalVisible(true)}>Create Fee</Button>}
      >
        <Table
          columns={columns}
          dataSource={fees}
          loading={loading}
          rowKey="_id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title="Create Fee Record"
        visible={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={handleCreateFee} layout="vertical">
          <Form.Item name="studentId" label="Student" rules={[{ required: true }]}>
            <Select placeholder="Select student" />
          </Form.Item>
          <Form.Item name="classId" label="Class" rules={[{ required: true }]}>
            <Select placeholder="Select class" />
          </Form.Item>
          <Form.Item name="amount" label="Amount (Rs)" rules={[{ required: true }]}>
            <InputNumber min={0} placeholder="Enter amount" />
          </Form.Item>
          <Form.Item name="month" label="Month" rules={[{ required: true }]}>
            <Select 
              options={[
                { label: 'January', value: 'January' },
                { label: 'February', value: 'February' },
                { label: 'March', value: 'March' },
                { label: 'April', value: 'April' },
                { label: 'May', value: 'May' },
                { label: 'June', value: 'June' },
                { label: 'July', value: 'July' },
                { label: 'August', value: 'August' },
                { label: 'September', value: 'September' },
                { label: 'October', value: 'October' },
                { label: 'November', value: 'November' },
                { label: 'December', value: 'December' },
              ]} 
            />
          </Form.Item>
          <Form.Item name="dueDate" label="Due Date" rules={[{ required: true }]}>
            <DatePicker />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            Create Fee
          </Button>
        </Form>
      </Modal>
    </div>
  );
};

export default Fees;
