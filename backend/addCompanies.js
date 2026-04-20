require('dotenv').config();
const mongoose = require('mongoose');
const Company = require('./src/models/Company');

const newCompanies = [
  {
    name: 'Wipro',
    type: 'placement',
    role: 'Project Engineer',
    package: '₹3.5 LPA',
    location: 'Hyderabad',
    about: 'Wipro hires Project Engineers to develop and maintain software systems for global clients. The role includes coding, debugging, testing applications, and supporting enterprise-level software solutions.',
    requirements: [
      'Strong programming knowledge (Java / Python / C++)',
      'Understanding of DSA and OOP concepts',
      'Basic knowledge of DBMS and SQL',
      'Good analytical and communication skills'
    ]
  },
  {
    name: 'HCL Technologies',
    type: 'placement',
    role: 'Graduate Engineer Trainee',
    package: '₹3.25 LPA',
    location: 'Noida',
    about: 'HCL recruits Graduate Engineer Trainees to work on software development and IT services projects. Engineers help design, develop, and maintain applications across various industries.',
    requirements: [
      'B.E / B.Tech graduates',
      'Knowledge of programming languages',
      'Understanding of Operating Systems and Networking basics',
      'Good logical and problem-solving ability'
    ]
  },
  {
    name: 'Tech Mahindra',
    type: 'placement',
    role: 'Associate Software Engineer',
    package: '₹3.25 LPA',
    location: 'Pune',
    about: 'Tech Mahindra hires Associate Software Engineers to develop and support enterprise applications. The role involves working with development teams to build reliable and scalable software systems.',
    requirements: [
      'Knowledge of Java / Python / C++',
      'Understanding of software development lifecycle',
      'Basic knowledge of databases and web technologies',
      'Strong analytical skills'
    ]
  },
  {
    name: 'Zoho',
    type: 'placement',
    role: 'Software Developer',
    package: '₹6 LPA',
    location: 'Chennai',
    about: 'Zoho hires software developers to build high-performance applications used by millions of users. Developers work on product development, system optimization, and innovative software solutions.',
    requirements: [
      'Strong problem-solving and DSA skills',
      'Knowledge of Java / C++ / Python',
      'Understanding of system design basics',
      'Strong coding ability'
    ]
  },
  {
    name: 'IBM',
    type: 'placement',
    role: 'Associate System Engineer',
    package: '₹4.5 LPA',
    location: 'Bangalore',
    about: 'IBM recruits Associate System Engineers to develop cloud-based applications and enterprise systems. Engineers collaborate with global teams to deliver scalable and secure technology solutions.',
    requirements: [
      'Knowledge of Java / Python / JavaScript',
      'Understanding of cloud computing basics',
      'Basic knowledge of databases and networking',
      'Good teamwork and communication skills'
    ]
  },
  {
    name: 'Deloitte',
    type: 'placement',
    role: 'Analyst',
    package: '₹5 LPA',
    location: 'Hyderabad',
    about: 'Deloitte hires Analysts to develop technology solutions and provide consulting services to global clients. The role involves working with modern technologies and enterprise software platforms.',
    requirements: [
      'Knowledge of programming and databases',
      'Understanding of software engineering principles',
      'Strong analytical and communication skills',
      'Ability to work in teams'
    ]
  },
  {
    name: 'Amazon',
    type: 'placement',
    role: 'Software Development Engineer (SDE)',
    package: '₹20+ LPA',
    location: 'Bangalore',
    about: 'Amazon hires Software Development Engineers to build scalable systems and services used by millions of customers. Engineers work on high-performance distributed systems and innovative technology solutions.',
    requirements: [
      'Strong Data Structures and Algorithms',
      'Proficiency in Java / C++ / Python',
      'Understanding of system design and distributed systems',
      'Strong coding and problem-solving ability'
    ]
  }
];

async function addCompanies() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hiredin');
    console.log('Connected to MongoDB');

    for (const data of newCompanies) {
      // Check if already exists to prevent duplicates
      const exists = await Company.findOne({ name: data.name, type: 'placement' });
      if (!exists) {
        await Company.create(data);
        console.log(`Added company: ${data.name}`);
      } else {
        console.log(`Company already exists: ${data.name}`);
      }
    }

    console.log('Process completed.');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

addCompanies();
