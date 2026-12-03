# 🎓 Student Performance Analyzer

A beginner-friendly end-to-end Machine Learning project that predicts a student's **Math score** from their **Reading** and **Writing scores**, using a Linear Regression model trained in Google Colab and deployed as a pure HTML/CSS/JavaScript web app.

---


## 📌 Features

- 📊 **Dashboard** with key statistics (total students, average scores, highest/lowest)
- 🔮 **Math score prediction** using exported model coefficients
- 🏷️ **Performance band** classification (Needs Improvement / Average / Good / Excellent)
- 📈 **Charts** — average scores comparison and band distribution
- ✅ **Input validation** with clear error messages
- ⚠️ **Graceful error handling** if `model.json` fails to load

---

## 🛠️ Technologies

| Layer       | Tech                              |
|-------------|-----------------------------------|
| ML Training | Python, Pandas, Scikit-learn (Colab) |
| Model Export | JSON (no .pkl / .joblib)         |
| Frontend    | HTML5, CSS3, JavaScript (ES6+)    |
| Charts      | Chart.js v4                       |
| Hosting     | GitHub Pages                      |

---

## 📁 Folder Structure

```
student-performance-analyzer/
├── index.html          ← Main application page
├── style.css           ← All styles
├── script.js           ← Prediction logic + charts
├── model.json          ← Trained model (coefficients + stats)
├── StudentsPerformance.csv  ← Original dataset (do NOT upload private data)
└── README.md
```

---

## ⚙️ Run Locally

The browser fetches `model.json` via HTTP, so opening `index.html` directly with `file://` will not work. Use a local server:

**Option A — Python (recommended)**
```bash
cd student-performance-analyzer
python -m http.server 8000
```
Then open: [http://localhost:8000](http://localhost:8000)

**Option B — VS Code Live Server**
Install the *Live Server* extension, right-click `index.html` → *Open with Live Server*.

---

## 🧪 Testing

| Test                              | Expected Result                              |
|-----------------------------------|----------------------------------------------|
| Reading: 72, Writing: 68          | Math ≈ 67–70, band: Good                    |
| Reading: 90, Writing: 88          | Math ≈ 85+, band: Excellent                 |
| Reading: 20, Writing: 15          | Math ≈ 23–25, band: Needs Improvement       |
| Blank inputs                      | Error: "Please enter both scores"            |
| Value > 100                       | Error: score must be between 0 and 100       |

To verify: run the same reading/writing values in Colab with `model.predict([[reading, writing]])` and compare.

---

## 📐 Model Details

- **Algorithm:** Linear Regression
- **Target:** `math score`
- **Features:** `reading score`, `writing score`
- **Formula:** `math = 7.8594 + (reading × 0.5756) + (writing × 0.2718)`
- **MAE:** 7.35 &nbsp;|&nbsp; **RMSE:** 8.79 &nbsp;|&nbsp; **R²:** 0.6826
- **Dataset:** 1,000 students

---

## 📊 Dataset

[Kaggle — Students Performance in Exams](https://www.kaggle.com/datasets/spscientist/students-performance-in-exams)

Columns: gender, race/ethnicity, parental education, lunch, test prep course, math score, reading score, writing score.

> **Note:** This is an educational demonstration.
---

## 👩‍💻 Author

Built as part of the ML course project.
