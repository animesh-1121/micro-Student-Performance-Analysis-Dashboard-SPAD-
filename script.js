/* =====================
   API CONFIGURATION
   ===================== */
const API_BASE_URL = 'http://localhost:5000';


/* =====================
   UTILITY FUNCTIONS
   ===================== */
function getGrade(percentage) {
    if (percentage >= 90) return 'A';
    if (percentage >= 75) return 'B';
    if (percentage >= 60) return 'C';
    if (percentage >= 40) return 'D';
    return 'F';
}

function getGradeClass(grade) {
    return `grade-${grade.toLowerCase()}`;
}

/* =====================
   API FUNCTIONS
   ===================== */

/**
 * Get all students from API
 */
async function getStudents() {
    try {
        const response = await fetch(`${API_BASE_URL}/students`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        return data.data || [];
    } catch (error) {
        console.error('Error fetching students:', error);
        showErrorMessage('Failed to fetch students');
        return [];
    }
}

/**
 * Add new student via API
 */
async function addStudent(studentData) {
    try {
        const response = await fetch(`${API_BASE_URL}/students`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(studentData)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to add student');
        }

        const data = await response.json();
        return data.data;
    } catch (error) {
        console.error('Error adding student:', error);
        throw error;
    }
}

/**
 * Delete student via API
 */
async function deleteStudent(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/students/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Failed to delete student');
        }

        return await response.json();
    } catch (error) {
        console.error('Error deleting student:', error);
        throw error;
    }
}

/* =====================
   NAVIGATION
   ===================== */
/* =====================
   AUTH / PROTECTION
   ===================== */
const AUTH_KEY = 'isLoggedIn';
const ADMIN_EMAIL = 'admin@gmail.com';
const ADMIN_PASSWORD = '1234';

function isAuthenticated() {
    return localStorage.getItem(AUTH_KEY) === 'true';
}

function setAuthenticated(val) {
    if (val) localStorage.setItem(AUTH_KEY, 'true');
    else localStorage.removeItem(AUTH_KEY);
}

function logout() {
    setAuthenticated(false);
    window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', function() {
    const isLoginPage = !!document.getElementById('loginForm');
    const logoutBtn = document.getElementById('logoutBtn');

    // If on login page and already authenticated -> redirect to dashboard
    if (isLoginPage) {
        if (isAuthenticated()) {
            window.location.href = 'index.html';
            return;
        }

        // Attach login handler
        const loginForm = document.getElementById('loginForm');
        const loginError = document.getElementById('loginError');
        const loginBtn = document.getElementById('loginBtn');
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value.trim();

            if (!email || !password) {
                if (loginError) { loginError.textContent = 'Please enter email and password'; loginError.style.display = 'block'; }
                return;
            }

            if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
                setAuthenticated(true);
                // go to main page
                window.location.href = 'index.html';
            } else {
                if (loginError) { loginError.textContent = 'Invalid credentials'; loginError.style.display = 'block'; }
            }
        });

        return;
    }

    // Not login page: protect route
    if (!isAuthenticated()) {
        window.location.href = 'login.html';
        return;
    }

    // Show logout button and hook it
    if (logoutBtn) {
        logoutBtn.style.display = 'inline-block';
        logoutBtn.addEventListener('click', function() {
            logout();
        });
    }

    // Initialize app normally
    initializeNavigation();
    initializeDashboard();
    initializeForm();
    loadAndUpdateDashboard();
});

function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const pageName = this.getAttribute('data-page');
            navigateToPage(pageName);
        });
    });
}

