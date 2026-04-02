import React, { useState, useEffect } from 'react';
import { Table, Button, Upload, Modal, Form, Input, Select, message, Card, Space, Tag, Collapse, Typography } from 'antd';
import { UploadOutlined, DeleteOutlined, DownloadOutlined, FolderOpenOutlined } from '@ant-design/icons';
import { materialAPI, classAPI } from '../api/client';
import { useSelector } from 'react-redux';

const { Option } = Select;
const { Panel } = Collapse;
const { Title, Text } = Typography;

const Materials = () => {
  const { user } = useSelector((state) => state.auth);
  const [materials, setMaterials] = useState([]);
  const [allMaterials, setAllMaterials] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  
  // For modal dynamically showing subjects
  const [selectedModalClassId, setSelectedModalClassId] = useState(null);

  useEffect(() => {
    fetchClasses();
    fetchAllMaterials();
  }, [user]);

  const fetchClasses = async () => {
    try {
      const response = await classAPI.getAllClasses();
      setClasses(response.data.data);
    } catch (error) {
      console.error('Failed to fetch classes:', error);
    }
  };

  const fetchAllMaterials = async () => {
     try {
       setLoading(true);
       const response = await materialAPI.getMaterialsBySubject({});
       setAllMaterials(response.data.data || []);
       setMaterials(response.data.data || []);
     } catch (error) {
       console.error(error);
     } finally {
        setLoading(false);
     }
  };

  const normFile = (e) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };

  const handleUpload = async (values) => {
    try {
      const formData = new FormData();
      formData.append('title', values.title);
      formData.append('description', values.description || '');
      
      if (values.classId) {
        formData.append('classId', values.classId);
      }
      if (values.subjectId) {
        const sid = Array.isArray(values.subjectId) ? values.subjectId[0] : values.subjectId;
        formData.append('subjectId', sid);
      }

      if (values.file && values.file[0]) {
        formData.append('file', values.file[0].originFileObj);
      } else {
        return message.error('Please select a file to upload.');
      }

      await materialAPI.uploadMaterial(formData);
      message.success('Material uploaded successfully');
      setIsModalVisible(false);
      form.resetFields();
      fetchAllMaterials();
      fetchClasses();
    } catch (error) {
      console.error("Upload error:", error);
      message.error(error.response?.data?.message || 'Failed to upload material');
    }
  };

  const handleDelete = async (id) => {
    try {
      message.loading({ content: 'Deleting...', key: 'delete' });
      await materialAPI.deleteMaterial(id);
      message.success({ content: 'Material deleted successfully', key: 'delete' });
      fetchAllMaterials();
    } catch (error) {
      message.error({ content: 'Failed to delete material', key: 'delete' });
    }
  };

  const columns = [
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: 'Subject',
      dataIndex: ['subject', 'name'],
      key: 'subjectName',
      render: (name) => name ? <Tag color="geekblue">{name}</Tag> : 'N/A'
    },
    {
      title: 'Target Grade',
      key: 'targetGrade',
      render: (_, r) => r.class && r.class.name ? <Tag color="purple">{r.class.name}</Tag> : 'Global'
    },
    {
      title: 'Type',
      dataIndex: 'fileType',
      key: 'fileType',
      render: (type) => <Tag color="blue">{type?.toUpperCase() || 'FILE'}</Tag>,    },
    {
      title: 'Uploaded By',
      dataIndex: 'uploadedBy',
      key: 'uploadedBy',
      render: (uploadedBy) => uploadedBy ? `${uploadedBy.firstName} ${uploadedBy.lastName}` : 'N/A'
    },
    {
      title: 'Date',
      dataIndex: 'uploadDate',
      key: 'uploadDate',
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
           <Button
            type="primary"
            size="small"
            icon={<DownloadOutlined />}
            onClick={() => window.open(`http://localhost:5000${record.fileUrl}`, '_blank')}
          >
            Download
          </Button>
          {(user?.role === 'admin' || user?.role === 'teacher') && (
            <Button
              type="primary"
              danger
              size="small"
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record._id)}
            >
              Delete
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <Card
      title="Course Materials"
      extra={
        (user?.role === 'admin' || user?.role === 'teacher' || user?.role === 'student') && (
          <Button type="primary" icon={<UploadOutlined />} onClick={() => {
             setSelectedModalClassId(null);
             setIsModalVisible(true)
          }}>
            Upload Material
          </Button>
        )
      }
    >
      
      {user?.role === 'admin' || user?.role === 'teacher' ? (
        <Collapse accordion style={{ marginBottom: 20 }}>
          {(classes || []).map(cls => (
             <Panel header={<Text strong><FolderOpenOutlined style={{marginRight: 8}}/> {cls.name} - Section {cls.section}</Text>} key={cls._id}>
                
                <Collapse ghost>
                  {(cls.subjects || []).map(s => {
                    const subjectMaterials = allMaterials.filter(m => {
                      if (!m.subject || !m.class) return false;
                      const isSameSubject = m.subject._id === s._id;
                      const isSameGrade = m.class.name === cls.name;
                      return isSameSubject && isSameGrade;
                    });

                    return (
                       <Panel header={<Space>{s.name} ({s.code}) <Tag>{subjectMaterials.length} files</Tag></Space>} key={s._id}>
                          <Table 
                            size="small"
                            columns={columns} 
                            dataSource={subjectMaterials} 
                            rowKey="_id"
                            pagination={false}
                          />
                          <Button 
                             type="dashed" 
                             style={{ marginTop: 10 }}
                             onClick={() => {
                               setSelectedModalClassId(cls._id);
                               form.setFieldsValue({ classId: cls._id, subjectId: s._id });
                               setIsModalVisible(true);
                             }}
                          >
                            + Upload to {s.name}
                          </Button>
                       </Panel>
                    )
                  })}
                </Collapse>

             </Panel>
          ))}
        </Collapse>
      ) : null}

      <Title level={5}>All Available Materials</Title>
      <Table
        columns={columns}
        dataSource={materials}
        loading={loading}
        rowKey="_id"
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title="Upload Material"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={handleUpload} layout="vertical">
          <Form.Item name="title" label="Title" rules={[{ required: true }]}>   
            <Input placeholder="Enter material title" />
          </Form.Item>

          <Form.Item name="description" label="Description">
            <Input.TextArea rows={3} placeholder="Enter description" />
          </Form.Item>

          <Form.Item name="classId" label="Target Class" rules={[{ required: true }]}>
            <Select 
              showSearch
              placeholder="Select class" 
              optionFilterProp="children"
              filterOption={(input, option) =>
                (option?.children ?? '').toString().toLowerCase().includes(input.toLowerCase())
              }
              onChange={(val) => {
                 setSelectedModalClassId(val);
                 form.setFieldsValue({ subjectId: undefined });
              }}
            >
               {(classes || []).map(c => <Option key={c._id} value={c._id}>{c.name} - {c.section}</Option>)}
            </Select>
          </Form.Item>

          <Form.Item 
             noStyle 
             shouldUpdate={(prevValues, currentValues) => prevValues.classId !== currentValues.classId}
          >
            {({ getFieldValue }) => {
               const cId = getFieldValue('classId') || selectedModalClassId;
               const selectedClass = classes.find(c => c._id === cId);
               const subjectOptions = selectedClass ? selectedClass.subjects : [];

               return (
                  <Form.Item name="subjectId" label="Subject" rules={[{ required: true }]}>
                    <Select 
                      mode="tags"
                      maxCount={1}
                      showSearch
                      placeholder="Select existing or type a new subject and press Enter" 
                      disabled={!cId}
                      optionFilterProp="children"
                      filterOption={(input, option) =>
                        (option?.children ?? '').toString().toLowerCase().includes(input.toLowerCase())
                      }
                    >
                       {(subjectOptions || []).map(s => (
                          <Option key={s._id} value={s._id}>{s.name} ({s.code})</Option>
                       ))}
                    </Select>
                  </Form.Item>
               )
            }}
          </Form.Item>
          
          <Form.Item name="file" label="Upload File" valuePropName="fileList" getValueFromEvent={normFile} rules={[{ required: true }]}>
            <Upload maxCount={1} beforeUpload={() => false}>
              <Button icon={<UploadOutlined />}>Click here to browse for a file</Button>
            </Upload>
          </Form.Item>

          <Button type="primary" htmlType="submit" block size="large">
            Upload Material File
          </Button>
        </Form>
      </Modal>
    </Card>
  );
};

export default Materials;
