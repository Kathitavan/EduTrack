// In-memory data store for TEST_MODE
let data = {
  students: [
    { _id: "1", name: "Priya Sharma", classGrade: "10th", parentName: "Raj Sharma", parentWhatsApp: "+919876543210", monthlyFee: 1500, joinDate: "2024-01-10", active: true },
    { _id: "2", name: "Arjun Kumar", classGrade: "9th", parentName: "Suresh Kumar", parentWhatsApp: "+919876543211", monthlyFee: 1200, joinDate: "2024-02-15", active: true },
    { _id: "3", name: "Sneha Patel", classGrade: "10th", parentName: "Meena Patel", parentWhatsApp: "+919876543212", monthlyFee: 1500, joinDate: "2024-01-20", active: true },
    { _id: "4", name: "Rahul Singh", classGrade: "8th", parentName: "Amit Singh", parentWhatsApp: "+919876543213", monthlyFee: 1000, joinDate: "2024-03-01", active: true },
    { _id: "5", name: "Kavya Nair", classGrade: "9th", parentName: "Pradeep Nair", parentWhatsApp: "+919876543214", monthlyFee: 1200, joinDate: "2024-02-28", active: true }
  ],
  fees: [
    { _id: "f1", student: "1", month: "June 2025", amount: 1500, status: "Paid", paidDate: "2025-06-02" },
    { _id: "f2", student: "2", month: "June 2025", amount: 1200, status: "Pending", paidDate: null },
    { _id: "f3", student: "3", month: "June 2025", amount: 1500, status: "Paid", paidDate: "2025-06-05" }
  ],
  exams: [
    {
      _id: "e1", title: "Unit Test 1", subject: "Mathematics",
      date: "2025-06-10", totalMarks: 50,
      results: [
        { student: { _id: "1", name: "Priya Sharma" }, marks: 45, percentage: 90, grade: "A+" },
        { student: { _id: "2", name: "Arjun Kumar" }, marks: 38, percentage: 76, grade: "B" }
      ]
    }
  ],
  attendance: [],
  announcements: [
    { _id: "a1", title: "Summer Holidays", message: "Center will be closed from June 20th to July 1st.", createdAt: new Date() }
  ]
};

// Seed 7 days of attendance
const today = new Date();
for(let i=0; i<7; i++) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    data.students.forEach(s => {
        data.attendance.push({
            _id: `att_${s._id}_${i}`,
            student: s,
            date: new Date(d.setHours(0,0,0,0)),
            status: Math.random() > 0.1 ? 'Present' : 'Absent'
        });
    });
}

module.exports = data;