function navigateToPage(pageName) {
    // Hide all pages
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));
    
    // Remove active state from nav links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => link.classList.remove('active'));
    
    // Show selected page
    const selectedPage = document.getElementById(pageName);
    if (selectedPage) {
        selectedPage.classList.add('active');
    }
    
    // Set active nav link
    const activeLink = document.querySelector(`[data-page="${pageName}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
    
    // Update content based on page
    if (pageName === 'view-students') {
        populateStudentsTable();
    } else if (pageName === 'dashboard') {
        updateDashboard();
    } else if (pageName === 'add-student') {
        resetForm();
    } else if (pageName === 'analytics') {
        initializeAnalytics();
    }
}

/* =====================
   DASHBOARD FUNCTIONS
   ===================== */
let subjectChart = null;
let gradeChart = null;
let trendChart = null;

function initializeDashboard() {
    // Charts will be initialized after loading analytics
}

async function loadAndUpdateDashboard() {
    await updateDashboard();
}

function getAnalyticsFromLocalStorage() {
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    
    let totalStudents = students.length;
    let totalMarks = 0;
    let weakCount = 0;
    let topper = null;
    let highestPercentage = -1;
    
    // For subject chart
    let subjectSums = {};
    let subjectCounts = {};
    
    // For grade chart
    let gradeDistribution = { A: 0, B: 0, C: 0, D: 0, F: 0 };
    
    // For line chart
    let performanceTrend = [];
    
    students.forEach((student) => {
        let p = parseFloat(student.percentage);
        totalMarks += p;
        
        if (p < 40) weakCount++;
        
        if (p > highestPercentage) {
            highestPercentage = p;
            topper = student.name;
        }
        
        // Subject averages
        if (student.subjects) {
            student.subjects.forEach(sub => {
                let sName = sub.subject;
                if (!subjectSums[sName]) {
                    subjectSums[sName] = 0;
                    subjectCounts[sName] = 0;
                }
                subjectSums[sName] += sub.marks;
                subjectCounts[sName]++;
            });
        }
        
        // Grades
        if (gradeDistribution[student.grade] !== undefined) {
            gradeDistribution[student.grade]++;
        }
        
        // Trend
        performanceTrend.push({
            student: student.name,
            percentage: p
        });
    });
    
    let avgMarks = totalStudents > 0 ? (totalMarks / totalStudents).toFixed(2) : 0;
    
    let subjectAverages = {};
    for (let s in subjectSums) {
        subjectAverages[s] = (subjectSums[s] / subjectCounts[s]).toFixed(2);
    }
    
    return {
        totalStudents,
        avgMarks,
        topper: topper || 'N/A',
        weakCount,
        subjectAverages,
        gradeDistribution,
        performanceTrend
    };
}

async function updateDashboard() {
    try {
        const analytics = getAnalyticsFromLocalStorage();
        
        // Update stats
        await updateStats(analytics);
        
        // Show loading state
        const boxes = document.querySelectorAll('.charts-container .chart-box');
        boxes.forEach(box => {
            const overlay = document.createElement('div');
            overlay.className = 'chart-loading-overlay';
            overlay.innerHTML = '<span class="spinner" style="border-color: rgba(99,102,241,0.3); border-top-color: var(--primary-color);"></span><span style="margin-left:8px;">Loading...</span>';
            box.appendChild(overlay);
        });

        // Simulate fetch delay
        await new Promise(r => setTimeout(r, 400));
        
        // Remove loading state
        boxes.forEach(box => {
            const overlay = box.querySelector('.chart-loading-overlay');
            if (overlay) overlay.remove();
        });
        
        // Initialize or update charts
        if (!subjectChart || !gradeChart || !trendChart) {
            initializeCharts(analytics);
        } else {
            updateCharts(analytics);
        }
    } catch (error) {
        console.error('Error updating dashboard:', error);
    }
}

function initializeCharts(analytics) {
    const subjectCtx = document.getElementById('subjectChart')?.getContext('2d');
    const gradeCtx = document.getElementById('gradeChart')?.getContext('2d');
    const trendCtx = document.getElementById('trendChart')?.getContext('2d');
    
    if (!subjectCtx || !gradeCtx || !trendCtx) return;
    
    const subjectNames = Object.keys(analytics.subjectAverages);
    const subjectValues = Object.values(analytics.subjectAverages);
    
    // Subject Chart
    subjectChart = new Chart(subjectCtx, {
        type: 'bar',
        data: {
            labels: subjectNames.length ? subjectNames : ['No Data'],
            datasets: [{
                label: 'Average Marks',
                data: subjectValues.length ? subjectValues : [0],
                backgroundColor: 'rgba(99, 102, 241, 0.8)',
                borderColor: 'rgba(99, 102, 241, 1)',
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { beginAtZero: true, max: 100 }
            }
        }
    });
    
    // Grade Distribution Chart
    gradeChart = new Chart(gradeCtx, {
        type: 'pie',
        data: {
            labels: ['A (90-100)', 'B (75-89)', 'C (60-74)', 'D (40-59)', 'F (<40)'],
            datasets: [{
                data: [
                    analytics.gradeDistribution.A,
                    analytics.gradeDistribution.B,
                    analytics.gradeDistribution.C,
                    analytics.gradeDistribution.D,
                    analytics.gradeDistribution.F
                ],
                backgroundColor: ['#dcfce7', '#dbeafe', '#fcd34d', '#fed7aa', '#fecaca'],
                borderColor: ['#166534', '#0c4a6e', '#78350f', '#7c2d12', '#7f1d1d'],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'right' }
            }
        }
    });

    // Performance Trend Chart
    const trendLabels = analytics.performanceTrend.map(t => t.student);
    const trendData = analytics.performanceTrend.map(t => t.percentage);

    trendChart = new Chart(trendCtx, {
        type: 'line',
        data: {
            labels: trendLabels.length ? trendLabels : ['No Data'],
            datasets: [{
                label: 'Performance Trend (%)',
                data: trendData.length ? trendData : [0],
                borderColor: 'rgba(59, 130, 246, 1)',
                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                borderWidth: 2,
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: { beginAtZero: true, max: 100 }
            }
        }
    });
}

function updateCharts(analytics) {
    const subjectNames = Object.keys(analytics.subjectAverages);
    const subjectValues = Object.values(analytics.subjectAverages);
    
    if (subjectChart) {
        subjectChart.data.labels = subjectNames.length ? subjectNames : ['No Data'];
        subjectChart.data.datasets[0].data = subjectValues.length ? subjectValues : [0];
        subjectChart.update();
    }
    
    if (gradeChart) {
        gradeChart.data.datasets[0].data = [
            analytics.gradeDistribution.A,
            analytics.gradeDistribution.B,
            analytics.gradeDistribution.C,
            analytics.gradeDistribution.D,
            analytics.gradeDistribution.F
        ];
        gradeChart.update();
    }

    if (trendChart) {
        const trendLabels = analytics.performanceTrend.map(t => t.student);
        const trendData = analytics.performanceTrend.map(t => t.percentage);
        trendChart.data.labels = trendLabels.length ? trendLabels : ['No Data'];
        trendChart.data.datasets[0].data = trendData.length ? trendData : [0];
        trendChart.update();
    }
}

async function updateStats(analytics) {
    const elTotal = document.getElementById('totalStudents');
    const elAvg = document.getElementById('avgScore');
    const elTopper = document.getElementById('topperName');
    const elWeak = document.getElementById('weakStudents');
    
    if (elTotal) elTotal.textContent = analytics.totalStudents;
    if (elAvg) elAvg.textContent = analytics.avgMarks + '%';
    if (elTopper) elTopper.textContent = analytics.topper;
    if (elWeak) elWeak.textContent = analytics.weakCount;
}

/* =====================
   FORM HANDLING
   ===================== */
function initializeForm() {
    const form = document.getElementById('studentForm');
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
    }
    
    const addSubjectBtn = document.getElementById('addSubjectBtn');
    if (addSubjectBtn) {
        addSubjectBtn.addEventListener('click', addSubjectRow);
    }
    
    // Add an initial subject row
    if (document.getElementById('subjectsContainer')) {
        addSubjectRow();
    }
}

function addSubjectRow() {
    const container = document.getElementById('subjectsContainer');
    if (!container) return;
    
    const row = document.createElement('div');
    row.className = 'subject-row form-row';
    row.style.display = 'flex';
    row.style.gap = '10px';
    row.style.marginBottom = '10px';
    row.style.alignItems = 'flex-end';
    
    row.innerHTML = `
        <div class="form-group" style="flex: 1; margin-bottom: 0;">
            <label>Subject Name</label>
            <input type="text" class="subject-name" required placeholder="e.g. Math">
        </div>
        <div class="form-group" style="flex: 1; margin-bottom: 0;">
            <label>Marks</label>
            <input type="number" class="subject-marks" required placeholder="0-100" min="0" max="100">
        </div>
        <div class="form-group" style="margin-bottom: 0;">
            <button type="button" class="btn btn-danger remove-subject-btn" style="padding: 0.5rem 1rem; background-color: #ef4444; color: white; border: none; border-radius: 4px; cursor: pointer;" title="Remove Subject">X</button>
        </div>
    `;
    
    const removeBtn = row.querySelector('.remove-subject-btn');
    removeBtn.addEventListener('click', () => {
        if (container.querySelectorAll('.subject-row').length > 1) {
            container.removeChild(row);
        } else {
            showErrorMessage('At least one subject is required');
        }
    });
    
    container.appendChild(row);
}

async function handleFormSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('studentName').value.trim();
    const rollNumber = document.getElementById('rollNumber').value.trim();
    
    let hasError = false;
    document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
    
    if (!name) {
        document.getElementById('studentName').classList.add('input-error');
        showErrorMessage('Please enter student name');
        hasError = true;
    }
    
    if (!rollNumber) {
        document.getElementById('rollNumber').classList.add('input-error');
        showErrorMessage('Please enter roll number');
        hasError = true;
    }
    
    if (hasError) return;
    
    const subjectRows = document.querySelectorAll('.subject-row');
    if (subjectRows.length === 0) {
        showErrorMessage('Please add at least one subject');
        return;
    }
    
    const subjects = [];
    let totalMarks = 0;
    
    for (const row of subjectRows) {
        const nameInput = row.querySelector('.subject-name');
        const marksInput = row.querySelector('.subject-marks');
        const subjectName = nameInput.value.trim();
        const marks = parseInt(marksInput.value);
        
        if (!subjectName) {
            nameInput.classList.add('input-error');
            hasError = true;
        }
        
        if (isNaN(marks) || marks < 0 || marks > 100) {
            marksInput.classList.add('input-error');
            hasError = true;
        }
        
        if (!hasError) {
            subjects.push({ subject: subjectName, marks: marks });
            totalMarks += marks;
        }
    }
    
    if (hasError) {
        showErrorMessage('Please correct the highlighted fields');
        return;
    }
    
    const percentage = (totalMarks / (subjects.length * 100)) * 100;
    const grade = getGrade(percentage);
    
    // Simulate history and prediction
    const prev1 = Math.max(0, Math.min(100, percentage - (Math.random() * 20 - 10)));
    const prev2 = Math.max(0, Math.min(100, percentage - (Math.random() * 10 - 5)));
    const history = [parseFloat(prev1.toFixed(2)), parseFloat(prev2.toFixed(2)), parseFloat(percentage.toFixed(2))];
    
    let prediction = 'Stable';
    if (history[1] < percentage) {
        prediction = 'Performance Improving';
    } else if (history[1] > percentage) {
        prediction = 'Needs Improvement';
    }
    
    const studentData = {
        id: Date.now().toString() + Math.floor(Math.random()*10000),
        name,
        rollNumber,
        subjects,
        totalMarks,
        percentage: percentage.toFixed(2),
        grade,
        history,
        prediction
    };
    
    try {
        showLoadingState(true);
        hideErrorMessage();
        
        // Store in localStorage
        const existingStudents = JSON.parse(localStorage.getItem('students') || '[]');
        existingStudents.push(studentData);
        localStorage.setItem('students', JSON.stringify(existingStudents));
        
        showSuccessMessage();
        
        // Reset form
        document.getElementById('studentForm').reset();
        document.getElementById('subjectsContainer').innerHTML = '';
        addSubjectRow();
        
    } catch (error) {
        showErrorMessage('Failed to save student data to localStorage');
    } finally {
        showLoadingState(false);
    }
}

function resetForm() {
    document.getElementById('studentForm').reset();
    document.getElementById('successMessage').style.display = 'none';
    const container = document.getElementById('subjectsContainer');
    if (container) {
        container.innerHTML = '';
        addSubjectRow();
    }
}

function showSuccessMessage() {
    const successMsg = document.getElementById('successMessage');
    successMsg.style.display = 'block';
    
    setTimeout(() => {
        successMsg.style.display = 'none';
    }, 3000);
}

function showErrorMessage(message) {
    const errorMsg = document.getElementById('errorMessage');
    if (errorMsg) {
        errorMsg.textContent = '⚠️ ' + message;
        errorMsg.style.display = 'block';
    } else {
        alert(message);
    }
    console.error(message);
}

function hideErrorMessage() {
    const errorMsg = document.getElementById('errorMessage');
    if (errorMsg) {
        errorMsg.style.display = 'none';
    }
}

function showLoadingState(isLoading) {
    const submitBtn = document.getElementById('submitBtn');
    if (!submitBtn) return;
    
    if (isLoading) {
        submitBtn.disabled = true;
        submitBtn.classList.add('loading');
        submitBtn.innerHTML = '<span class="spinner"></span> Adding...';
    } else {
        submitBtn.disabled = false;
        submitBtn.classList.remove('loading');
        submitBtn.innerHTML = 'Add Student';
    }
}

/* =====================
   TABLE FUNCTIONS
   ===================== */
async function populateStudentsTable() {
    try {
        let students = JSON.parse(localStorage.getItem('students') || '[]');
        
        let modified = false;
        students.forEach(s => {
            if (!s.id) {
                s.id = Date.now().toString() + Math.floor(Math.random()*10000);
                modified = true;
            }
            if (!s.history || !s.prediction) {
                const p = parseFloat(s.percentage);
                const prev = Math.max(0, Math.min(100, p - (Math.random() * 20 - 10)));
                s.history = [parseFloat(prev.toFixed(2)), parseFloat(prev.toFixed(2)), p];
                
                if (s.history[1] < p) s.prediction = 'Performance Improving';
                else if (s.history[1] > p) s.prediction = 'Needs Improvement';
                else s.prediction = 'Stable';
                modified = true;
            }
        });
        
        if (modified) {
            localStorage.setItem('students', JSON.stringify(students));
        }

        const tableBody = document.getElementById('studentTableBody');
        const emptyMessage = document.getElementById('emptyMessage');
        
        if (students.length === 0) {
            tableBody.innerHTML = '';
            emptyMessage.style.display = 'block';
            return;
        }
        
        emptyMessage.style.display = 'none';
        
        // Ranking: sort by percentage descending
        students.sort((a, b) => parseFloat(b.percentage) - parseFloat(a.percentage));
        students.forEach((s, i) => s.rank = i + 1);
        
        tableBody.innerHTML = students.map((student) => {
            const gradeClass = getGradeClass(student.grade);
            let subjectsStr = student.subjects ? student.subjects.map(s => `${s.subject}: ${s.marks}`).join(', ') : '';
            
            let predictionColor = '';
            if (student.prediction === 'Performance Improving') predictionColor = 'var(--success-color)';
            else if (student.prediction === 'Needs Improvement') predictionColor = 'var(--danger-color)';
            else predictionColor = 'var(--warning-color)';
            
            let rowClass = '';
            if (student.rank === 1) rowClass = 'row-topper';
            else if (parseFloat(student.percentage) >= 80) rowClass = 'row-high-performer';
            else if (parseFloat(student.percentage) < 40) rowClass = 'row-weak';
            
            return `
                <tr class="${rowClass}">
                    <td><strong>#${student.rank}</strong></td>
                    <td>${student.name}</td>
                    <td>${student.rollNumber}</td>
                    <td colspan="3">${subjectsStr}</td>
                    <td>${student.percentage}%</td>
                    <td><span class="grade-badge ${gradeClass}">${student.grade}</span></td>
                    <td style="color: ${predictionColor}; font-weight: 600;">${student.prediction}</td>
                    <td>
                        <button class="btn-download" onclick="downloadStudentReport('${student.id}', ${student.rank})">Download</button>
                        <button class="btn-delete" onclick="handleDeleteStudent('${student.id}')">Delete</button>
                    </td>
                </tr>
            `;
        }).join('');
    } catch (error) {
        console.error('Error populating students table:', error);
        showErrorMessage('Failed to load students');
    }
}

/**
 * Handle delete student
 */
async function handleDeleteStudent(id) {
    if (!confirm('Are you sure you want to delete this student?')) {
        return;
    }
    
    try {
        let students = JSON.parse(localStorage.getItem('students') || '[]');
        students = students.filter(s => s.id !== id);
        localStorage.setItem('students', JSON.stringify(students));
        
        showSuccessMessage();
        // Refresh table and dashboard
        await populateStudentsTable();
        await updateDashboard();
    } catch (error) {
        showErrorMessage('Failed to delete student');
    }
}

/**
 * Handle Download Student PDF Report
 */
function downloadStudentReport(id, rank) {
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    const student = students.find(s => s.id === id);
    if (!student) return;
    
    // Initialize jsPDF
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(22);
    doc.setTextColor(99, 102, 241); // Primary color
    doc.text('Student Performance Report', 105, 20, { align: 'center' });
    
    // Student Info
    doc.setFontSize(12);
    doc.setTextColor(30, 41, 59); // Dark text
    doc.text(`Name: ${student.name}`, 20, 40);
    doc.text(`Roll Number: ${student.rollNumber}`, 20, 50);
    doc.text(`Rank: #${rank}`, 140, 40);
    doc.text(`Prediction: ${student.prediction}`, 140, 50);
    
    // Divider
    doc.setDrawColor(226, 232, 240); // Border color
    doc.line(20, 55, 190, 55);
    
    // Subjects Table Header
    doc.setFontSize(14);
    doc.setTextColor(99, 102, 241);
    doc.text('Subject Marks', 20, 70);
    
    doc.setFontSize(12);
    doc.setTextColor(100, 116, 139);
    doc.text('Subject', 20, 80);
    doc.text('Marks', 170, 80, { align: 'right' });
    doc.line(20, 82, 190, 82);
    
    // Subject Rows
    doc.setTextColor(30, 41, 59);
    let yPos = 90;
    if (student.subjects) {
        student.subjects.forEach(s => {
            doc.text(s.subject, 20, yPos);
            doc.text(`${s.marks}/100`, 170, yPos, { align: 'right' });
            yPos += 10;
        });
    }
    
    // Divider
    doc.setDrawColor(226, 232, 240);
    doc.line(20, yPos, 190, yPos);
    yPos += 10;
    
    // Final Grades
    doc.setFontSize(14);
    doc.setTextColor(16, 185, 129); // Success color
    doc.text(`Total Marks: ${student.totalMarks}`, 20, yPos);
    yPos += 10;
    doc.text(`Percentage: ${student.percentage}%`, 20, yPos);
    yPos += 10;
    doc.text(`Final Grade: ${student.grade}`, 20, yPos);
    
    // Footer
    doc.setFontSize(10);
    doc.setTextColor(148, 163, 184);
    doc.text('Generated by Student Performance Analysis Dashboard', 105, 280, { align: 'center' });
    
    doc.save(`${student.name.replace(/\\s+/g, '_')}_Report.pdf`);
}

