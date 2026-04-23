/* =====================
   STUDENT PERFORMANCE API - BACKEND
   ===================== */

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

/* =====================
   MIDDLEWARE
   ===================== */
app.use(cors());
app.use(express.json());

/* =====================
   IN-MEMORY DATA STORAGE
   ===================== */
let students = [
    {
        id: 1,
        name: 'Aarav Sharma',
        rollNumber: 'SH001',
        marks: [88, 92, 85],
        total: 265,
        percentage: 88,
        grade: 'A'
    },
    {
        id: 2,
        name: 'Priya Gupta',
        rollNumber: 'SH002',
        marks: [95, 93, 97],
        total: 285,
        percentage: 95,
        grade: 'A'
    },
    {
        id: 3,
        name: 'Rohan Verma',
        rollNumber: 'SH003',
        marks: [78, 85, 82],
        total: 245,
        percentage: 82,
        grade: 'B'
    },
    {
        id: 4,
        name: 'Disha Patel',
        rollNumber: 'SH004',
        marks: [90, 88, 91],
        total: 269,
        percentage: 90,
        grade: 'A'
    },
    {
        id: 5,
        name: 'Arjun Singh',
        rollNumber: 'SH005',
        marks: [72, 75, 78],
        total: 225,
        percentage: 75,
        grade: 'B'
    }
];

let nextId = 6;

/* =====================
   UTILITY FUNCTIONS
   ===================== */

/**
 * Calculate percentage from marks array
 * @param {Array} marks - Array of 3 marks
 * @returns {Number} Percentage (0-100)
 */
function calculatePercentage(marks) {
    if (!Array.isArray(marks) || marks.length !== 3) {
        throw new Error('Marks must be an array of 3 values');
    }
    const total = marks.reduce((sum, mark) => sum + mark, 0);
    return Math.round((total / 300) * 100);
}

/**
 * Calculate total marks from marks array
 * @param {Array} marks - Array of 3 marks
 * @returns {Number} Total marks
 */
function calculateTotal(marks) {
    if (!Array.isArray(marks) || marks.length !== 3) {
        throw new Error('Marks must be an array of 3 values');
    }
    return marks.reduce((sum, mark) => sum + mark, 0);
}

/**
 * Get grade based on percentage
 * @param {Number} percentage - Student percentage
 * @returns {String} Grade (A, B, C, D, F)
 */
function getGrade(percentage) {
    if (percentage >= 90) return 'A';
    if (percentage >= 75) return 'B';
    if (percentage >= 60) return 'C';
    if (percentage >= 40) return 'D';
    return 'F';
}

/**
 * Validate student marks
 * @param {Array} marks - Array of 3 marks
 * @returns {Boolean} True if valid
 */
function validateMarks(marks) {
    if (!Array.isArray(marks) || marks.length !== 3) {
        return false;
    }
    return marks.every(mark => typeof mark === 'number' && mark >= 0 && mark <= 100);
}

/**
 * Find topper student
 * @returns {Object} Student with highest percentage
 */
function findTopper() {
    if (students.length === 0) return null;
    return students.reduce((topper, current) => 
        current.percentage > topper.percentage ? current : topper
    );
}

/**
 * Calculate average marks across all students
 * @returns {Object} Average marks for each subject and overall
 */
function calculateAverageMarks() {
    if (students.length === 0) {
        return {
            average_subject1: 0,
            average_subject2: 0,
            average_subject3: 0,
            overall_average: 0
        };
    }

    const averages = {
        average_subject1: 0,
        average_subject2: 0,
        average_subject3: 0,
        overall_average: 0
    };

    let sum1 = 0, sum2 = 0, sum3 = 0;

    students.forEach(student => {
        sum1 += student.marks[0];
        sum2 += student.marks[1];
        sum3 += student.marks[2];
    });

    averages.average_subject1 = Math.round(sum1 / students.length);
    averages.average_subject2 = Math.round(sum2 / students.length);
    averages.average_subject3 = Math.round(sum3 / students.length);
    averages.overall_average = Math.round(
        (sum1 + sum2 + sum3) / (students.length * 3)
    );

    return averages;
}

