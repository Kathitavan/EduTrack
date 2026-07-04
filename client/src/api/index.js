const STORAGE_KEY = 'edutrack_demo_state';

const today = new Date();
const isoDate = (date) => date.toISOString().split('T')[0];
const daysAgo = (days) => {
  const date = new Date(today);
  date.setDate(date.getDate() - days);
  return isoDate(date);
};
const daysFromNow = (days) => {
  const date = new Date(today);
  date.setDate(date.getDate() + days);
  return isoDate(date);
};
const currentMonth = today.toLocaleString('default', { month: 'long', year: 'numeric' });

const makeResponse = (data) => Promise.resolve({ data });

const seedStudents = [
  ['stu-1', 'Priya Sharma', '10th', 'Raj Sharma', '+91 98765 43210', 1800, 'Paid', daysFromNow(12)],
  ['stu-2', 'Arjun Kumar', '9th', 'Suresh Kumar', '+91 98765 43211', 1600, 'Pending', daysFromNow(6)],
  ['stu-3', 'Sneha Patel', '10th', 'Meena Patel', '+91 98765 43212', 1800, 'Overdue', daysAgo(7)],
  ['stu-4', 'Rahul Singh', '8th', 'Amit Singh', '+91 98765 43213', 1400, 'Paid', daysFromNow(18)],
  ['stu-5', 'Kavya Nair', '9th', 'Pradeep Nair', '+91 98765 43214', 1600, 'Pending', daysFromNow(3)],
  ['stu-6', 'Ishaan Mehta', '7th', 'Nisha Mehta', '+91 98765 43215', 1300, 'Paid', daysFromNow(14)],
  ['stu-7', 'Aanya Iyer', '8th', 'Lakshmi Iyer', '+91 98765 43216', 1400, 'Overdue', daysAgo(3)],
  ['stu-8', 'Dev Reddy', '6th', 'Manoj Reddy', '+91 98765 43217', 1200, 'Pending', daysFromNow(8)],
  ['stu-9', 'Nikita Das', '10th', 'Anita Das', '+91 98765 43218', 1800, 'Paid', daysFromNow(20)],
  ['stu-10', 'Varun Rao', '9th', 'Kiran Rao', '+91 98765 43219', 1600, 'Overdue', daysAgo(10)],
  ['stu-11', 'Meera Joshi', '7th', 'Vikram Joshi', '+91 98765 43220', 1300, 'Pending', daysFromNow(5)],
  ['stu-12', 'Kabir Khan', '6th', 'Farah Khan', '+91 98765 43221', 1200, 'Paid', daysFromNow(11)],
];

const buildSeedState = () => {
  const students = seedStudents.map(([id, name, classGrade, parentName, parentWhatsApp, monthlyFee], index) => ({
    _id: id,
    name,
    classGrade,
    parentName,
    parentWhatsApp,
    monthlyFee,
    joinDate: daysAgo(120 - index * 6),
    active: true,
  }));

  const fees = seedStudents.map(([id, , , , , amount, status, dueDate], index) => ({
    _id: `fee-${index + 1}`,
    student: id,
    month: currentMonth,
    amount,
    dueDate,
    status,
    paidDate: status === 'Paid' ? daysAgo((index % 5) + 1) : null,
  }));

  const attendance = [];
  for (let day = 0; day < 18; day += 1) {
    const date = daysAgo(day);
    students.forEach((student, index) => {
      const status = (index + day) % 11 === 0 ? 'Absent' : (index + day) % 7 === 0 ? 'Late' : 'Present';
      attendance.push({
        _id: `att-${date}-${student._id}`,
        student: student._id,
        date,
        status,
      });
    });
  }

  return {
    students,
    fees,
    attendance,
    exams: [
      {
        _id: 'exam-1',
        title: 'Mid-Term Assessment',
        subject: 'Mathematics',
        date: daysFromNow(9),
        totalMarks: 100,
        results: [
          { student: 'stu-1', marks: 88 },
          { student: 'stu-3', marks: 91 },
          { student: 'stu-9', marks: 84 },
        ],
      },
      {
        _id: 'exam-2',
        title: 'Weekly Science Quiz',
        subject: 'Science',
        date: daysAgo(2),
        totalMarks: 50,
        results: [
          { student: 'stu-2', marks: 39 },
          { student: 'stu-5', marks: 42 },
          { student: 'stu-8', marks: 36 },
        ],
      },
    ],
    announcements: [
      {
        _id: 'ann-1',
        title: 'Parent Meeting Reminder',
        message: 'Monthly parent-teacher discussion is scheduled for Saturday at 5 PM.',
        createdAt: daysAgo(1),
      },
    ],
    notifications: [
      {
        _id: 'note-1',
        message: 'WhatsApp reminder sent to Meena Patel - Fee due for Sneha Patel',
        createdAt: new Date(today.getTime() - 1000 * 60 * 45).toISOString(),
        type: 'fee',
      },
    ],
  };
};

