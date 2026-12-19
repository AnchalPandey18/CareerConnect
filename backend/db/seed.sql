-- ============================================================================
-- PERN Job Portal - Seed Data
-- ============================================================================
-- Password for all seeded demo users is: Password@123
-- (Pre-hashed with bcryptjs, 10 rounds)

INSERT INTO users (fullname, email, phone_number, password_hash, role, is_verified, bio)
VALUES
    ('Portal Admin', 'admin@jobportal.com', '9999999999', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'admin', TRUE, 'Platform Administrator'),
    ('Aarav Sharma', 'recruiter@techcorp.com', '9876543210', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'recruiter', TRUE, 'Technical Recruiter at TechCorp India'),
    ('Priya Verma', 'recruiter@cloudsoft.com', '9876543211', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'recruiter', TRUE, 'Talent Acquisition Lead at CloudSoft'),
    ('Rohan Mehta', 'student@jobportal.com', '9876543212', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'student', TRUE, 'Full-stack developer passionate about React, Node.js, and PostgreSQL.')
ON CONFLICT (email) DO NOTHING;

-- Skills
INSERT INTO skills (name)
VALUES
    ('React.js'), ('TypeScript'), ('Tailwind CSS'), ('JavaScript'), ('REST APIs'), ('Git'),
    ('Node.js'), ('Express.js'), ('PostgreSQL'), ('Redis'), ('AWS'), ('Docker'),
    ('Figma'), ('Prototyping'), ('User Research'), ('Design Systems'),
    ('Python'), ('TensorFlow'), ('SQL'), ('Pandas'), ('CI/CD')
ON CONFLICT (name) DO NOTHING;

-- Student skills for Rohan Mehta
INSERT INTO user_skills (user_id, skill_id)
SELECT u.id, s.id
FROM users u
JOIN skills s ON s.name IN ('React.js', 'Node.js', 'Express.js', 'PostgreSQL', 'JavaScript', 'Tailwind CSS', 'Git')
WHERE u.email = 'student@jobportal.com'
ON CONFLICT DO NOTHING;

-- Companies
INSERT INTO companies (name, description, website, location, user_id, is_verified)
SELECT 'TechCorp India', 'Leading enterprise SaaS and cloud engineering company.', 'https://techcorp.example.com', 'Bangalore', u.id, TRUE
FROM users u WHERE u.email = 'recruiter@techcorp.com'
ON CONFLICT (name) DO NOTHING;

INSERT INTO companies (name, description, website, location, user_id, is_verified)
SELECT 'CloudSoft Solutions', 'High-throughput distributed systems and developer tooling.', 'https://cloudsoft.example.com', 'Hyderabad', u.id, TRUE
FROM users u WHERE u.email = 'recruiter@cloudsoft.com'
ON CONFLICT (name) DO NOTHING;

INSERT INTO companies (name, description, website, location, user_id, is_verified)
SELECT 'DataWave AI', 'Applied machine learning and analytics platform.', 'https://datawave.example.com', 'Pune', u.id, TRUE
FROM users u WHERE u.email = 'recruiter@techcorp.com'
ON CONFLICT (name) DO NOTHING;

-- Jobs (only insert if jobs table is empty)
INSERT INTO jobs (title, description, salary, experience_level, location, job_type, position, company_id, created_by)
SELECT 'Senior Frontend Developer',
       'Build beautiful, high-performance React applications used by millions of users. Own features end-to-end and collaborate with design and product teams.',
       25, 3, 'Bangalore', 'Full Time', 3, c.id, u.id
FROM companies c, users u
WHERE c.name = 'TechCorp India' AND u.email = 'recruiter@techcorp.com'
  AND NOT EXISTS (SELECT 1 FROM jobs WHERE title = 'Senior Frontend Developer');