/* =====================
   API ROUTES
   ===================== */

/**
 * GET /
 * Health check endpoint
 */
app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Student Performance Analysis Dashboard API',
        version: '1.0.0',
        status: 'running'
    });
});

/**
 * GET /students
 * Retrieve all students
 * Query params: sort (by percentage/name)
 */
app.get('/students', (req, res) => {
    try {
        const { sort } = req.query;
        let sortedStudents = [...students];

        if (sort === 'percentage') {
            sortedStudents.sort((a, b) => b.percentage - a.percentage);
        } else if (sort === 'name') {
            sortedStudents.sort((a, b) => a.name.localeCompare(b.name));
        }

        res.status(200).json({
            success: true,
            total: sortedStudents.length,
            data: sortedStudents
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving students',
            error: error.message
        });
    }
});

/**
 * GET /students/:id
 * Retrieve single student by ID
 */
app.get('/students/:id', (req, res) => {
    try {
        const { id } = req.params;
        const student = students.find(s => s.id === parseInt(id));

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        res.status(200).json({
            success: true,
            data: student
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving student',
            error: error.message
        });
    }
});

/**
 * POST /students
 * Add new student
 * Body: { name, rollNumber, marks: [m1, m2, m3] }
 */
app.post('/students', (req, res) => {
    try {
        const { name, rollNumber, marks } = req.body;

        // Validation
        if (!name || !rollNumber || !marks) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: name, rollNumber, marks'
            });
        }

        if (typeof name !== 'string' || name.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Name must be a non-empty string'
            });
        }

        if (typeof rollNumber !== 'string' || rollNumber.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Roll number must be a non-empty string'
            });
        }

        // Check if roll number already exists
        if (students.some(s => s.rollNumber === rollNumber)) {
            return res.status(400).json({
                success: false,
                message: 'Roll number already exists'
            });
        }

        if (!validateMarks(marks)) {
            return res.status(400).json({
                success: false,
                message: 'Marks must be an array of 3 numbers between 0-100'
            });
        }

        // Calculate derived fields
        const total = calculateTotal(marks);
        const percentage = calculatePercentage(marks);
        const grade = getGrade(percentage);

        // Create new student
        const newStudent = {
            id: nextId++,
            name: name.trim(),
            rollNumber: rollNumber.trim(),
            marks,
            total,
            percentage,
            grade
        };

        students.push(newStudent);

        res.status(201).json({
            success: true,
            message: 'Student added successfully',
            data: newStudent
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error adding student',
            error: error.message
        });
    }
});

/**
 * PUT /students/:id
 * Update student
 * Body: { name, rollNumber, marks }
 */