/* =====================
   ANALYTICS FUNCTIONS
   ===================== */
let filterStudentChartInst = null;
let filterSubjectChartInst = null;
let compareChartInst = null;

function initializeAnalytics() {
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    
    // Setup Search
    const searchInput = document.getElementById('searchStudent');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const resultsDiv = document.getElementById('searchResults');
            const tbody = document.getElementById('searchTableBody');
            
            if (!query) {
                resultsDiv.style.display = 'none';
                return;
            }
            
            const matched = students.filter(s => s.name.toLowerCase().includes(query));
            if (matched.length > 0) {
                resultsDiv.style.display = 'block';
                tbody.innerHTML = matched.map(s => `<tr>
                    <td>${s.name}</td>
                    <td>${s.rollNumber}</td>
                    <td>${s.percentage}%</td>
                    <td>${s.grade}</td>
                </tr>`).join('');
            } else {
                resultsDiv.style.display = 'block';
                tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No students found</td></tr>';
            }
        });
    }

    // Populate Dropdowns
    const studentDropdown = document.getElementById('filterStudentDropdown');
    const subjectDropdown = document.getElementById('filterSubjectDropdown');
    const compareSelect = document.getElementById('compareStudentsSelect');
    
    if (studentDropdown) {
        studentDropdown.innerHTML = '<option value="">Select a Student</option>' + 
            students.map((s, i) => `<option value="${i}">${s.name}</option>`).join('');
        
        studentDropdown.addEventListener('change', (e) => {
            const val = e.target.value;
            const resDiv = document.getElementById('studentFilterResult');
            if (val === '') {
                resDiv.style.display = 'none';
                return;
            }
            resDiv.style.display = 'block';
            renderStudentFilterChart(students[val]);
        });
    }

    if (compareSelect) {
        compareSelect.innerHTML = students.map((s, i) => `<option value="${i}">${s.name}</option>`).join('');
    }

    if (subjectDropdown) {
        const uniqueSubjects = new Set();
        students.forEach(s => {
            if(s.subjects) s.subjects.forEach(sub => uniqueSubjects.add(sub.subject));
        });
        subjectDropdown.innerHTML = '<option value="">Select a Subject</option>' + 
            Array.from(uniqueSubjects).map(sub => `<option value="${sub}">${sub}</option>`).join('');
            
        subjectDropdown.addEventListener('change', (e) => {
            const val = e.target.value;
            const resDiv = document.getElementById('subjectFilterResult');
            if (!val) {
                resDiv.style.display = 'none';
                return;
            }
            resDiv.style.display = 'block';
            renderSubjectFilterChart(val, students);
        });
    }
    
    const compareBtn = document.getElementById('compareBtn');
    if (compareBtn && compareSelect) {
        compareBtn.addEventListener('click', () => {
            const selectedIndices = Array.from(compareSelect.selectedOptions).map(opt => parseInt(opt.value));
            const resDiv = document.getElementById('compareResult');
            if (selectedIndices.length < 2) {
                showErrorMessage('Please select at least 2 students to compare.');
                resDiv.style.display = 'none';
                return;
            }
            resDiv.style.display = 'block';
            renderCompareChart(selectedIndices.map(i => students[i]));
        });
    }
}

