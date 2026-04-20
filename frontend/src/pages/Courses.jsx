import { useState, useEffect } from 'react';
import { Row, Col, Card, Typography, Spin, Tag, Modal, List, Avatar, Button, message } from 'antd';
import { ReadOutlined, TeamOutlined, UserOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../services/api';

const { Title, Text } = Typography;

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get('/courses');
        setCourses(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;

  const handleCardClick = (course) => {
    setSelectedCourse(course);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedCourse(null);
  };

  const handleRemoveStudent = async (courseId, studentId) => {
    try {
      const res = await api.delete(`/courses/${courseId}/students/${studentId}`);
      message.success('Student removed from course');
      setSelectedCourse(res.data);
      setCourses(courses.map(c => c._id === courseId ? res.data : c));
    } catch (err) {
      message.error('Failed to remove student');
    }
  };

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}><ReadOutlined /> Offered Courses</Title>
      <Row gutter={[24, 24]}>
        {courses.map(course => (
          <Col xs={24} md={12} xl={8} key={course._id}>
            <Card 
              hoverable
              onClick={() => handleCardClick(course)}
              title={<span style={{ color: '#1890ff', fontSize: 18 }}>{course.name}</span>} 
              style={{ borderRadius: 8, height: '100%', display: 'flex', flexDirection: 'column' }}
              bodyStyle={{ flex: 1 }}
            >
              <Text type="secondary">{course.description}</Text>
            </Card>
          </Col>
        ))}
      </Row>

      <Modal
        title={<span style={{ fontSize: '20px', fontWeight: 'bold' }}>{selectedCourse ? selectedCourse.name : 'Course Details'}</span>}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
        width={700}
      >
        {selectedCourse && (
          <div style={{ marginBottom: 24 }}>
            <Title level={5}>Description</Title>
            <Text style={{ fontSize: '16px', lineHeight: '1.6' }}>{selectedCourse.description}</Text>
          </div>
        )}
        
        <Title level={5} style={{ borderBottom: '1px solid #f0f0f0', paddingBottom: 8 }}>Enrolled Students</Title>
        <List
          itemLayout="horizontal"
          dataSource={selectedCourse?.students || []}
          locale={{ emptyText: 'No students enrolled yet.' }}
          renderItem={(student) => (
            <List.Item
              actions={[
                <Button 
                  key="remove" 
                  type="text" 
                  danger 
                  icon={<DeleteOutlined />} 
                  onClick={() => handleRemoveStudent(selectedCourse._id, student._id)}
                >
                  Remove
                </Button>
              ]}
            >
              <List.Item.Meta
                avatar={<Avatar style={{ backgroundColor: '#1890ff' }} icon={<UserOutlined />} />}
                title={student.name}
                description={student.email || 'No email provided'}
              />
            </List.Item>
          )}
        />
      </Modal>

      <style>{`
        .ant-card:hover {
          border-color: #1890ff;
        }
      `}</style>
    </div>
  );
};

export default Courses;
