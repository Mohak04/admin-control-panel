import { useState, useEffect } from 'react';
import { Row, Col, Card, Typography, Spin, Tag, Space, Divider, Modal, Button, message } from 'antd';
import { SafetyCertificateOutlined, EnvironmentOutlined, DollarOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../services/api';

const { Title, Text, Paragraph } = Typography;

const Placements = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchCompanies = async () => {
    try {
      const res = await api.get('/companies');
      setCompanies(res.data.filter(c => c.type === 'placement'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;

  const handleCardClick = (company) => {
    setSelectedCompany(company);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedCompany(null);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/companies/${id}`);
      message.success('Company deleted successfully');
      setIsModalOpen(false);
      fetchCompanies();
    } catch (err) {
      message.error('Failed to delete company');
    }
  };

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}><SafetyCertificateOutlined /> Placement Opportunities</Title>
      <Row gutter={[24, 24]}>
        {companies.map(company => (
          <Col xs={24} md={12} xl={8} key={company._id}>
            <Card
              hoverable
              onClick={() => handleCardClick(company)}
              style={{ borderRadius: 8, height: '100%', display: 'flex', flexDirection: 'column', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}
              bodyStyle={{ flex: 1 }}
              title={<span style={{ color: '#1890ff', fontSize: 18 }}>{company.name}</span>}
              extra={<Tag color='#1890ff'>Placement</Tag>}
            >
              <Title level={5}>{company.role}</Title>
              <Space direction="vertical" style={{ width: '100%' }}>
                <Text><DollarOutlined style={{ color: '#52c41a' }} /> <strong>Package:</strong> {company.package}</Text>
                {company.location && <Text><EnvironmentOutlined style={{ color: '#f5222d' }} /> <strong>Location:</strong> {company.location}</Text>}
              </Space>
            </Card>
          </Col>
        ))}
        {companies.length === 0 && <Col span={24}><Text type="secondary">No placements available.</Text></Col>}
      </Row>

      <Modal
        title={selectedCompany?.name ? <span style={{ color: '#1890ff', fontSize: 20 }}>{selectedCompany.name}</span> : 'Company Details'}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={[
          <Button key="delete" danger icon={<DeleteOutlined />} onClick={() => handleDelete(selectedCompany?._id)}>
            Delete Company
          </Button>,
          <Button key="close" type="primary" onClick={handleCloseModal}>
            Close
          </Button>
        ]}
      >
        {selectedCompany && (
          <div style={{ marginTop: 16 }}>
            <Title level={4}>{selectedCompany.role}</Title>
            <Space direction="vertical" style={{ width: '100%', marginBottom: 16 }}>
              <Text><Tag color="magenta" style={{ marginRight: 8 }}>Placement</Tag></Text>
              <Text><DollarOutlined style={{ color: '#52c41a' }} /> <strong>Package:</strong> {selectedCompany.package}</Text>
              {selectedCompany.location && <Text><EnvironmentOutlined style={{ color: '#f5222d' }} /> <strong>Location:</strong> {selectedCompany.location}</Text>}
            </Space>

            {selectedCompany.about && (
              <>
                <Divider style={{ margin: '12px 0' }} />
                <Title level={5} style={{ fontSize: 14 }}>About the Company:</Title>
                <Paragraph type="secondary" style={{ fontSize: 13 }}>
                  {selectedCompany.about}
                </Paragraph>
              </>
            )}

            {selectedCompany.requirements && selectedCompany.requirements.length > 0 && (
              <>
                <Divider style={{ margin: '12px 0' }} />
                <Title level={5} style={{ fontSize: 14 }}>Requirements:</Title>
                <ul style={{ paddingLeft: 20, margin: 0, color: '#595959', fontSize: 13 }}>
                  {selectedCompany.requirements.map((req, idx) => <li key={idx}>{req}</li>)}
                </ul>
              </>
            )}
          </div>
        )}
      </Modal>

      <style>{`
        .ant-card:hover { border-color: #1890ff; }
      `}</style>
    </div>
  );
};

export default Placements;