const normalizeFeeStatuses = (state) => ({
  ...state,
  fees: state.fees.map((fee) => {
    if (fee.status === 'Paid') return fee;
    return new Date(fee.dueDate) < new Date(isoDate(new Date()))
      ? { ...fee, status: 'Overdue' }
      : { ...fee, status: 'Pending' };
  }),
});

const readState = () => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seeded = buildSeedState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }

  try {
    return normalizeFeeStatuses(JSON.parse(raw));
  } catch {
    const seeded = buildSeedState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
};

const writeState = (state) => {
  const normalized = normalizeFeeStatuses(state);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  window.dispatchEvent(new Event('edutrack-state-change'));
  return normalized;
};

const id = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const withStudent = (state, record) => ({
  ...record,
  student: state.students.find((student) => student._id === (record.student?._id || record.student)) || record.student,
});

const addNotification = (state, message, type = 'whatsapp') => ({
  ...state,
  notifications: [
    {
      _id: id('note'),
      message,
      createdAt: new Date().toISOString(),
      type,
    },
    ...state.notifications,
  ].slice(0, 30),
});

export const login = ({ email }) => makeResponse({
  token: 'demo-local-session',
  user: { name: 'Demo Admin', email: email || 'admin@edutrack.demo' },
});

export const getStudents = () => makeResponse(readState().students);

export const addStudent = (data) => {
  const state = readState();
  const student = {
    _id: id('stu'),
    ...data,
    monthlyFee: Number(data.monthlyFee),
    joinDate: isoDate(new Date()),
    active: true,
  };
  const dueDate = daysFromNow(10);
  writeState({
    ...state,
    students: [student, ...state.students],
    fees: [{
      _id: id('fee'),
      student: student._id,
      month: currentMonth,
      amount: student.monthlyFee,
      dueDate,
      status: 'Pending',
      paidDate: null,
    }, ...state.fees],
  });
  return makeResponse(student);
};

export const updateStudent = (studentId, data) => {
  const state = readState();
  const monthlyFee = Number(data.monthlyFee);
  const students = state.students.map((student) => (
    student._id === studentId ? { ...student, ...data, monthlyFee } : student
  ));
  const fees = state.fees.map((fee) => (
    fee.student === studentId && fee.month === currentMonth ? { ...fee, amount: monthlyFee } : fee
  ));
  writeState({ ...state, students, fees });
  return makeResponse(students.find((student) => student._id === studentId));
};

export const deleteStudent = (studentId) => {
  const state = readState();
  writeState({
    ...state,
    students: state.students.filter((student) => student._id !== studentId),
    fees: state.fees.filter((fee) => (fee.student?._id || fee.student) !== studentId),
    attendance: state.attendance.filter((item) => (item.student?._id || item.student) !== studentId),
    exams: state.exams.map((exam) => ({
      ...exam,
      results: exam.results.filter((result) => (result.student?._id || result.student) !== studentId),
    })),
  });
  return makeResponse({ ok: true });
};

export const markAttendance = ({ studentId, date, status }) => {
  let state = readState();
  const existing = state.attendance.find((item) => item.student === studentId && item.date === date);
  const attendance = existing
    ? state.attendance.map((item) => (item._id === existing._id ? { ...item, status } : item))
    : [{ _id: id('att'), student: studentId, date, status }, ...state.attendance];

  state = { ...state, attendance };
  if (status === 'Absent') {
    const student = state.students.find((item) => item._id === studentId);
    if (student) {
      state = addNotification(
        state,
        `WhatsApp alert sent to ${student.parentName} - ${student.name} marked absent on ${date}`,
        'attendance',
      );
    }
  }
  writeState(state);
  return makeResponse(attendance.find((item) => item.student === studentId && item.date === date));
};

