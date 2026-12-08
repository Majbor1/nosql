use("company_db");

// 1. Cleanup
db.employees.drop();

// 2. Data Insertion (15 Documents)
db.employees.insertMany([
  { first_name: "Alice", last_name: "Smith", email: "alice.smith@techcorp.com", department: "Engineering", job_title: "Backend Developer", salary: 85000, hire_date: "2021-03-15", city: "New York", is_remote: true, skills: ["Python", "PostgreSQL", "Docker"] },
  { first_name: "Bob", last_name: "Jones", email: "bob.jones@techcorp.com", department: "Engineering", job_title: "Frontend Developer", salary: 78000, hire_date: "2022-06-01", city: "Chicago", is_remote: false, skills: ["JavaScript", "React", "CSS"] },
  { first_name: "Charlie", last_name: "Brown", email: "charlie.brown@techcorp.com", department: "Marketing", job_title: "SEO Specialist", salary: 62000, hire_date: "2020-01-10", city: "New York", is_remote: true, skills: ["Analytics", "Content", "SEO"] },
  { first_name: "Diana", last_name: "Prince", email: "diana.prince@techcorp.com", department: "Human Resources", job_title: "HR Manager", salary: 75000, hire_date: "2019-11-20", city: "Austin", is_remote: false, skills: ["Recruiting", "Onboarding"] },
  { first_name: "Ethan", last_name: "Hunt", email: "ethan.hunt@techcorp.com", department: "Sales", job_title: "Account Executive", salary: 68000, hire_date: "2023-02-14", city: "Chicago", is_remote: true, skills: ["CRM", "Negotiation"] },
  { first_name: "Fiona", last_name: "Gallagher", email: "fiona.gallagher@techcorp.com", department: "Engineering", job_title: "DevOps Engineer", salary: 92000, hire_date: "2020-08-05", city: "Austin", is_remote: false, skills: ["Docker", "Kubernetes", "AWS"] },
  { first_name: "George", last_name: "Clark", email: "george.clark@techcorp.com", department: "Finance", job_title: "Financial Analyst", salary: 71000, hire_date: "2021-10-11", city: "New York", is_remote: false, skills: ["Excel", "SQL", "Forecasting"] },
  { first_name: "Hannah", last_name: "Abbott", email: "hannah.abbott@techcorp.com", department: "Engineering", job_title: "QA Engineer", salary: 65000, hire_date: "2022-09-01", city: "Chicago", is_remote: true, skills: ["Python", "Selenium", "Cypress"] },
  { first_name: "Ian", last_name: "Malcolm", email: "ian.malcolm@techcorp.com", department: "Data", job_title: "Data Scientist", salary: 98000, hire_date: "2018-05-23", city: "Austin", is_remote: true, skills: ["Python", "MongoDB", "Machine Learning"] },
  { first_name: "Julia", last_name: "Roberts", email: "julia.roberts@techcorp.com", department: "Marketing", job_title: "Content Strategist", salary: 59000, hire_date: "2023-01-09", city: "New York", is_remote: false, skills: ["Copywriting", "Social Media"] },
  { first_name: "Kevin", last_name: "Bacon", email: "kevin.bacon@techcorp.com", department: "Sales", job_title: "Sales Director", salary: 115000, hire_date: "2017-04-18", city: "Chicago", is_remote: false, skills: ["Leadership", "B2B", "CRM"] },
  { first_name: "Laura", last_name: "Croft", email: "laura.croft@techcorp.com", department: "Engineering", job_title: "Security Specialist", salary: 91000, hire_date: "2021-12-01", city: "Austin", is_remote: true, skills: ["Linux", "PenTesting", "Python"] },
  { first_name: "Michael", last_name: "Scott", email: "michael.scott@techcorp.com", department: "Sales", job_title: "Regional Manager", salary: 82000, hire_date: "2016-03-01", city: "Scranton", is_remote: false, skills: ["Sales", "Management"] },
  { first_name: "Steve", last_name: "Rogers", email: "steve.rogers@techcorp.com", department: "Engineering", job_title: "Engineering Manager", salary: 125000, hire_date: "2015-06-15", city: "New York", is_remote: false, skills: ["Architecture", "Agile", "Leadership"] },
  { first_name: "Tony", last_name: "Stark", email: "tony.stark@techcorp.com", department: "Engineering", job_title: "Principal Architect", salary: 145000, hire_date: "2014-01-01", city: "Austin", is_remote: true, skills: ["Distributed Systems", "MongoDB", "Cloud"] }
]);

db.employees.find();

