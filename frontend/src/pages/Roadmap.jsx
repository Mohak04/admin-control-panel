import { useState, useEffect } from 'react';
import { Card, Collapse, List, Typography, Spin, Badge } from 'antd';
import { BookOutlined } from '@ant-design/icons';
import api from '../services/api';

const { Title, Text } = Typography;
const { Panel } = Collapse;

const Roadmap = () => {
  const [roadmaps, setRoadmaps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoadmap = async () => {
      try {
        const res = await api.get('/roadmap');
        setRoadmaps(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRoadmap();
  }, []);

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
      <Title level={3} style={{ marginBottom: 24 }}><BookOutlined /> Semester-wise Roadmap</Title>
      <Collapse accordion defaultActiveKey={['1']} style={{ background: '#fafafa' }}>
        {roadmaps.map(roadmap => (
          <Panel header={<Text strong style={{ fontSize: '16px', color: '#1890ff' }}>Semester {roadmap.semester}</Text>} key={roadmap.semester}>
            <List
              dataSource={roadmap.courses}
              renderItem={(course, idx) => (
                <List.Item>
                  <List.Item.Meta avatar={<Badge status="processing" />} title={course} />
                </List.Item>
              )}
            />
          </Panel>
        ))}
      </Collapse>
      {roadmaps.length === 0 && <Text type="secondary">No roadmap data found.</Text>}
    </div>
  );
};

export default Roadmap;