app.put('/students/:id', (req, res) => {
    try {
        const { id } = req.params;
        const { name, rollNumber, marks } = req.body;

        const studentIndex = students.findIndex(s => s.id === parseInt(id));

        if (studentIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        // Update fields if provided
        if (name) students[studentIndex].name = name.trim();
        if (rollNumber) students[studentIndex].rollNumber = rollNumber.trim();
        
        if (marks) {
            if (!validateMarks(marks)) {
                return res.status(400).json({
                    success: false,
                    message: 'Marks must be an array of 3 numbers between 0-100'
                });
            }
            students[studentIndex].marks = marks;
            students[studentIndex].total = calculateTotal(marks);
            students[studentIndex].percentage = calculatePercentage(marks);
            students[studentIndex].grade = getGrade(students[studentIndex].percentage);
        }

        res.status(200).json({
            success: true,
            message: 'Student updated successfully',
            data: students[studentIndex]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating student',
            error: error.message
        });
    }
});

/**
 * DELETE /students/:id
 * Delete student
 */
app.delete('/students/:id', (req, res) => {
    try {
        const { id } = req.params;
        const studentIndex = students.findIndex(s => s.id === parseInt(id));

        if (studentIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        const deletedStudent = students.splice(studentIndex, 1)[0];

        res.status(200).json({
            success: true,
            message: 'Student deleted successfully',
            data: deletedStudent
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting student',
            error: error.message
        });
    }
});

/**
 * GET /analytics
 * Get analytics data
 */
app.get('/analytics', (req, res) => {
    try {
        const topper = findTopper();
        const averageMarks = calculateAverageMarks();

        // Calculate grade distribution
        const gradeDistribution = {
            A: 0,
            B: 0,
            C: 0,
            D: 0,
            F: 0
        };

        students.forEach(student => {
            gradeDistribution[student.grade]++;
        });

        // Calculate percentile ranges
        const percentiles = {
            highest: students.length > 0 ? Math.max(...students.map(s => s.percentage)) : 0,
            lowest: students.length > 0 ? Math.min(...students.map(s => s.percentage)) : 0,
            average: students.length > 0 
                ? Math.round(students.reduce((sum, s) => sum + s.percentage, 0) / students.length) 
                : 0
        };

        res.status(200).json({
            success: true,
            data: {
                total_students: students.length,
                topper: topper || null,
                average_marks: averageMarks,
                grade_distribution: gradeDistribution,
                percentiles: percentiles
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving analytics',
            error: error.message
        });
    }
});

/**
 * GET /analytics/grade-distribution
 * Get grade distribution
 */
app.get('/analytics/grade-distribution', (req, res) => {
    try {
        const distribution = {
            A: 0,
            B: 0,
            C: 0,
            D: 0,
            F: 0
        };

        students.forEach(student => {
            distribution[student.grade]++;
        });

        res.status(200).json({
            success: true,
            data: distribution
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving grade distribution',
            error: error.message
        });
    }
});

/**
 * GET /analytics/subject-averages
 * Get subject-wise averages
 */
app.get('/analytics/subject-averages', (req, res) => {
    try {
        if (students.length === 0) {
            return res.status(200).json({
                success: true,
                data: {
                    subject1: 0,
                    subject2: 0,
                    subject3: 0
                }
            });
        }

        let sum1 = 0, sum2 = 0, sum3 = 0;

        students.forEach(student => {
            sum1 += student.marks[0];
            sum2 += student.marks[1];
            sum3 += student.marks[2];
        });

        res.status(200).json({
            success: true,
            data: {
                subject1: Math.round(sum1 / students.length),
                subject2: Math.round(sum2 / students.length),
                subject3: Math.round(sum3 / students.length)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving subject averages',
            error: error.message
        });
    }
});

/* =====================
   ERROR HANDLING
   ===================== */

/**
 * 404 Route handler
 */
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found',
        endpoint: req.path,
        method: req.method
    });
});

/**
 * Global error handler
 */
app.use((error, req, res, next) => {
    console.error('Error:', error);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
    });
});

/* =====================
   SERVER STARTUP
   ===================== */

app.listen(PORT, () => {
    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║   Student Performance Analysis Dashboard API          ║');
    console.log('╠════════════════════════════════════════════════════════╣');
    console.log(`║  Server running on: http://localhost:${PORT}             ║`);
    console.log('║  CORS Enabled for Frontend Integration               ║');
    console.log('║  In-Memory Storage (Data resets on server restart)   ║');
    console.log('╠════════════════════════════════════════════════════════╣');
    console.log('║  Available Endpoints:                                  ║');
    console.log('║  ✓ GET  /                    (Health check)           ║');
    console.log('║  ✓ GET  /students            (Get all students)       ║');
    console.log('║  ✓ GET  /students/:id        (Get single student)     ║');
    console.log('║  ✓ POST /students            (Add new student)        ║');
    console.log('║  ✓ PUT  /students/:id        (Update student)         ║');
    console.log('║  ✓ DELETE /students/:id      (Delete student)         ║');
    console.log('║  ✓ GET  /analytics           (Get all analytics)      ║');
    console.log('║  ✓ GET  /analytics/grade-distribution                ║');
    console.log('║  ✓ GET  /analytics/subject-averages                  ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');
});
