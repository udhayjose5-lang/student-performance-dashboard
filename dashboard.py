import streamlit as st
import pandas as pd
import numpy as np
import os
import io

# Import custom modules
from utils.data_processor import DataProcessor
from utils.insights_generator import InsightsGenerator
from charts.plotly_charts import (
    plot_subject_averages,
    plot_grade_distribution,
    plot_attendance_vs_average,
    plot_correlation_heatmap,
    plot_student_radar,
    plot_performance_by_support,
    plot_study_hours_vs_grades,
    COLOR_TEXT,
    COLOR_GRID
)
from models.predictor import StudentPredictor
from report_generator import ReportGenerator

# -----------------------------------
# PAGE SETUP
# -----------------------------------
st.set_page_config(
    page_title="EduMetrics AI | Student Performance Analytics",
    page_icon="🎓",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Inject Custom CSS for premium SaaS aesthetic
st.markdown("""
<style>
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
    
    /* Global Styles */
    html, body, [data-testid="stAppViewContainer"], [data-testid="stHeader"] {
        font-family: 'Outfit', sans-serif !important;
        background-color: #0A0A0C !important;
        color: #E2E8F0 !important;
    }
    
    /* Navigation Sidebar Style (Slide-in / Pop-up Panel) */
    [data-testid="stSidebar"] {
        position: fixed !important;
        top: 0;
        left: 0;
        z-index: 999999 !important;
        height: 100vh !important;
        width: 70px !important;
        min-width: 70px !important;
        max-width: 70px !important;
        transition: width 0.35s cubic-bezier(0.25, 0.8, 0.25, 1), min-width 0.35s cubic-bezier(0.25, 0.8, 0.25, 1), max-width 0.35s cubic-bezier(0.25, 0.8, 0.25, 1), border-color 0.3s ease !important;
        background-color: rgba(17, 17, 21, 0.98) !important;
        backdrop-filter: blur(15px) !important;
        border-right: 1px solid rgba(255, 255, 255, 0.05) !important;
        overflow-x: hidden !important;
    }
    
    /* Hover activation slide-in panel */
    [data-testid="stSidebar"]:hover {
        width: 280px !important;
        min-width: 280px !important;
        max-width: 280px !important;
        box-shadow: 10px 0px 40px rgba(0, 0, 0, 0.6), 5px 0px 20px rgba(0, 242, 254, 0.1) !important;
        border-right: 1px solid rgba(0, 242, 254, 0.2) !important;
    }
    
    /* Shift main page content to align with collapsed sidebar gutter */
    section[data-testid="stMain"] {
        margin-left: 70px !important;
        transition: margin-left 0.35s cubic-bezier(0.25, 0.8, 0.25, 1) !important;
    }
    [data-testid="stAppViewContainer"] {
        padding-left: 0px !important;
    }
    
    /* Hide Streamlit default collapse arrow */
    [data-testid="stSidebarCollapsedControl"] {
        display: none !important;
    }
    
    /* Sidebar text overrides and fade transition */
    [data-testid="stSidebar"] [data-testid="stMarkdownContainer"] p, 
    [data-testid="stSidebar"] [data-testid="stMarkdownContainer"] span,
    [data-testid="stSidebar"] label,
    [data-testid="stSidebar"] legend,
    [data-testid="stSidebar"] h1,
    [data-testid="stSidebar"] h2,
    [data-testid="stSidebar"] h3,
    [data-testid="stSidebar"] h4,
    [data-testid="stSidebar"] h5,
    [data-testid="stSidebar"] h6 {
        color: #E2E8F0 !important;
        font-weight: 500;
    }
    [data-testid="stSidebar"] hr {
        border-color: rgba(255, 255, 255, 0.08) !important;
    }
    
    /* Collapsed state items opacity hide */
    [data-testid="stSidebar"] .sidebar-text,
    [data-testid="stSidebar"] .stFileUploader,
    [data-testid="stSidebar"] hr,
    [data-testid="stSidebar"] h3,
    [data-testid="stSidebar"] div[class*="Caption"],
    [data-testid="stSidebar"] .stCaptionContainer {
        opacity: 0 !important;
        transition: opacity 0.2s cubic-bezier(0.25, 0.8, 0.25, 1) !important;
        pointer-events: none !important;
    }
    
    /* Hovered state items opacity show */
    [data-testid="stSidebar"]:hover .sidebar-text,
    [data-testid="stSidebar"]:hover .stFileUploader,
    [data-testid="stSidebar"]:hover hr,
    [data-testid="stSidebar"]:hover h3,
    [data-testid="stSidebar"]:hover div[class*="Caption"],
    [data-testid="stSidebar"]:hover .stCaptionContainer {
        opacity: 1 !important;
        pointer-events: auto !important;
    }
    
    /* Active navigation indicator and circular dot hiding */
    [data-testid="stSidebar"] div[role="radiogroup"] label > div:first-child {
        display: none !important; /* Hide radio dot */
    }
    [data-testid="stSidebar"] div[role="radiogroup"] label {
        padding: 10px 12px !important;
        border-radius: 8px !important;
        margin-bottom: 6px !important;
        width: 44px !important;
        min-width: 44px !important;
        overflow: hidden !important;
        white-space: nowrap !important;
        background-color: transparent !important;
        border: 1px solid transparent !important;
        transition: width 0.35s cubic-bezier(0.25, 0.8, 0.25, 1), min-width 0.35s cubic-bezier(0.25, 0.8, 0.25, 1), background-color 0.2s, border-color 0.2s !important;
    }
    [data-testid="stSidebar"]:hover div[role="radiogroup"] label {
        width: 100% !important;
        min-width: 100% !important;
    }
    [data-testid="stSidebar"] div[role="radiogroup"] label:hover {
        background-color: rgba(255, 255, 255, 0.05) !important;
    }
    
    /* Highlight selected radio option parent */
    [data-testid="stSidebar"] div[role="radiogroup"] label:has(input[type="radio"]:checked) {
        background-color: rgba(0, 242, 254, 0.1) !important;
        border: 1px solid rgba(0, 242, 254, 0.25) !important;
    }
    [data-testid="stSidebar"] div[role="radiogroup"] label:has(input[type="radio"]:checked) p {
        color: #00F2FE !important;
        font-weight: 600 !important;
    }
    
    /* Custom KPI Cards */
    .kpi-card-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 1.25rem;
        margin-bottom: 2rem;
        margin-top: 1rem;
    }
    @media (max-width: 992px) {
        .kpi-card-grid {
            grid-template-columns: repeat(2, 1fr);
        }
    }
    @media (max-width: 576px) {
        .kpi-card-grid {
            grid-template-columns: 1fr;
        }
    }
    
    .kpi-card {
        background-color: #16161A;
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 16px;
        padding: 1.25rem 1.5rem;
        box-shadow: 0 4px 25px rgba(0, 0, 0, 0.3);
        border-left: 5px solid #00F2FE;
        transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
    }
    .kpi-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 30px rgba(0, 242, 254, 0.15);
        border-color: rgba(0, 242, 254, 0.3);
    }
    .kpi-card.risk {
        border-left-color: #EF4444;
    }
    .kpi-card.risk:hover {
        box-shadow: 0 10px 30px rgba(239, 68, 68, 0.15);
        border-color: rgba(239, 68, 68, 0.3);
    }
    .kpi-card.topper {
        border-left-color: #10B981;
    }
    .kpi-card.topper:hover {
        box-shadow: 0 10px 30px rgba(16, 185, 129, 0.15);
        border-color: rgba(16, 185, 129, 0.3);
    }
    .kpi-title {
        font-size: 0.75rem;
        color: #94A3B8;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }
    .kpi-value {
        font-size: 1.85rem;
        font-weight: 700;
        color: #FFFFFF;
        margin-top: 0.25rem;
        margin-bottom: 0.1rem;
    }
    .kpi-subtext {
        font-size: 0.75rem;
        color: #00F2FE;
        font-weight: 500;
    }
    .kpi-card.risk .kpi-subtext {
        color: #EF4444;
    }
    .kpi-card.topper .kpi-subtext {
        color: #10B981;
    }
    
    /* Header Section */
    .dashboard-header {
        background: transparent;
        border: none;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 0px;
        padding: 0.5rem 0 1.5rem 0;
        margin-bottom: 2rem;
        position: relative;
    }
    .header-title {
        font-size: 2.25rem;
        font-weight: 700;
        color: #FFFFFF;
        margin: 0;
        letter-spacing: -0.5px;
    }
    .header-subtitle {
        font-size: 1rem;
        color: #94A3B8;
        margin-top: 0.35rem;
    }
    
    /* Custom Card Layouts */
    .custom-card {
        background-color: #16161A;
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 16px;
        padding: 1.75rem;
        margin-bottom: 1.5rem;
        box-shadow: 0 4px 30px rgba(0, 0, 0, 0.25);
    }
    
    /* AI Insights Container */
    .insight-item {
        background-color: rgba(0, 242, 254, 0.03);
        border-radius: 12px;
        padding: 1rem 1.25rem;
        margin-bottom: 0.75rem;
        border-left: 4px solid #00F2FE;
        font-size: 0.9rem;
        color: #CBD5E1;
    }
    .insight-item.success {
        border-left-color: #10B981;
        background-color: rgba(16, 185, 129, 0.03);
    }
    .insight-item.warning {
        border-left-color: #EF4444;
        background-color: rgba(239, 68, 68, 0.03);
    }
    .insight-cat {
        font-weight: 700;
        text-transform: uppercase;
        font-size: 0.75rem;
        color: #94A3B8;
        margin-bottom: 0.25rem;
        letter-spacing: 0.05em;
    }
    
    /* Buttons Custom Overrides */
    .stButton button, .stDownloadButton button {
        border-radius: 8px !important;
        background-color: #00F2FE !important;
        color: #0A0A0C !important;
        font-weight: 700 !important;
        border: none !important;
        padding: 0.5rem 1.25rem !important;
        box-shadow: 0 2px 8px rgba(0, 242, 254, 0.25) !important;
        transition: background-color 0.2s, transform 0.1s;
    }
    .stButton button:hover, .stDownloadButton button:hover {
        background-color: #00B7C0 !important;
        transform: translateY(-1px);
    }
    .stButton button:active, .stDownloadButton button:active {
        transform: translateY(0);
    }
    
    /* Style tables nicely */
    .stDataFrame {
        border-radius: 12px !important;
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
        overflow: hidden;
    }
    
    /* Custom style for tab headers in dark theme */
    .stTabs [data-baseweb="tab-list"] {
        gap: 1.5rem;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        margin-bottom: 1.5rem;
    }
    .stTabs [data-baseweb="tab"] {
        height: 50px;
        white-space: pre-wrap;
        background-color: transparent;
        border-radius: 4px 4px 0 0;
        color: #94A3B8;
        font-size: 1rem;
        font-weight: 600;
    }
    .stTabs [aria-selected="true"] {
        color: #00F2FE !important;
        border-bottom: 2px solid #00F2FE !important;
    }
</style>
""", unsafe_allow_html=True)

# -----------------------------------
# LOAD & INITIALIZE DATA
# -----------------------------------
# If students.csv does not exist, trigger creation of mock data
default_data_path = "data/students.csv"
if not os.path.exists(default_data_path):
    from utils.data_generator import generate_student_data
    os.makedirs("data", exist_ok=True)
    df_mock = generate_student_data(250)
    df_mock.to_csv(default_data_path, index=False)

# -----------------------------------
# SIDEBAR NAVIGATION & UPLOAD
# -----------------------------------
st.sidebar.markdown("<h2 style='text-align: center; color: #FFFFFF; font-weight: 700; letter-spacing: -0.5px;'>🎓 <span class='sidebar-text'>EduMetrics AI</span></h2>", unsafe_allow_html=True)
st.sidebar.markdown("<p class='sidebar-text' style='text-align: center; color: rgba(255, 255, 255, 0.7); font-size: 0.85rem; margin-top: -10px;'>SaaS Performance Suite</p>", unsafe_allow_html=True)
st.sidebar.markdown("---")

# Navigation Menu
menu_options = [
    "📊 Cohort Overview",
    "🎓 Student Deep-Dive",
    "🔮 Predictive AI Insights",
    "⚙️ Data Management"
]
active_tab = st.sidebar.radio("Navigation Menu", menu_options, index=0)

st.sidebar.markdown("---")
st.sidebar.subheader("📂 Active Dataset Source")

# Upload Area in Sidebar
uploaded_file = st.sidebar.file_uploader(
    "Upload student roster (CSV)",
    type=["csv"],
    help="Upload a student CSV containing details such as names, subject scores (Math, Science, English, History, Computer_Science), attendance rate, study hours, parental support level."
)

@st.cache_data
def get_processed_data(file_bytes=None):
    if file_bytes is not None:
        try:
            temp_df = pd.read_csv(io.BytesIO(file_bytes))
            is_valid, missing_cols = DataProcessor.validate_dataset(temp_df)
            if not is_valid:
                return None, f"Missing columns: {', '.join(missing_cols)}"
            processed_df = DataProcessor.process_data(temp_df)
            return processed_df, None
        except Exception as e:
            return None, f"Failed to parse CSV file: {str(e)}"
    else:
        # Load from default file
        temp_df = pd.read_csv(default_data_path)
        processed_df = DataProcessor.process_data(temp_df)
        return processed_df, None

# Load dataset
file_bytes = uploaded_file.getvalue() if uploaded_file else None
df, error_msg = get_processed_data(file_bytes)

if error_msg:
    st.sidebar.error(f"⚠️ Validation Error: {error_msg}")
    st.error(f"### ⚠️ Could not load uploaded dataset\nReason: {error_msg}\nFalling back to default cohort dataset.")
    # Fallback to default
    df, _ = get_processed_data(None)
else:
    if uploaded_file:
        st.sidebar.success("✅ File active & validated")
    else:
        st.sidebar.info("ℹ️ Using default cohort data")

# -----------------------------------
# ML MODEL CACHED INITIALIZATION
# -----------------------------------
@st.cache_resource
def get_trained_models(data_for_training):
    predictor = StudentPredictor()
    metrics = predictor.train(data_for_training)
    return predictor, metrics

try:
    predictor, model_metrics = get_trained_models(df)
    st.sidebar.markdown("---")
    st.sidebar.subheader("🔮 ML Predictive Core")
    st.sidebar.caption(f"🧠 Accuracy: **{model_metrics['classification_accuracy']}%**")
    st.sidebar.caption(f"📈 Grade R² Score: **{model_metrics['regression_r2']}**")
except Exception as e:
    st.sidebar.warning("⚠️ Predictive model inactive (Insufficent data rows)")
    predictor = None
    model_metrics = None

# Calculate KPIs
summary_kpis = DataProcessor.get_summary_metrics(df)

# -----------------------------------
# VIEW IMPLEMENTATIONS
# -----------------------------------

# HEADER CARD RENDER
header_title_clean = active_tab.split(" ", 1)[1]
st.markdown(f"""
<div class="dashboard-header">
    <h2 class="header-title">{active_tab}</h2>
    <div class="header-subtitle">Cohort Academic Performance and Predictive Indicators Dashboard — Real-time Analysis</div>
</div>
""", unsafe_allow_html=True)


if "Overview" in active_tab:
    # -----------------------------------
    # TABS: EXECUTIVE OVERVIEW
    # -----------------------------------
    
    # 1. Custom KPI Card Grid
    st.markdown(f"""
    <div class="kpi-card-grid">
        <div class="kpi-card">
            <div class="kpi-title">Total Active Roster</div>
            <div class="kpi-value">{summary_kpis['total_students']}</div>
            <div class="kpi-subtext">📊 Registered Students</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-title">Cohort Avg Score</div>
            <div class="kpi-value">{summary_kpis['overall_avg']}%</div>
            <div class="kpi-subtext">📈 Cumulative Average</div>
        </div>
        <div class="kpi-card topper">
            <div class="kpi-title">Top Academic Performer</div>
            <div class="kpi-value" style="font-size: 1.45rem; padding-top: 0.4rem; padding-bottom: 0.15rem;">{summary_kpis['topper_name']}</div>
            <div class="kpi-subtext">🏆 Highest Avg: {summary_kpis['topper_score']}%</div>
        </div>
        <div class="kpi-card risk">
            <div class="kpi-title">Students Academic Risk</div>
            <div class="kpi-value">{summary_kpis['at_risk_count']}</div>
            <div class="kpi-subtext">⚠️ {summary_kpis['at_risk_pct']}% of cohort requires attention</div>
        </div>
    </div>
    """, unsafe_allow_html=True)
    
    # 2. Layout Columns
    col1, col2 = st.columns([2, 1])
    
    with col1:
        st.markdown("<div class='custom-card'>", unsafe_allow_html=True)
        # Filters in columns
        sub_col1, sub_col2, sub_col3 = st.columns(3)
        
        with sub_col1:
            grade_list = ["All Grades"] + sorted(list(df["Grade_Level"].unique()))
            selected_grade = st.selectbox("Filter Grade Level", grade_list)
        with sub_col2:
            gender_list = ["All Genders"] + sorted(list(df["Gender"].unique()))
            selected_gender = st.selectbox("Filter Gender", gender_list)
        with sub_col3:
            risk_list = ["All Risk States", "Low Risk", "Moderate Risk", "High Risk"]
            selected_risk = st.selectbox("Filter Attendance Risk", risk_list)
            
        # Apply filters
        df_filtered = df.copy()
        if selected_grade != "All Grades":
            df_filtered = df_filtered[df_filtered["Grade_Level"] == selected_grade]
        if selected_gender != "All Genders":
            df_filtered = df_filtered[df_filtered["Gender"] == selected_gender]
        if selected_risk != "All Risk States":
            df_filtered = df_filtered[df_filtered["Attendance_Risk"] == selected_risk]
            
        # Subject averages bar chart
        subject_avgs = DataProcessor.get_subject_averages(df_filtered)
        fig_sub = plot_subject_averages(subject_avgs)
        st.plotly_chart(fig_sub, use_container_width=True)
        
        st.markdown("</div>", unsafe_allow_html=True)
        
        # Second plot row
        st.markdown("<div class='custom-card'>", unsafe_allow_html=True)
        fig_scatter = plot_attendance_vs_average(df_filtered)
        st.plotly_chart(fig_scatter, use_container_width=True)
        st.markdown("</div>", unsafe_allow_html=True)
        
    with col2:
        st.markdown("<div class='custom-card'>", unsafe_allow_html=True)
        st.markdown("### 🔍 Cohort AI Insights")
        insights = InsightsGenerator.generate_all_insights(df_filtered)
        
        if not insights:
            st.info("No substantial insights discovered for this filtered subset.")
        else:
            for insight in insights:
                bg_class = ""
                if insight["type"] == "success":
                    bg_class = "success"
                elif insight["type"] == "warning":
                    bg_class = "warning"
                
                st.markdown(f"""
                <div class="insight-item {bg_class}">
                    <div class="insight-cat">{insight['category']}</div>
                    {insight['text']}
                </div>
                """, unsafe_allow_html=True)
        st.markdown("</div>", unsafe_allow_html=True)
        
        # Grade Donut chart
        st.markdown("<div class='custom-card'>", unsafe_allow_html=True)
        fig_grades = plot_grade_distribution(df_filtered)
        st.plotly_chart(fig_grades, use_container_width=True)
        st.markdown("</div>", unsafe_allow_html=True)

    # 3. Correlation & Behavioral Analysis Row
    st.markdown("### 📊 Cohort Correlation & Behavioral Indicators")
    col_c1, col_c2 = st.columns(2)
    with col_c1:
        st.markdown("<div class='custom-card'>", unsafe_allow_html=True)
        fig_heat = plot_correlation_heatmap(df)
        st.plotly_chart(fig_heat, use_container_width=True)
        st.markdown("</div>", unsafe_allow_html=True)
    with col_c2:
        st.markdown("<div class='custom-card'>", unsafe_allow_html=True)
        fig_hours = plot_study_hours_vs_grades(df)
        st.plotly_chart(fig_hours, use_container_width=True)
        st.markdown("</div>", unsafe_allow_html=True)


elif "Student" in active_tab:
    # -----------------------------------
    # TABS: STUDENT DEEP-DIVE
    # -----------------------------------
    st.markdown("### 🔎 Individual Profile Analytics")
    
    # Selection tools
    student_list = sorted(df["Name"].tolist())
    
    sub_col1, sub_col2 = st.columns([1, 3])
    with sub_col1:
        selected_student = st.selectbox("Search & Select Student Profile", student_list)
        
    student_row = df[df["Name"] == selected_student].iloc[0]
    
    # Metrics
    st.markdown(f"""
    <div class="kpi-card-grid">
        <div class="kpi-card">
            <div class="kpi-title">Current GPA Average</div>
            <div class="kpi-value">{student_row['Average']:.1f}%</div>
            <div class="kpi-subtext">Cohort Average: {summary_kpis['overall_avg']}%</div>
        </div>
        <div class="kpi-card topper" style="border-left-color: #00D2C4;">
            <div class="kpi-title">Letter Grade</div>
            <div class="kpi-value">{student_row['Grade']}</div>
            <div class="kpi-subtext">Performance Level: {student_row['Performance_Level'].split(' ')[0]}</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-title">Attendance Rate</div>
            <div class="kpi-value">{student_row['Attendance']:.1f}%</div>
            <div class="kpi-subtext">Risk Assessment: {student_row['Attendance_Risk']}</div>
        </div>
        <div class="kpi-card {'risk' if student_row['Academic_Risk'] else 'topper'}">
            <div class="kpi-title">Academic Support Status</div>
            <div class="kpi-value" style="font-size: 1.6rem; padding-top: 0.5rem; padding-bottom: 0.25rem;">
                {"⚠️ Intervention Needed" if student_row['Academic_Risk'] else "✅ Good Standing"}
            </div>
            <div class="kpi-subtext">Parent Support: {student_row['Parental_Support']} | Study: {student_row['Study_Hours']}h/wk</div>
        </div>
    </div>
    """, unsafe_allow_html=True)
    
    # Charts for the individual
    col_s1, col_s2 = st.columns([1, 1])
    
    with col_s1:
        st.markdown("<div class='custom-card'>", unsafe_allow_html=True)
        # Radar chart comparing student to class
        fig_radar = plot_student_radar(df, selected_student)
        if fig_radar:
            st.plotly_chart(fig_radar, use_container_width=True)
        else:
            st.warning("Failed to render radar profile.")
        st.markdown("</div>", unsafe_allow_html=True)
        
    with col_s2:
        st.markdown("<div class='custom-card'>", unsafe_allow_html=True)
        st.markdown(f"### 📋 Subject Breakdown for {selected_student}")
        
        # Display table of raw grades for the student vs cohort mean
        subjects = ["Math", "Science", "English", "History", "Computer_Science"]
        student_grades = [student_row[s] for s in subjects]
        cohort_means = [df[s].mean() for s in subjects]
        
        grades_comparison_df = pd.DataFrame({
            "Subject": [s.replace("_", " ") for s in subjects],
            "Student Score": student_grades,
            "Cohort Average": [round(c, 1) for c in cohort_means],
            "Delta vs Cohort": [round(student_grades[j] - cohort_means[j], 1) for j in range(len(subjects))]
        })
        
        def highlight_delta(val):
            color = "#EF4444" if val < 0 else "#10B981"
            return f"color: {color}; font-weight: bold;"
            
        st.dataframe(
            grades_comparison_df.style.map(highlight_delta, subset=["Delta vs Cohort"]),
            use_container_width=True,
            hide_index=True
        )
        
        # Detect Weak subjects
        weak_subjects_student = [s.replace("_", " ") for s in subjects if student_row[s] < 65]
        if weak_subjects_student:
            st.warning(f"⚠️ **Weak Subject Alert**: {selected_student} is scoring below 65% in: **{', '.join(weak_subjects_student)}**.")
        else:
            st.success(f"✅ **Academic Standing**: {selected_student} is scoring above 65% across all core academic subjects.")
            
        # Action plan suggestions based on risk
        st.markdown("#### 🛠️ AI Recommended Interventions")
        if student_row["Academic_Risk"]:
            if student_row["Attendance"] < 75:
                st.error("🚨 **High Risk Intervention Plan**: Conduct parental review to address attendance barriers. Setup daily sign-in schedule.")
            else:
                st.warning("📊 **Academic Intervention Plan**: Allocate mandatory tutoring sessions in flagged subjects. Recommend study group enrollment.")
        else:
            st.info("🏆 **Enrichment Plan**: Maintain current study habits. Recommend joining advanced academic groups or student peer tutoring.")
            
        st.markdown("</div>", unsafe_allow_html=True)


elif "Predictive" in active_tab:
    # -----------------------------------
    # TABS: MACHINE LEARNING & WHAT-IF
    # -----------------------------------
    if predictor is None:
        st.error("### 🧠 Predictive Engine Uninitialized\nPlease upload or configure a dataset with at least 15 students to enable Machine Learning models.")
    else:
        col_m1, col_m2 = st.columns([1, 1])
        
        with col_m1:
            st.markdown("<div class='custom-card'>", unsafe_allow_html=True)
            st.markdown("### 🔮 Interactive Academic Simulator")
            st.markdown("Modify the parameters below to dynamically run ML grade predictions and dropout risk evaluations.")
            
            # Predictor inputs
            in_grade = st.selectbox("Grade Level", ["9th Grade", "10th Grade", "11th Grade", "12th Grade"], index=1)
            in_gender = st.selectbox("Gender Orientation", ["Male", "Female", "Non-Binary"], index=1)
            in_attendance = st.slider("Target Attendance Rate (%)", 40.0, 100.0, 85.0, 0.5)
            in_study_hours = st.slider("Weekly Study Commitment (Hours)", 0, 35, 10, 1)
            in_parent = st.select_slider("Parental Engagement Support", options=["Low", "Medium", "High"], value="Medium")
            in_ec = st.radio("Extracurricular Activities", ["Yes", "No"], index=1, horizontal=True)
            
            # Run prediction
            pred_res = predictor.predict_student(
                grade_level=in_grade,
                gender=in_gender,
                attendance=in_attendance,
                study_hours=in_study_hours,
                parental_support=in_parent,
                extracurricular=in_ec
            )
            st.markdown("</div>", unsafe_allow_html=True)
            
        with col_m2:
            st.markdown("<div class='custom-card'>", unsafe_allow_html=True)
            st.markdown("### 📊 Prediction Outputs")
            
            p_avg = pred_res["predicted_average"]
            p_grade = pred_res["predicted_grade"]
            p_risk_prob = pred_res["risk_probability"]
            p_risk = pred_res["risk_classification"]
            
            # Render outputs in nice UI cards
            risk_color = "#10B981" if p_risk == "Normal Status" else "#EF4444"
            
            st.markdown(f"""
            <div style="background-color: #0E0E12; border-radius: 12px; padding: 1.5rem; border: 1px solid rgba(255,255,255,0.08); margin-bottom: 1.5rem;">
                <div style="font-size: 0.8rem; color: #94A3B8; text-transform: uppercase; font-weight: 600; letter-spacing: 0.05em;">Predicted Overall Grade</div>
                <div style="display: flex; align-items: baseline; gap: 10px; margin-top: 0.5rem;">
                    <span style="font-size: 3.5rem; font-weight: 700; color: #00F2FE;">{p_avg:.1f}%</span>
                    <span style="font-size: 1.75rem; color: #94A3B8; font-weight: 500;">(Grade: {p_grade})</span>
                </div>
            </div>
            
            <div style="background-color: #0E0E12; border-radius: 12px; padding: 1.5rem; border: 1px solid rgba(255,255,255,0.08); border-left: 5px solid {risk_color};">
                <div style="font-size: 0.8rem; color: #94A3B8; text-transform: uppercase; font-weight: 600; letter-spacing: 0.05em;">Academic Risk Index</div>
                <div style="font-size: 2.25rem; font-weight: 700; color: {risk_color}; margin-top: 0.5rem;">
                    {p_risk}
                </div>
                <div style="font-size: 0.85rem; color: #94A3B8; margin-top: 0.5rem;">
                    Model computes a **{p_risk_prob}%** probability of academic intervention requirements.
                </div>
            </div>
            """, unsafe_allow_html=True)
            
            st.markdown("#### 🧠 What drives student success?")
            # Display Feature Importance
            importances_dict = predictor.feature_importances
            imp_df = pd.DataFrame({
                "Determinant Attribute": list(importances_dict.keys()),
                "Relative Importance (%)": [round(val * 100, 1) for val in importances_dict.values()]
            }).sort_values(by="Relative Importance (%)", ascending=True)
            
            import plotly.express as px
            fig_imp = px.bar(
                imp_df,
                x="Relative Importance (%)",
                y="Determinant Attribute",
                orientation="h",
                color="Relative Importance (%)",
                color_continuous_scale=[[0, "#3B82F6"], [1, "#00F2FE"]],
                labels={"Determinant Attribute": "", "Relative Importance (%)": "Importance Score (%)"}
            )
            
            fig_imp.update_layout(
                paper_bgcolor="rgba(0,0,0,0)",
                plot_bgcolor="rgba(0,0,0,0)",
                font=dict(color=COLOR_TEXT, family="Outfit, Inter, sans-serif"),
                coloraxis_showscale=False,
                height=220,
                margin=dict(l=10, r=10, t=10, b=10),
                xaxis=dict(gridcolor=COLOR_GRID, linecolor=COLOR_GRID)
            )
            st.plotly_chart(fig_imp, use_container_width=True)
            st.markdown("</div>", unsafe_allow_html=True)


elif "Management" in active_tab:
    # -----------------------------------
    # TABS: DATA MANAGEMENT & EXPORT
    # -----------------------------------
    st.markdown("### 🛠️ Cohort Roster & Report Hub")
    
    tab_r1, tab_r2 = st.tabs(["📋 Current Roster Data", "📤 Export Reports"])
    
    with tab_r1:
        st.markdown("<div class='custom-card'>", unsafe_allow_html=True)
        # Search panel
        search_query = st.text_input("🔍 Search Student by Name", "")
        
        # Display dataset table
        df_table = df.copy()
        if search_query:
            df_table = df_table[df_table["Name"].str.contains(search_query, case=False, na=False)]
            
        st.dataframe(df_table, use_container_width=True, hide_index=True)
        
        # Processed download option
        csv_buffer = io.StringIO()
        df_table.to_csv(csv_buffer, index=False)
        st.download_button(
            label="📥 Download current roster table (CSV)",
            data=csv_buffer.getvalue(),
            file_name="processed_student_roster.csv",
            mime="text/csv"
        )
        st.markdown("</div>", unsafe_allow_html=True)
        
    with tab_r2:
        st.markdown("<div class='custom-card'>", unsafe_allow_html=True)
        st.markdown("### 🖨️ Cohort Executive Report")
        st.markdown("Generate and download a comprehensive HTML/CSS document containing the executive KPI metrics, student risk flags, and cohort AI insights. Open the downloaded file in your browser to view or print as PDF.")
        
        # Run report generation
        insights_all = InsightsGenerator.generate_all_insights(df)
        html_report = ReportGenerator.generate_html_report(df, summary_kpis, insights_all)
        
        st.download_button(
            label="📥 Download Executive PDF/HTML Report",
            data=html_report,
            file_name=f"Cohort_Executive_Report_{pd.Timestamp.now().strftime('%Y%m%d')}.html",
            mime="text/html"
        )
        st.markdown("---")
        
        # Display Report Preview in iframe
        st.markdown("#### 👁️ Report Live Preview")
        st.components.v1.html(html_report, height=500, scrolling=True)
        st.markdown("</div>", unsafe_allow_html=True)