function renderStudentFilterChart(student) {
    const ctx = document.getElementById('studentFilterChart');
    if (!ctx) return;
    
    if (filterStudentChartInst) filterStudentChartInst.destroy();
    
    const labels = student.subjects ? student.subjects.map(s => s.subject) : [];
    const data = student.subjects ? student.subjects.map(s => s.marks) : [];
    
    filterStudentChartInst = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: student.name + ' - Marks',
                data,
                backgroundColor: 'rgba(16, 185, 129, 0.8)',
                borderColor: 'rgba(16, 185, 129, 1)',
                borderWidth: 1
            }]
        },
        options: {
            scales: { y: { beginAtZero: true, max: 100 } }
        }
    });
}

function renderSubjectFilterChart(subject, students) {
    const ctx = document.getElementById('subjectFilterChart');
    if (!ctx) return;
    
    if (filterSubjectChartInst) filterSubjectChartInst.destroy();
    
    const labels = [];
    const data = [];
    
    students.forEach(s => {
        if(s.subjects) {
            const match = s.subjects.find(sub => sub.subject === subject);
            if (match) {
                labels.push(s.name);
                data.push(match.marks);
            }
        }
    });
    
    filterSubjectChartInst = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: subject + ' Performance',
                data,
                backgroundColor: 'rgba(245, 158, 11, 0.8)',
                borderColor: 'rgba(245, 158, 11, 1)',
                borderWidth: 1
            }]
        },
        options: {
            scales: { y: { beginAtZero: true, max: 100 } }
        }
    });
}

