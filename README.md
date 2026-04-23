# Student Performance Analysis Dashboard (SPAD)

A modern, dynamic, and responsive dashboard built to track, analyze, and visualize student academic performance. The entire application runs directly in the browser and leverages `localStorage` for data persistence, ensuring a seamless setup with zero server dependencies.

## ✨ Key Features

- **📊 Comprehensive Dashboard:** Real-time metrics tracking total students, class averages, identifying the top performer, and flagging weak students.
- **📈 Advanced Visualizations (Chart.js):** 
  - Bar charts for aggregate subject averages.
  - Pie charts displaying overall grade distributions.
  - Line charts illustrating class-wide performance trends.
- **👨‍🎓 Dynamic Student Entry:** Add students with an unlimited, dynamic number of subjects. Automatically computes total marks, percentage, and letter grades (A-F).
- **🔮 Smart Predictions & Ranking:** Automatically ranks students in the class. Simulates a performance history to generate insights such as *Performance Improving*, *Stable*, or *Needs Improvement*.
- **🔍 Advanced Analytics Engine:** 
  - Live search filtering by student name.
  - Isolate data specific to an individual student or an individual subject.
  - **Comparison Tool:** Select multiple students simultaneously and plot their subject marks side-by-side on a bar chart.
- **📄 PDF Report Export (jsPDF):** Generate and download beautifully styled performance invoices for any student with the click of a button.
- **💅 Modern UI/UX:** Built with beautiful typography, dynamic shadow hover states, seamless animations, loading overlays, and color-coded status badges for instant scannability.

## 🚀 How to Run Locally

Because the application is entirely client-side, running it is incredibly simple. No Node.js, Python, or database installation is required.

1. **Clone or Download the Repository:** Ensure you have all the files (`index.html`, `style.css`, and `script.js`) in the same folder.
2. **Open the App:** Simply double-click on `index.html` to open it in any modern web browser (Google Chrome, Firefox, Edge, Safari).
3. **Login:** 
   If prompted to log in to the administrator portal, use the default credentials:
   - **Email:** `admin@gmail.com`
   - **Password:** `1234`
4. **Start Adding Data:** Navigate to the "Add Student" page to create your first records. The Dashboard and Analytics pages will automatically populate as you add data!

## 🛠️ Technology Stack

- **Core:** HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Data Persistence:** Browser `localStorage`
- **Libraries & CDNs:**
  - [Chart.js](https://www.chartjs.org/) (for interactive data visualization)
  - [jsPDF](https://parall.ax/products/jspdf) (for PDF report generation)

## 📁 File Structure

- `index.html` - The main structure, layout, and page components.
- `style.css` - Custom styling, CSS variables, layout grids, animations, and responsive media queries.
- `script.js` - The core application logic handling DOM manipulation, form validation, localStorage interactions, Chart.js rendering, and PDF generation.

---
*Created for efficient local tracking of student academics.*
