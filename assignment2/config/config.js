const config = {
  port: Number(process.env.PORT) || 3000,
  salary: {
    standardDeduction: 42500,
    pensionRate: 0.1,
    medicalRate: 0.02,
    incomeTaxRate: 0.1
  },
  student: {
    name: process.env.STUDENT_NAME || 'Aikyn Turash',
    id: process.env.STUDENT_ID || '240103190',
    variant: 'Variant 19: Job Board and Internships',
    domain: 'Job Board and Internships'
  }
};

module.exports = config;