function renderCompareChart(selectedStudents) {
    const ctx = document.getElementById('compareChart');
    if (!ctx) return;
    
    if (compareChartInst) compareChartInst.destroy();
    
    const subjectsSet = new Set();
    selectedStudents.forEach(s => {
        if(s.subjects) s.subjects.forEach(sub => subjectsSet.add(sub.subject));
    });
    const labels = Array.from(subjectsSet);
    
    const colors = [
        'rgba(99, 102, 241, 0.8)',
        'rgba(239, 68, 68, 0.8)',
        'rgba(16, 185, 129, 0.8)',
        'rgba(245, 158, 11, 0.8)',
        'rgba(139, 92, 246, 0.8)'
    ];
    
    const datasets = selectedStudents.map((student, i) => {
        const data = labels.map(subName => {
            if (!student.subjects) return 0;
            const match = student.subjects.find(s => s.subject === subName);
            return match ? match.marks : 0;
        });
        
        return {
            label: student.name,
            data,
            backgroundColor: colors[i % colors.length],
            borderWidth: 1
        };
    });
    
    compareChartInst = new Chart(ctx, {
        type: 'bar',
        data: { labels, datasets },
        options: {
            scales: { y: { beginAtZero: true, max: 100 } }
        }
    });
}

/* =====================
   INITIALIZATION
   ===================== */
window.addEventListener('load', function() {
    // Only populate table when on the main pages and authenticated
    if (!document.getElementById('studentTableBody')) return;
    if (!isAuthenticated()) return;
    populateStudentsTable();
});
