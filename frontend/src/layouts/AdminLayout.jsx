import React, { useState, useContext } from 'react';
import { Layout, Menu, Button, Dropdown, Space, Avatar } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  DashboardOutlined,
  TeamOutlined,
  BookOutlined,
  BankOutlined,
  SafetyCertificateOutlined,
  ReadOutlined,
  BellOutlined,
  UserOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined
} from '@ant-design/icons';

const { Header, Sider, Content } = Layout;

const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { admin, logout } = useContext(AuthContext);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { key: '/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
    { key: '/students', icon: <TeamOutlined />, label: 'Students' },
    { key: '/roadmap', icon: <BookOutlined />, label: 'Roadmap' },
    { key: '/internships', icon: <BankOutlined />, label: 'Internships' },
    { key: '/placements', icon: <SafetyCertificateOutlined />, label: 'Placements' },
    { key: '/courses', icon: <ReadOutlined />, label: 'Courses' },
    { key: '/notifications', icon: <BellOutlined />, label: 'Notifications' },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed} theme="light" style={{ borderRight: '1px solid #f0f0f0' }}>
        <div style={{ height: 64, margin: '16px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <h2 style={{ margin: 0, color: '#1890ff', fontSize: collapsed ? '14px' : '24px', transition: 'all 0.3s', fontWeight: 700 }}>
            {collapsed ? 'HI' : 'HiredIn'}
          </h2>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <Layout>
        <Header style={{ padding: 0, background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingRight: '24px', boxShadow: '0 1px 4px rgba(0,21,41,.08)' }}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: '16px', width: 64, height: 64 }}
          />
          <Dropdown menu={{
            items: [
              {
                key: 'profile',
                icon: <UserOutlined />,
                label: 'Admin Profile',
                onClick: () => navigate('/profile')
              },
              {
                type: 'divider'
              },
              {
                key: 'logout',
                icon: <LogoutOutlined />,
                label: 'Logout',
                onClick: handleLogout
              }
            ]
          }} placement="bottomRight">
            <Space style={{ cursor: 'pointer' }}>
              <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#1890ff' }} />
              <span style={{ fontWeight: 500 }}>{admin?.name}</span>
            </Space>
          </Dropdown>
        </Header>
        <Content style={{ margin: '24px', minHeight: 280 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
