const Admin = require('./models/Admin');
const Student = require('./models/Student');
const Roadmap = require('./models/Roadmap');
const Company = require('./models/Company');
const Course = require('./models/Course');
const Notification = require('./models/Notification');
const bcrypt = require('bcryptjs');

async function seedDatabase() {
  try {
    const adminCount = await Admin.countDocuments();
    if (adminCount > 0) {
      console.log('Database already seeded.');
      return;
    }

    console.log('Seeding demo data...');

    // 1. Admin
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await Admin.create({
      name: 'Manas Khanvilkar',
      email: 'admin@hiredin.com',
      password: hashedPassword,
      phone: '9067764046',
      role: 'Full Stack Developer'
    });

    // 2. Courses
    const coursesData = [
      { name: 'DSA (Data Structures and Algorithms)', description: 'Learn fundamental data structures such as arrays, linked lists, stacks, queues, trees, and graphs along with important algorithms like sorting, searching, recursion, dynamic programming, and greedy techniques. This course focuses on problem-solving skills and prepares students for technical interviews at product-based companies.' },
      { name: 'MERN Stack Development', description: 'Master full-stack web development using the MERN stack — MongoDB, Express.js, React.js, and Node.js. Build scalable web applications with REST APIs, authentication systems, and modern front-end interfaces. This course focuses on real-world projects and industry-level development practices.' },
      { name: 'Machine Learning', description: 'Understand the fundamentals of machine learning including supervised and unsupervised learning, regression, classification, clustering, and neural networks. Learn how to build predictive models using Python libraries such as NumPy, Pandas, and Scikit-learn and apply ML techniques to real-world datasets.' },
      { name: 'Web Development', description: 'Learn how to build responsive and interactive websites using HTML, CSS, and JavaScript. Understand modern web design principles, DOM manipulation, APIs, and responsive layouts. This course provides the foundation required to become a front-end or full-stack developer.' },
      { name: 'Java Programming', description: 'Develop strong programming fundamentals using Java. Topics include object-oriented programming, collections framework, exception handling, multithreading, and file handling. This course helps students build strong logic and prepares them for backend development and technical interviews.' },
      { name: 'Database Systems', description: 'Learn how databases work and how to design efficient data storage systems. Topics include SQL queries, relational database design, normalization, indexing, transactions, and NoSQL databases like MongoDB. The course focuses on building scalable and efficient database solutions.' },
      { name: 'Operating Systems', description: 'Understand how operating systems manage computer hardware and software resources. Topics include process scheduling, memory management, deadlocks, file systems, and concurrency. This course builds a strong foundation for understanding system-level programming.' },
      { name: 'Computer Networks', description: 'Learn how computers communicate over networks. Topics include TCP/IP protocols, routing, network layers, packet transmission, DNS, HTTP, and network security. This course is essential for understanding internet infrastructure and backend systems.' },
      { name: 'System Design', description: 'Learn how to design scalable and reliable software systems used by large companies like Google, Netflix, and Amazon. Topics include load balancing, caching, microservices architecture, database scaling, and distributed systems.' },
      { name: 'DevOps', description: 'Understand modern software deployment and automation practices. Topics include containerization using Docker, orchestration with Kubernetes, CI/CD pipelines, monitoring, and cloud-based deployments. This course focuses on improving software delivery efficiency.' },
      { name: 'Cloud Computing', description: 'Learn how cloud platforms like AWS, Azure, and Google Cloud are used to build scalable applications. Topics include cloud architecture, virtual machines, storage services, serverless computing, and cloud security.' },
      { name: 'Cyber Security', description: 'Learn the principles of protecting systems and data from cyber threats. Topics include encryption, network security, ethical hacking, vulnerability analysis, and penetration testing.' }
    ];
    const createdCourses = await Course.insertMany(coursesData);
    
    // Find course IDs
    const dsaId = createdCourses.find(c => c.name.includes('DSA'))._id;
    const mernId = createdCourses.find(c => c.name.includes('MERN'))._id;
    const mlId = createdCourses.find(c => c.name.includes('Machine Learning'))._id;

    // 3. Students
    const studentsData = [
      {
        name: 'Mohak Nimje', email: 'mohak@college.com', branch: 'Computer Engineering', year: 3,
        courses: [{ name: 'DSA (Data Structures and Algorithms)', progress: 100 }, { name: 'MERN Stack Development', progress: 60 }],
        internshipEligible: true, placementEligible: false, roadmapProgress: 45
      },
      {
        name: 'Riya Sharma', email: 'riya@college.com', branch: 'IT', year: 2,
        courses: [{ name: 'DSA (Data Structures and Algorithms)', progress: 100 }, { name: 'Machine Learning', progress: 30 }],
        internshipEligible: false, placementEligible: false, roadmapProgress: 20
      },
      {
        name: 'Aman Patel', email: 'aman@college.com', branch: 'CSE', year: 4,
        courses: [{ name: 'MERN Stack Development', progress: 100 }, { name: 'DSA (Data Structures and Algorithms)', progress: 70 }],
        internshipEligible: true, placementEligible: true, roadmapProgress: 80
      },
      {
        name: 'Sneha Kulkarni', email: 'sneha@college.com', branch: 'AI', year: 3,
        courses: [{ name: 'Machine Learning', progress: 50 }],
        internshipEligible: false, placementEligible: false, roadmapProgress: 40
      },
      {
        name: 'Rahul Mehta', email: 'rahul@college.com', branch: 'Computer Engineering', year: 2,
        courses: [{ name: 'MERN Stack Development', progress: 20 }],
        internshipEligible: false, placementEligible: false, roadmapProgress: 25
      }
    ];

    const createdStudents = await Student.insertMany(studentsData);

    // Update Courses with student enrollments
    await Course.findByIdAndUpdate(dsaId, { $push: { students: { $each: [createdStudents[0]._id, createdStudents[1]._id, createdStudents[2]._id] } } });
    await Course.findByIdAndUpdate(mernId, { $push: { students: { $each: [createdStudents[0]._id, createdStudents[2]._id, createdStudents[4]._id] } } });
    await Course.findByIdAndUpdate(mlId, { $push: { students: { $each: [createdStudents[1]._id, createdStudents[3]._id] } } });

    // 4. Roadmap Data
    const roadmapData = [
      { semester: 1, courses: ['Programming Fundamentals (C/C++/Java)', 'Git and GitHub Basics', 'Linux Basics', 'Problem Solving Basics', 'Basic Mathematics for Programming'] },
      { semester: 2, courses: ['Data Structures Basics', 'Object Oriented Programming', 'HTML', 'CSS', 'Basic JavaScript'] },
      { semester: 3, courses: ['Advanced Data Structures', 'Database Management Systems (DBMS)', 'JavaScript Advanced', 'React Basics', 'Mini Web Development Project'] },
      { semester: 4, courses: ['Operating Systems', 'Computer Networks', 'Backend Development (Node.js / Express)', 'MongoDB / SQL', 'Full Stack Mini Project'] },
      { semester: 5, courses: ['System Design Basics', 'Advanced DSA (Graphs, DP)', 'Internship Preparation', 'Build Full Stack Projects', 'Open Source Contribution'] },
      { semester: 6, courses: ['Advanced System Design', 'Mock Interviews', 'Resume Building', 'Aptitude Preparation', 'Industry Internship'] }
    ];
    await Roadmap.insertMany(roadmapData);

    // 5. Companies (Internships & Placements)
    const companyData = [
      // Internships
      { name: 'Amazon', type: 'internship', role: 'Software Development Intern', stipend: '₹80,000 per month', location: 'Hyderabad / Bangalore', about: 'Amazon is a global technology company focused on e-commerce, cloud computing, and AI.', requirements: ['Strong DSA', 'Programming in Java/C++/Python', 'Problem solving', 'Project experience'] },
      { name: 'Google', type: 'internship', role: 'Software Engineering Intern', stipend: '₹1,00,000 per month', location: 'Bangalore', about: 'Google develops large scale internet services and technologies.', requirements: ['Strong programming', 'DSA knowledge', 'System design basics'] },
      { name: 'Microsoft', type: 'internship', role: 'Software Engineer Intern', stipend: '₹90,000 per month', location: 'Hyderabad' },
      { name: 'Flipkart', type: 'internship', role: 'Software Development Intern', stipend: '₹70,000 per month', location: 'Bangalore' },
      { name: 'Paytm', type: 'internship', role: 'Backend Developer Intern', stipend: '₹50,000 per month', location: 'Noida / Remote' },
      // Placements
      { 
        name: 'Infosys', 
        type: 'placement', 
        role: 'System Engineer', 
        package: '₹3.6 LPA', 
        location: 'Bangalore', 
        about: 'Infosys hires System Engineers to develop, test, and maintain software applications for global clients. The role involves working with modern technologies, debugging systems, and supporting enterprise-level software solutions.',
        requirements: [
          'B.E / B.Tech in Computer Science, IT, or related field',
          'Strong knowledge of DSA and programming (Java / Python / C++)',
          'Understanding of Database and SQL',
          'Basic knowledge of Operating Systems and Computer Networks',
          'Good problem-solving and communication skills'
        ] 
      },
      { 
        name: 'TCS', 
        type: 'placement', 
        role: 'Assistant System Engineer', 
        package: '₹3.36 LPA',
        location: 'Pan India',
        about: 'TCS recruits Assistant System Engineers to design, develop, and maintain business applications. Engineers work in teams to build scalable solutions and support enterprise systems across multiple industries.',
        requirements: [
          'B.E / B.Tech / MCA graduates',
          'Knowledge of programming (Java / C++ / Python)',
          'Understanding of OOP concepts',
          'Basic knowledge of DBMS and Software Development Life Cycle',
          'Strong analytical and logical thinking skills'
        ]
      },
      { 
        name: 'Accenture', 
        type: 'placement', 
        role: 'Application Development Associate', 
        package: '₹4.5 LPA',
        location: 'Pan India',
        about: 'Accenture hires Application Development Associates to build and maintain software solutions for clients worldwide. The role includes coding, testing, debugging applications, and working with cloud and enterprise technologies.',
        requirements: [
          'B.E / B.Tech / MCA graduates',
          'Strong fundamentals in programming and algorithms',
          'Knowledge of web technologies or backend development',
          'Understanding of database systems',
          'Good communication and teamwork skills'
        ]
      },
      { 
        name: 'Capgemini', 
        type: 'placement', 
        role: 'Software Engineer', 
        package: '₹4 LPA',
        location: 'Pan India',
        about: 'Capgemini Software Engineers develop and support business applications for global clients. The role includes coding, debugging, testing software modules, and working on enterprise software development projects.',
        requirements: [
          'B.E / B.Tech in Computer Science or related fields',
          'Knowledge of Java / Python / C++',
          'Understanding of Object-Oriented Programming',
          'Basic knowledge of SQL and Database Systems',
          'Good analytical and problem-solving skills'
        ]
      },
      { 
        name: 'Cognizant', 
        type: 'placement', 
        role: 'Programmer Analyst Trainee', 
        package: '₹4 LPA',
        location: 'Pan India',
        about: 'Cognizant hires Programmer Analyst Trainees to design, develop, test, and maintain software solutions. Engineers work on enterprise applications and digital transformation projects for global clients.',
        requirements: [
          'B.E / B.Tech / MCA graduates',
          'Strong fundamentals in programming and data structures',
          'Knowledge of web technologies or backend development',
          'Understanding of database concepts',
          'Good logical thinking and communication skills'
        ]
      }
    ];
    await Company.insertMany(companyData);

    // 6. Notifications
    await Notification.create({
      title: 'Welcome to HiredIn',
      message: 'Platform is initialized and ready for deployment.',
      type: 'system'
    });

    console.log('Demo data seeded successfully!');
  } catch (error) {
    console.error('Error seeding data:', error);
  }
}

module.exports = seedDatabase;