export const getAttendanceByDate = (date) => {
  const state = readState();
  return makeResponse(state.attendance.filter((item) => item.date === date).map((item) => withStudent(state, item)));
};

export const getStudentMonthlySummary = (studentId, month, year) => {
  const state = readState();
  const records = state.attendance.filter((item) => {
    const itemDate = new Date(item.date);
    return item.student === studentId && itemDate.getMonth() + 1 === Number(month) && itemDate.getFullYear() === Number(year);
  });
  const present = records.filter((item) => item.status === 'Present' || item.status === 'Late').length;
  return makeResponse({ total: records.length, present, percentage: records.length ? Math.round((present / records.length) * 100) : 0 });
};

export const getFees = () => {
  const state = readState();
  return makeResponse(state.fees.map((fee) => withStudent(state, fee)));
};

export const markPaid = ({ studentId, month, amount }) => {
  const state = readState();
  const existing = state.fees.find((fee) => fee.student === studentId && fee.month === month);
  const fee = {
    _id: existing?._id || id('fee'),
    student: studentId,
    month,
    amount: Number(amount),
    dueDate: existing?.dueDate || daysFromNow(10),
    status: 'Paid',
    paidDate: new Date().toISOString(),
  };
  const fees = existing
    ? state.fees.map((item) => (item._id === existing._id ? fee : item))
    : [fee, ...state.fees];
  writeState({ ...state, fees });
  return makeResponse(fee);
};

export const sendFeeReminder = (feeId) => {
  const state = readState();
  const fee = state.fees.find((item) => item._id === feeId);
  const student = state.students.find((item) => item._id === (fee?.student?._id || fee?.student));
  if (!fee || !student) return Promise.reject(new Error('Fee record not found'));

  const nextState = addNotification(
    state,
    `WhatsApp reminder sent to ${student.parentName} - Fee due for ${student.name}`,
    'fee',
  );
  writeState(nextState);
  return makeResponse({ message: 'Simulated WhatsApp reminder sent' });
};

export const getNotifications = () => makeResponse(readState().notifications);

export const getExams = () => {
  const state = readState();
  return makeResponse(state.exams.map((exam) => ({
    ...exam,
    results: exam.results.map((result) => withStudent(state, result)),
  })));
};

export const createExam = (data) => {
  const state = readState();
  const exam = { _id: id('exam'), ...data, totalMarks: Number(data.totalMarks), results: [] };
  writeState({ ...state, exams: [exam, ...state.exams] });
  return makeResponse(exam);
};

export const addExamResults = (examId, results) => {
  const state = readState();
  const exams = state.exams.map((exam) => (
    exam._id === examId
      ? { ...exam, results: results.map((result) => ({ student: result.studentId, marks: Number(result.marks) })) }
      : exam
  ));
  writeState({ ...state, exams });
  return makeResponse(exams.find((exam) => exam._id === examId));
};

export const notifyExamResults = (examId) => {
  const state = readState();
  const exam = state.exams.find((item) => item._id === examId);
  if (!exam) return Promise.reject(new Error('Exam not found'));
  const nextState = addNotification(state, `WhatsApp results broadcast simulated for ${exam.title}`, 'exam');
  writeState(nextState);
  return makeResponse({ message: 'Simulated result notifications sent' });
};

export const getAnnouncements = () => makeResponse(readState().announcements);

export const createAnnouncement = (data) => {
  let state = readState();
  const announcement = { _id: id('ann'), ...data, createdAt: new Date().toISOString() };
  state = addNotification(state, `WhatsApp broadcast sent to all parents - ${data.title}`, 'announcement');
  writeState({ ...state, announcements: [announcement, ...state.announcements] });
  return makeResponse(announcement);
};

export const resetDemoData = () => {
  const seeded = buildSeedState();
  writeState(seeded);
  return makeResponse(seeded);
};
