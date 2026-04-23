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

You can run this project locally in your browser without any complex backend setup. Follow these steps:

### Option 1: Direct File Open
1. **Clone the Repository:**
   ```bash
   git clone https://github.com/animesh-1121/micro-Student-Performance-Analysis-Dashboard-SPAD-.git
   cd micro-Student-Performance-Analysis-Dashboard-SPAD-
   ```
2. **Open the App:** Locate the `index.html` file in your file explorer and double-click it to open it in your default web browser.

### Option 2: Using VS Code Live Server (Recommended)
1. Open the cloned folder in Visual Studio Code.
2. Install the **Live Server** extension if you haven't already.
3. Right-click on `index.html` and select **Open with Live Server**.

### 🔐 Default Administrator Login
If prompted to log in to the administrator portal, use the following default mock credentials:
- **Email:** `admin@gmail.com`
- **Password:** `1234`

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
