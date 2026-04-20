import { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Modal, Form, Input, Select, message, Spin, Typography } from 'antd';
import { EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const { Title } = Typography;
const { Option } = Select;

const Students = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const fetchStudents = async () => {
    try {
      const res = await api.get('/students');
      setStudents(res.data);
    } catch (err) {
      message.error('Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/students/${id}`);
      message.success('Student deleted');
      fetchStudents();
    } catch (err) {
      message.error('Delete failed');
    }
  };

  const showEditModal = (record) => {
    setEditingStudent(record);
    form.setFieldsValue(record);
    setIsModalVisible(true);
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      await api.put(`/students/${editingStudent._id}`, values);
      message.success('Student updated');
      setIsModalVisible(false);
      fetchStudents();
    } catch (err) {
      message.error('Failed to update student');
    }
  };

  const toggleEligibility = async (id, field, currentValue) => {
    try {
      await api.put(`/students/${id}`, { [field]: !currentValue });
      message.success('Eligibility updated');
      fetchStudents();
    } catch (err) {
      message.error('Failed to update eligibility');
    }
  };

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name', render: text => <strong>{text}</strong> },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Branch', dataIndex: 'branch', key: 'branch' },
    { title: 'Year', dataIndex: 'year', key: 'year' },
    {
      title: 'Internship Eligible',
      dataIndex: 'internshipEligible',
      key: 'internshipEligible',
      render: (eligible, record) => (
        <Tag color={eligible ? 'green' : 'red'} style={{ cursor: 'pointer' }} onClick={() => toggleEligibility(record._id, 'internshipEligible', eligible)}>
          {eligible ? 'Yes' : 'No'}
        </Tag>
      ),
    },
    {
      title: 'Placement Eligible',
      dataIndex: 'placementEligible',
      key: 'placementEligible',
      render: (eligible, record) => (
        <Tag color={eligible ? 'green' : 'red'} style={{ cursor: 'pointer' }} onClick={() => toggleEligibility(record._id, 'placementEligible', eligible)}>
          {eligible ? 'Yes' : 'No'}
        </Tag>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button icon={<EyeOutlined />} type="default" onClick={() => navigate(`/students/${record._id}`)}>View</Button>
          <Button icon={<EditOutlined />} type="primary" onClick={() => showEditModal(record)}>Edit</Button>
          <Button icon={<DeleteOutlined />} type="primary" danger onClick={() => handleDelete(record._id)}>Delete</Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
      <Title level={3} style={{ marginBottom: 24 }}>Manage Students</Title>
      {loading ? <Spin size="large" /> : <Table columns={columns} dataSource={students} rowKey="_id" pagination={{ pageSize: 10 }} />}

      <Modal title="Edit Student" visible={isModalVisible} onOk={handleModalOk} onCancel={() => setIsModalVisible(false)}>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="branch" label="Branch" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="year" label="Year" rules={[{ required: true }]}><Input type="number" /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Students;
