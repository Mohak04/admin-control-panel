import { useState, useEffect } from 'react';
import { Row, Col, Card, List, Typography, Spin, Badge, Modal, Button, Space } from 'antd';
import { TeamOutlined, BookOutlined, BankOutlined, SafetyCertificateOutlined, NotificationOutlined, PaperClipOutlined, InboxOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const { Title, Text, Paragraph } = Typography;

const Dashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedNotif, setSelectedNotif] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/dashboard');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;

  const statCards = [
    { title: 'Total Students', value: data?.stats?.totalStudents, icon: <TeamOutlined style={{ color: '#1890ff', fontSize: 24 }} />, bg: '#e6f7ff', path: '/students' },
    { title: 'Total Courses', value: data?.stats?.totalCourses, icon: <BookOutlined style={{ color: '#52c41a', fontSize: 24 }} />, bg: '#f6ffed', path: '/courses' },
    { title: 'Total Companies', value: data?.stats?.totalCompanies, icon: <BankOutlined style={{ color: '#fa8c16', fontSize: 24 }} />, bg: '#fff2e8', path: '/placements' },
    { title: 'Total Internships', value: data?.stats?.totalInternships, icon: <NotificationOutlined style={{ color: '#722ed1', fontSize: 24 }} />, bg: '#f9f0ff', path: '/internships' },
    { title: 'Total Placements', value: data?.stats?.totalPlacements, icon: <SafetyCertificateOutlined style={{ color: '#eb2f96', fontSize: 24 }} />, bg: '#fff0f6', path: '/placements' },
  ];

  const handleMarkAsSeen = async (id) => {
    try {
      await api.put(`/notifications/${id}/seen`);
      fetchDashboard();
    } catch (err) {
      console.error('Failed to mark as seen', err);
    }
  };

  const handleNotifClick = (notif) => {
    setSelectedNotif(notif);
    setIsModalVisible(true);
  };

  const handleModalClose = () => {
    setIsModalVisible(false);
    if (selectedNotif && !selectedNotif.isSeen) {
      handleMarkAsSeen(selectedNotif._id);
    }
  };

  const renderAttachments = (notif) => {
    const files = notif?.attachments && notif.attachments.length > 0 ? notif.attachments : [];
    const hasOldFile = notif?.fileUrl;
    
    const allFiles = [...files];
    if (hasOldFile) allFiles.push({ fileUrl: notif.fileUrl, originalFileName: notif.originalFileName });

    if (allFiles.length === 0) return null;

    return (
      <div style={{ padding: 12, background: '#f0f2f5', borderRadius: 8, marginTop: 16 }}>
        <Text strong style={{ display: 'block', marginBottom: 8 }}><PaperClipOutlined /> Attached Files</Text>
        <Space direction="vertical" style={{ width: '100%' }}>
          {allFiles.map((file, idx) => (
            <a key={idx} href={`http://localhost:5000${file.fileUrl}`} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
              <Button type="primary" icon={<PaperClipOutlined />}>{file.originalFileName || 'Download File'}</Button>
            </a>
          ))}
        </Space>
      </div>
    );
  };

  const unseenCount = data?.stats?.unseenCount || 0;

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>Dashboard</Title>
      <Row gutter={[16, 16]} style={{ marginBottom: 24, display: 'flex', alignItems: 'stretch' }}>
        {statCards.map((card, idx) => (
          <Col xs={24} sm={12} lg={8} style={{ flex: 1, minWidth: '200px' }} key={idx}>
            <Card 
              bordered={false} 
              style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.04)', height: '100%', cursor: 'pointer', transition: 'transform 0.2s', display: 'flex', alignItems: 'center' }}
              onClick={() => navigate(card.path)}
              hoverable
            >
              <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                <div style={{ padding: 12, borderRadius: '50%', background: card.bg, marginRight: 16 }}>
                  {card.icon}
                </div>
                <div>
                  <Text type="secondary">{card.title}</Text>
                  <Title level={3} style={{ margin: 0 }}>{card.value}</Title>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Card 
        title={
          <span>
            Recent Activities 
            {unseenCount > 0 && <Badge count={unseenCount} style={{ backgroundColor: '#ff4d4f', marginLeft: 8 }} />}
          </span>
        } 
        bordered={false} 
        style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}
      >
        <List
          itemLayout="horizontal"
          dataSource={data?.activities}
          renderItem={(item) => (
            <List.Item style={{ cursor: 'pointer', padding: '16px 24px', transition: 'background 0.3s' }} className="activity-item" onClick={() => handleNotifClick(item)}>
              <List.Item.Meta
                avatar={
                  <Badge dot={!item.isSeen} color="red">
                    <div style={{ padding: 12, borderRadius: '50%', background: '#f0f2f5' }}>
                      <InboxOutlined style={{ fontSize: 20, color: '#1890ff' }} />
                    </div>
                  </Badge>
                }
                title={<span style={{ color: '#1890ff', fontWeight: !item.isSeen ? 600 : 500 }}>{item.title}</span>}
                description={
                  <div>
                    <Text ellipsis style={{ width: '100%', display: 'block' }}>{item.message}</Text>
                    {(item.attachments?.length > 0 || item.fileUrl) && (
                      <span style={{ display: 'block', marginTop: 4, color: '#52c41a' }}><PaperClipOutlined /> Attachment Included</span>
                    )}
                    <Text type="secondary" style={{ fontSize: '12px', marginTop: 4, display: 'block' }}>{new Date(item.createdAt).toLocaleString()}</Text>
                  </div>
                }
              />
            </List.Item>
          )}
        />
        <style>{`
          .activity-item:hover {
            background-color: #fafafa;
          }
        `}</style>
      </Card>

      <Modal
        title={selectedNotif?.title}
        open={isModalVisible}
        onCancel={handleModalClose}
        footer={[
          <Button key="close" type="primary" onClick={handleModalClose}>
            Close
          </Button>
        ]}
      >
        <div style={{ marginTop: 16 }}>
          <Paragraph style={{ whiteSpace: 'pre-wrap' }}>{selectedNotif?.message}</Paragraph>
          <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
            Posted on: {selectedNotif ? new Date(selectedNotif.createdAt).toLocaleString() : ''}
          </Text>
          {renderAttachments(selectedNotif)}
        </div>
      </Modal>
    </div>
  );
};

export default Dashboard;
