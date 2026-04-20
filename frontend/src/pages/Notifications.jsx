import { useState, useEffect, useMemo } from 'react';
import { Form, Input, Button, Card, Typography, message, Tabs, List, Space, Tag, Upload, Modal, Badge } from 'antd';
import { SendOutlined, UploadOutlined, DeleteOutlined, InboxOutlined, UndoOutlined, PaperClipOutlined, EyeOutlined } from '@ant-design/icons';
import api from '../services/api';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { TabPane } = Tabs;

const Notifications = () => {
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState(null);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      message.error('Failed to load notifications');
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const unseenCount = useMemo(() => {
    return notifications.filter(n => !n.isArchived && !n.isSeen).length;
  }, [notifications]);

  const activeNotifications = useMemo(() => {
    return notifications.filter(n => !n.isArchived);
  }, [notifications]);

  const archivedNotifications = useMemo(() => {
    return notifications.filter(n => n.isArchived);
  }, [notifications]);

  const onFinish = async (values) => {
    setLoading(true);
    const formData = new FormData();
    formData.append('title', values.title);
    formData.append('message', values.message);
    
    if (fileList.length > 0) {
      fileList.forEach(file => {
        formData.append('files', file.originFileObj);
      });
    }

    try {
      await api.post('/notifications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      message.success('Notification posted successfully');
      form.resetFields();
      setFileList([]);
      fetchNotifications();
    } catch (err) {
      message.error('Failed to post notification');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      message.success('Notification deleted');
      setIsModalVisible(false);
      fetchNotifications();
    } catch (err) {
      message.error('Failed to delete notification');
    }
  };

  const handleToggleArchive = async (id, isArchived) => {
    try {
      await api.put(`/notifications/${id}/archive`);
      message.success(`Notification ${isArchived ? 'unarchived' : 'archived'}!`);
      setIsModalVisible(false);
      fetchNotifications();
    } catch (err) {
      message.error('Failed to update archive status');
    }
  };

  const handleMarkAsSeen = async (id) => {
    try {
      await api.put(`/notifications/${id}/seen`);
      fetchNotifications();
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

  const renderList = (data) => (
    <List
      itemLayout="horizontal"
      dataSource={data}
      renderItem={(item) => (
        <List.Item 
          style={{ cursor: 'pointer', padding: '16px 24px', transition: 'background 0.3s', borderBottom: '1px solid #f0f0f0' }} 
          className="notif-item" 
          onClick={() => handleNotifClick(item)}
          actions={[
            <Button 
              key="archive"
              type="text"
              onClick={(e) => { e.stopPropagation(); handleToggleArchive(item._id, item.isArchived); }}
            >
              {item.isArchived ? 'Unarchive' : 'Archive'}
            </Button>
          ]}
        >
          <List.Item.Meta
            avatar={
              <Badge dot={!item.isSeen} color="red">
                <div style={{ padding: 12, borderRadius: '50%', background: '#f0f2f5' }}>
                  <InboxOutlined style={{ fontSize: 20, color: '#1890ff' }} />
                </div>
              </Badge>
            }
            title={
              <span style={{ fontWeight: !item.isSeen ? 600 : 400 }}>
                {item.title}
              </span>
            }
            description={
              <div>
                <Text ellipsis style={{ width: '100%', display: 'block' }}>{item.message}</Text>
                <Text type="secondary" style={{ fontSize: '12px', marginTop: 4, display: 'block' }}>
                  {new Date(item.createdAt).toLocaleString()}
                </Text>
              </div>
            }
          />
          <Space>
             {(item.attachments?.length > 0 || item.fileUrl) && <PaperClipOutlined style={{ color: '#8c8c8c' }} />}
          </Space>
        </List.Item>
      )}
    />
  );

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
      <Title level={3} style={{ marginBottom: 24 }}>Notifications</Title>
      <Tabs defaultActiveKey="1">
        <TabPane tab={<span>Active Notifications {unseenCount > 0 && <Badge count={unseenCount} style={{ backgroundColor: '#ff4d4f', marginLeft: 8 }} />}</span>} key="1">
          {renderList(activeNotifications)}
        </TabPane>

        <TabPane tab="Archived Notifications" key="2">
          {renderList(archivedNotifications)}
        </TabPane>
        
        <TabPane tab="Post Notification" key="3">
          <div style={{ maxWidth: 600, margin: '24px 0' }}>
            <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
              Send a new announcement to the entire platform. This will appear in the dashboard activities.
            </Text>
            <Form form={form} layout="vertical" onFinish={onFinish}>
              <Form.Item name="title" label="Title" rules={[{ required: true, message: 'Please enter a title' }]}>
                <Input placeholder="Enter notification title" size="large" />
              </Form.Item>
              <Form.Item name="message" label="Message" rules={[{ required: true, message: 'Please enter a message' }]}>
                <TextArea rows={5} placeholder="Type your message here..." />
              </Form.Item>
              <Form.Item label="Attachments (Optional)">
                <Upload
                  fileList={fileList}
                  beforeUpload={() => false} // Prevent auto-uploading
                  onChange={({ fileList }) => setFileList(fileList)}
                  multiple={true}
                  maxCount={10}
                >
                  <Button icon={<UploadOutlined />}>Select Files</Button>
                </Upload>
              </Form.Item>
              <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                <Button type="primary" htmlType="submit" size="large" icon={<SendOutlined />} loading={loading}>
                  Post Notification
                </Button>
              </Form.Item>
            </Form>
          </div>
        </TabPane>
      </Tabs>

      <style>{`
        .notif-item:hover {
          background-color: #fafafa;
        }
      `}</style>

      <Modal
        title={selectedNotif?.title}
        open={isModalVisible}
        onCancel={handleModalClose}
        footer={[
          <Button key="archive" onClick={() => { handleToggleArchive(selectedNotif._id, selectedNotif.isArchived); handleModalClose(); }} icon={selectedNotif?.isArchived ? <UndoOutlined /> : <InboxOutlined />}>
            {selectedNotif?.isArchived ? 'Unarchive' : 'Archive'}
          </Button>,
          <Button key="delete" danger onClick={() => { handleDelete(selectedNotif._id); handleModalClose(); }} icon={<DeleteOutlined />}>
            Delete
          </Button>,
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

export default Notifications;