INSERT INTO jobs (title, description, salary, experience_level, location, job_type, position, company_id, created_by)
SELECT 'Backend Engineer (Node.js & PostgreSQL)',
       'Design, build, and scale high-throughput REST APIs and microservices. Work with Node.js, Express, PostgreSQL, Redis, and AWS.',
       18, 2, 'Hyderabad', 'Full Time', 2, c.id, u.id
FROM companies c, users u
WHERE c.name = 'CloudSoft Solutions' AND u.email = 'recruiter@cloudsoft.com'
  AND NOT EXISTS (SELECT 1 FROM jobs WHERE title = 'Backend Engineer (Node.js & PostgreSQL)');

INSERT INTO jobs (title, description, salary, experience_level, location, job_type, position, company_id, created_by)
SELECT 'FullStack Developer (PERN)',
       'Own features from PostgreSQL schema to React UI in an agile startup environment.',
       20, 2, 'Delhi NCR', 'Remote', 4, c.id, u.id
FROM companies c, users u
WHERE c.name = 'TechCorp India' AND u.email = 'recruiter@techcorp.com'
  AND NOT EXISTS (SELECT 1 FROM jobs WHERE title = 'FullStack Developer (PERN)');

INSERT INTO jobs (title, description, salary, experience_level, location, job_type, position, company_id, created_by)
SELECT 'Data Scientist',
       'Analyze complex datasets, build and deploy ML models using Python, TensorFlow, and SQL.',
       22, 3, 'Pune', 'Full Time', 2, c.id, u.id
FROM companies c, users u
WHERE c.name = 'DataWave AI' AND u.email = 'recruiter@techcorp.com'
  AND NOT EXISTS (SELECT 1 FROM jobs WHERE title = 'Data Scientist');

INSERT INTO jobs (title, description, salary, experience_level, location, job_type, position, company_id, created_by)
SELECT 'UI/UX Designer',
       'Craft intuitive, visually stunning user experiences, wireframes, prototypes, and design systems.',
       14, 1, 'Mumbai', 'Full Time', 1, c.id, u.id
FROM companies c, users u
WHERE c.name = 'CloudSoft Solutions' AND u.email = 'recruiter@cloudsoft.com'
  AND NOT EXISTS (SELECT 1 FROM jobs WHERE title = 'UI/UX Designer');

-- Job Skills
INSERT INTO job_skills (job_id, skill_id)
SELECT j.id, s.id FROM jobs j JOIN skills s ON s.name IN ('React.js', 'TypeScript', 'Tailwind CSS', 'REST APIs', 'Git')
WHERE j.title = 'Senior Frontend Developer'
ON CONFLICT DO NOTHING;

INSERT INTO job_skills (job_id, skill_id)
SELECT j.id, s.id FROM jobs j JOIN skills s ON s.name IN ('Node.js', 'Express.js', 'PostgreSQL', 'Redis', 'AWS', 'Docker')
WHERE j.title = 'Backend Engineer (Node.js & PostgreSQL)'
ON CONFLICT DO NOTHING;

INSERT INTO job_skills (job_id, skill_id)
SELECT j.id, s.id FROM jobs j JOIN skills s ON s.name IN ('React.js', 'Node.js', 'Express.js', 'PostgreSQL', 'Tailwind CSS', 'Git')
WHERE j.title = 'FullStack Developer (PERN)'
ON CONFLICT DO NOTHING;

INSERT INTO job_skills (job_id, skill_id)
SELECT j.id, s.id FROM jobs j JOIN skills s ON s.name IN ('Python', 'TensorFlow', 'SQL', 'Pandas')
WHERE j.title = 'Data Scientist'
ON CONFLICT DO NOTHING;

INSERT INTO job_skills (job_id, skill_id)
SELECT j.id, s.id FROM jobs j JOIN skills s ON s.name IN ('Figma', 'Prototyping', 'User Research', 'Design Systems')
WHERE j.title = 'UI/UX Designer'
ON CONFLICT DO NOTHING;
