import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Progress, Tag, Space, Button, Spin, Typography, Divider, Row, Col } from 'antd';
import { ArrowLeftOutlined, ExperimentOutlined, TrophyOutlined } from '@ant-design/icons';
import api from '../services/api';

const { Title, Text } = Typography;

const StudentProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const res = await api.get(`/students/${id}`);
        setStudent(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStudent();
  }, [id]);

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  if (!student) return <div>Student not found</div>;

  return (
    <div>
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/students')} style={{ marginBottom: 16 }}>Back to Students</Button>
      <Card bordered={false} style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
        <Row gutter={[24, 24]}>
          <Col xs={24} md={12}>
            <Title level={4}>Student Info</Title>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="Name"><strong>{student.name}</strong></Descriptions.Item>
              <Descriptions.Item label="Email">{student.email}</Descriptions.Item>
              <Descriptions.Item label="College">{student.college}</Descriptions.Item>
              <Descriptions.Item label="Branch">{student.branch}</Descriptions.Item>
              <Descriptions.Item label="Year">{student.year}</Descriptions.Item>
            </Descriptions>

            <Divider />
            <Title level={4}>Placements & Internships</Title>
            <Descriptions column={1}>
              <Descriptions.Item label={<Space><ExperimentOutlined /> Internship Status</Space>}>
                <Tag color="cyan">{student.internshipStatus}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label={<Space><TrophyOutlined /> Placement Status</Space>}>
                <Tag color="gold">{student.placementStatus}</Tag>
              </Descriptions.Item>
            </Descriptions>
          </Col>

          <Col xs={24} md={12}>
            <Title level={4}>Academic Progress</Title>
            <Card type="inner" title="Roadmap Progress" bordered={false} style={{ marginBottom: 16, background: '#fafafa' }}>
              <Progress percent={student.roadmapProgress} status="active" strokeColor="#1890ff" />
            </Card>

            <Title level={5} style={{ marginTop: 24 }}>Enrolled Courses</Title>
            <Row gutter={[16, 16]}>
              {student.courses.map((course, idx) => (
                <Col span={24} key={idx}>
                  <Card size="small" bordered style={{ background: '#fff' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <Text strong>{course.name}</Text>
                      <Tag color={course.progress === 100 ? 'success' : 'processing'}>
                        {course.progress === 100 ? 'Completed' : 'In Progress'}
                      </Tag>
                    </div>
                    <Progress percent={course.progress} status={course.progress === 100 ? 'success' : 'active'} />
                  </Card>
                </Col>
              ))}
              {student.courses.length === 0 && <Text type="secondary">No courses enrolled.</Text>}
            </Row>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default StudentProfile;
