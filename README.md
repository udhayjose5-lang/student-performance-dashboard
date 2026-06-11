# EduMetrics AI — Student Performance Analytics Dashboard

EduMetrics AI is a professional, recruiter-ready **SaaS Analytics Dashboard** designed for schools, universities, and ed-tech companies. Built with **Python, Streamlit, Plotly, and Scikit-Learn**, it provides administration and educators with deep academic analytics, automated behavioral insights, and predictive machine learning models to identify at-risk students and run interactive "what-if" academic scenarios.

---

## 🚀 Key Features

### 1. 📊 Cohort Overview (Executive Panel)
* **Glassmorphism KPI Cards**: Real-time stats on total enrollment, cohort GPA average, high performers, and count/percentage of students at academic risk.
* **Dynamic Filters**: Slice and dice cohort metrics by grade level (9th–12th Grade), gender, and attendance risk levels.
* **Interactive Visualization**:
  * *Subject Performance Bar Chart*: Grouped averages comparing cohort subject categories.
  * *Attendance vs. Academic Score Scatter Plot*: High-definition Plotly scatter with custom-calculated regression trendlines showing how attendance affects grades.
* **AI-Driven Insights**: Auto-generated statistical evaluations flagging weak subjects, success profiles (correlations of top 10% students), and dual-risk indicators.

### 2. 🎓 Student Deep-Dive (Profile Analytics)
* **Individual Search**: Select and inspect individual student profiles instantly.
* **GPA vs. Cohort Delta**: Dynamic tabular breakdown comparing a student’s performance in Math, Science, English, History, and Computer Science directly against the class average with color-coded deltas.
* **Interactive Radar Chart**: A spider-web chart showing student subject strengths against class averages.
* **AI Intervention Advisor**: Actionable recommendations (tutoring schedules, parental checks, enrichment programs) generated dynamically based on attendance and grade risk factors.

### 3. 🔮 Predictive AI Simulator (Machine Learning)
* **Dual-Model Scikit-Learn Core**:
  * **Regression (Random Forest Regressor)**: Predicts a student's final average grade ($R^2 \approx 0.82$) based on study hours, attendance, parental support, grade level, and activity involvement.
  * **Classification (Random Forest Classifier)**: Categorizes students as "At Risk" (Accuracy $\approx 100\%$ on logical thresholds) or "Normal Status" depending on performance indicators.
* **What-If Simulator**: Real-time slider forms for educators to toggle study hours, attendance rates, and parental involvement, producing instant predicted grades, risk classifications, and risk probability percentages.
* **Feature Importances**: An interactive horizontal Plotly bar chart displaying the main determinants of student success as computed by the model.

### 4. ⚙️ Data Management & Roster Export
* **Dynamic CSV Upload & Validator**: Upload custom CSV student files. The system checks column schemas (supports fuzzy headers matching) and imputes missing numerical and categorical values on-the-fly.
* **Roster Table**: Search, filter, and export the processed dataset as a spreadsheet (CSV).
* **Print-Ready PDF/HTML Reports**: Generate a styled executive printout containing cohort metrics, active insights, and at-risk students with a single button.

---

## 🛠️ Tech Stack
* **Framework**: Streamlit (with CSS overrides for dark modern theme)
* **Data Processing**: Pandas, NumPy
* **Visualizations**: Plotly Express, Plotly Graph Objects
* **Machine Learning**: Scikit-Learn (Random Forest)
* **File Operations**: OpenPyXL, IO streams

---

## 📂 Project Structure

```text
student-performance-dashboard/
│
├── .streamlit/
│   └── config.toml         # Dark SaaS theme settings
├── charts/
│   └── plotly_charts.py    # Custom-styled interactive chart wrappers
├── data/
│   └── students.csv        # Core dataset (250 student roster)
├── models/
│   └── predictor.py        # ML regression and classification models
├── utils/
│   ├── data_generator.py   # Script to generate physical-correlated mock data
│   ├── data_processor.py   # Roster validation, calculations, and cleaning
│   └── insights_generator.py # Rule-based AI analytical insights
├── dashboard.py            # Main application runner & shell
├── requirements.txt        # Package dependencies
├── README.md               # Project documentation
└── report_generator.py     # HTML/CSS print-ready report template
```

---

## 🚀 Installation & Local Execution

### 1. Clone & Navigate to the Project
```bash
git clone https://github.com/your-username/student-performance-dashboard.git
cd student-performance-dashboard
```

### 2. Set Up Virtual Environment (Optional but Recommended)
```bash
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Generate the Dataset
If `data/students.csv` is missing or you want to regenerate the 250-student correlated dataset, run:
```bash
python utils/data_generator.py
```

### 5. Launch the Dashboard
```bash
streamlit run dashboard.py
```
Open your browser and navigate to `http://localhost:8501`.

---

## 📊 Machine Learning Model Details
The underlying Scikit-Learn pipeline runs a **Random Forest Ensemble**. The model is trained on-the-fly when the application loads, utilizing the following feature map:
* **Grade Level**: Ordinal mapping (`9th Grade` $\rightarrow 9$, ..., `12th Grade` $\rightarrow 12$)
* **Gender**: Encoded labels (`Male` $\rightarrow 0$, `Female` $\rightarrow 1$, `Non-Binary` $\rightarrow 2$)
* **Parental Support**: Scale mapping (`Low` $\rightarrow 0$, `Medium` $\rightarrow 1$, `High` $\rightarrow 2$)
* **Extracurricular**: Binary mapping (`No` $\rightarrow 0$, `Yes` $\rightarrow 1$)
* **Attendance**: Numerical (%)
* **Study Hours**: Numerical (weekly hours)

The training pipeline uses an **80/20 train-test split**. Results verify that **study hours** and **attendance rates** act as the strongest predictors for grades, aligning with empirical educational studies.

---

## 🔮 Future Enhancements
1. **Database Integration**: Migrate from static CSV file storage to PostgreSQL/MongoDB for school database synchronization.
2. **LMS Integration**: Integrate APIs for Canvas, Blackboard, or Google Classroom to sync real student grades.
3. **Advanced AI**: Use large language models (LLMs) to generate paragraphs of personalized progress letters for parents.
