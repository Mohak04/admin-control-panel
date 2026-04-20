import { useContext, useEffect, useState } from 'react';
import { Card, Descriptions, Typography, Avatar, Row, Col, Space, Spin } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const { Title } = Typography;

const Profile = () => {
  const { admin } = useContext(AuthContext);
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/profile');
        setProfileData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  if (!profileData && !admin) return null;

  const displayData = profileData || admin;

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <Title level={3} style={{ marginBottom: 24 }}>Admin Profile</Title>
      <Card bordered={false} style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.04)', padding: 12 }}>
        <Row gutter={[24, 24]} align="middle">
          <Col xs={24} sm={8} style={{ textAlign: 'center' }}>
            <Avatar size={120} icon={<UserOutlined />} style={{ backgroundColor: '#1890ff', marginBottom: 16 }} />
            <Title level={4} style={{ margin: 0 }}>{displayData.name}</Title>
            <Space style={{ color: '#1890ff', marginTop: 8 }}><SafetyCertificateOutlined /> {displayData.role || 'Full Stack Developer'}</Space>
          </Col>
          <Col xs={24} sm={16}>
            <Descriptions column={1} layout="horizontal" bordered size="middle">
              <Descriptions.Item label="Full Name">{displayData.name}</Descriptions.Item>
              <Descriptions.Item label={<Space><MailOutlined /> Email</Space>}>{displayData.email}</Descriptions.Item>
              <Descriptions.Item label={<Space><PhoneOutlined /> Phone</Space>}>{displayData.phone || '9067764046'}</Descriptions.Item>
              <Descriptions.Item label="Role">{displayData.role || 'Full Stack Developer'}</Descriptions.Item>
              <Descriptions.Item label="Platform Access">Full Administrative Rights</Descriptions.Item>
            </Descriptions>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default Profile;
