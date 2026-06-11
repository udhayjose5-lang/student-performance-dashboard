import plotly.express as px
import plotly.graph_objects as go
import pandas as pd
import numpy as np

# Palette Definitions
COLOR_ACCENT = "#00F2FE"  # Electric Cyan
COLOR_DARK_ACCENT = "#008A82"
COLOR_BG_CARD = "#16161A"
COLOR_TEXT = "#F3F4F6"
COLOR_GRID = "rgba(255,255,255,0.08)"

# Standard Plotly Layout Theme Overrides
PLOTLY_TEMPLATE = go.layout.Template()
PLOTLY_TEMPLATE.layout = go.Layout(
    paper_bgcolor="rgba(0,0,0,0)",
    plot_bgcolor="rgba(0,0,0,0)",
    font=dict(color=COLOR_TEXT, family="Outfit, Inter, sans-serif"),
    xaxis=dict(
        gridcolor=COLOR_GRID, 
        linecolor=COLOR_GRID, 
        zerolinecolor=COLOR_GRID,
        tickfont=dict(color=COLOR_TEXT)
    ),
    yaxis=dict(
        gridcolor=COLOR_GRID, 
        linecolor=COLOR_GRID, 
        zerolinecolor=COLOR_GRID,
        tickfont=dict(color=COLOR_TEXT)
    ),
    legend=dict(
        font=dict(color=COLOR_TEXT),
        bgcolor="rgba(0,0,0,0)"
    )
)

def plot_subject_averages(subject_avgs: dict):
    """
    Creates a modern vertical bar chart showing subject-wise averages.
    """
    subjects = list(subject_avgs.keys())
    averages = list(subject_avgs.values())
    
    # Format labels
    subjects_fmt = [s.replace("_", " ") for s in subjects]
    
    fig = go.Figure(data=[
        go.Bar(
            x=subjects_fmt,
            y=averages,
            marker=dict(
                color=averages,
                colorscale=[[0, "#3B82F6"], [0.5, "#00F2FE"], [1, "#10B981"]],
                line=dict(color="rgba(255,255,255,0.1)", width=1)
            ),
            text=[f"{val:.1f}%" for val in averages],
            textposition="auto",
            hovertemplate="<b>%{x}</b><br>Average Score: %{y:.1f}%<extra></extra>"
        )
    ])
    
    fig.update_layout(
        template=PLOTLY_TEMPLATE,
        title=dict(text="Subject Performance Cohort Average", font=dict(size=16, color=COLOR_ACCENT)),
        yaxis=dict(title="Average Score (%)", range=[0, 100]),
        height=380,
        margin=dict(l=40, r=20, t=50, b=40)
    )
    
    return fig

def plot_grade_distribution(df: pd.DataFrame):
    """
    Creates a donut chart representing student grade distribution.
    """
    grade_counts = df["Grade"].value_counts().sort_index()
    
    # Modern color mapping for grades
    colors = {
        "A+": "#10B981", # Emerald
        "A": "#059669",  # Darker Emerald
        "B": "#3B82F6",  # Blue
        "C": "#F59E0B",  # Amber
        "D": "#EF4444"   # Red
    }
    
    color_sequence = [colors.get(g, "#6B7280") for g in grade_counts.index]
    
    fig = go.Figure(data=[
        go.Pie(
            labels=grade_counts.index,
            values=grade_counts.values,
            hole=0.4,
            marker=dict(colors=color_sequence, line=dict(color=COLOR_BG_CARD, width=2)),
            hovertemplate="Grade: <b>%{label}</b><br>Students: %{value}<br>Percentage: %{percent}<extra></extra>"
        )
    ])
    
    fig.update_layout(
        template=PLOTLY_TEMPLATE,
        title=dict(text="Grade Distribution (Overall)", font=dict(size=16, color=COLOR_ACCENT)),
        height=380,
        margin=dict(l=20, r=20, t=50, b=40),
        legend=dict(orientation="h", yanchor="bottom", y=-0.1, xanchor="center", x=0.5)
    )
    
    return fig

def plot_attendance_vs_average(df: pd.DataFrame):
    """
    Scatter plot mapping student attendance rate against average academic score,
    complete with custom trendline calculated via numpy to avoid statsmodels dependencies.
    """
    # Calculate fit
    x = df["Attendance"].values
    y = df["Average"].values
    
    # Scatter plot
    fig = go.Figure()
    
    # Add scatter points
    fig.add_trace(
        go.Scatter(
            x=x,
            y=y,
            mode="markers",
            marker=dict(
                size=8,
                color=df["Average"],
                colorscale="Viridis",
                showscale=True,
                colorbar=dict(
                    title=dict(
                        text="Avg Grade",
                        font=dict(color=COLOR_TEXT)
                    ),
                    thickness=15,
                    tickfont=dict(color=COLOR_TEXT)
                ),
                line=dict(color="#111827", width=1)
            ),
            text=df["Name"],
            customdata=df["Grade"],
            hovertemplate="<b>%{text}</b><br>Attendance: %{x:.1f}%<br>Average Score: %{y:.1f}% (Grade: %{customdata})<extra></extra>",
            name="Students"
        )
    )
    
    # Add trend line
    if len(x) > 1:
        slope, intercept = np.polyfit(x, y, 1)
        x_trend = np.linspace(x.min(), x.max(), 100)
        y_trend = slope * x_trend + intercept
        
        fig.add_trace(
            go.Scatter(
                x=x_trend,
                y=y_trend,
                mode="lines",
                line=dict(color="#EF4444", width=2, dash="dash"),
                name=f"Trend (Slope: {slope:.2f})",
                hovertemplate="Trendline<extra></extra>"
            )
        )
        
    fig.update_layout(
        template=PLOTLY_TEMPLATE,
        title=dict(text="Attendance Rate vs. Academic Performance", font=dict(size=16, color=COLOR_ACCENT)),
        xaxis=dict(title="Attendance (%)", range=[min(x)-5, 102]),
        yaxis=dict(title="Average Subject Score (%)", range=[min(y)-5, 105]),
        height=380,
        margin=dict(l=40, r=20, t=50, b=40),
        legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1)
    )
    
    return fig

def plot_correlation_heatmap(df: pd.DataFrame):
    """
    Creates a correlation matrix of attendance, study hours, and academic subjects.
    """
    features = ["Attendance", "Study_Hours", "Math", "Science", "English", "History", "Computer_Science"]
    # Check if they exist in df
    available_features = [f for f in features if f in df.columns]
    
    corr_matrix = df[available_features].corr()
    
    # Format labels
    labels_fmt = [f.replace("_", " ") for f in available_features]
    
    fig = go.Figure(data=go.Heatmap(
        z=corr_matrix.values,
        x=labels_fmt,
        y=labels_fmt,
        zmin=-1,
        zmax=1,
        colorscale="RdBu",
        colorbar=dict(
            title=dict(
                text="Correlation",
                font=dict(color=COLOR_TEXT)
            ),
            thickness=15,
            tickfont=dict(color=COLOR_TEXT)
        ),
        hovertemplate="Corr(%{x}, %{y}) = <b>%{z:.2f}</b><extra></extra>"
    ))
    
    fig.update_layout(
        template=PLOTLY_TEMPLATE,
        title=dict(text="Feature Correlation Heatmap", font=dict(size=16, color=COLOR_ACCENT)),
        height=380,
        margin=dict(l=40, r=20, t=50, b=40)
    )
    
    return fig

def plot_student_radar(df: pd.DataFrame, student_name: str):
    """
    Generates a radar chart comparing a specific student's subject performance 
    against the class (cohort) average.
    """
    subjects = ["Math", "Science", "English", "History", "Computer_Science"]
    subjects_fmt = [s.replace("_", " ") for s in subjects]
    
    # Class average
    class_avg = [df[subj].mean() for subj in subjects]
    
    # Student scores
    student_row = df[df["Name"] == student_name]
    if student_row.empty:
        return None
        
    student_scores = [student_row[subj].values[0] for subj in subjects]
    
    fig = go.Figure()
    
    # Add Cohort Average outline
    fig.add_trace(go.Scatterpolar(
        r=class_avg + [class_avg[0]],
        theta=subjects_fmt + [subjects_fmt[0]],
        fill="toself",
        name="Cohort Avg",
        fillcolor="rgba(59, 130, 246, 0.15)",
        line=dict(color="#3B82F6", width=2)
    ))
    
    # Add Student outline
    fig.add_trace(go.Scatterpolar(
        r=student_scores + [student_scores[0]],
        theta=subjects_fmt + [subjects_fmt[0]],
        fill="toself",
        name=student_name,
        fillcolor="rgba(0, 242, 254, 0.2)",
        line=dict(color=COLOR_ACCENT, width=3)
    ))
    
    fig.update_layout(
        polar=dict(
            radialaxis=dict(
                visible=True,
                range=[0, 100],
                gridcolor=COLOR_GRID,
                linecolor=COLOR_GRID,
                tickfont=dict(color=COLOR_TEXT)
            ),
            angularaxis=dict(
                gridcolor=COLOR_GRID,
                linecolor=COLOR_GRID,
                tickfont=dict(color=COLOR_TEXT)
            ),
            bgcolor="rgba(0,0,0,0)"
        ),
        paper_bgcolor="rgba(0,0,0,0)",
        plot_bgcolor="rgba(0,0,0,0)",
        font=dict(color=COLOR_TEXT, family="Outfit, Inter, sans-serif"),
        title=dict(text=f"Performance Matrix: {student_name} vs Cohort", font=dict(size=16, color=COLOR_ACCENT)),
        height=380,
        margin=dict(l=80, r=80, t=50, b=40),
        legend=dict(orientation="h", yanchor="bottom", y=-0.15, xanchor="center", x=0.5)
    )
    
    return fig

def plot_performance_by_support(df: pd.DataFrame):
    """
    Box plot showing academic average scores mapped across parental support tiers.
    """
    fig = px.box(
        df,
        x="Parental_Support",
        y="Average",
        color="Parental_Support",
        category_orders={"Parental_Support": ["Low", "Medium", "High"]},
        color_discrete_map={"Low": "#EF4444", "Medium": "#3B82F6", "High": "#10B981"},
        labels={"Parental_Support": "Parental Support Level", "Average": "Academic Average (%)"}
    )
    
    fig.update_layout(
        template=PLOTLY_TEMPLATE,
        title=dict(text="Academic Performance by Parental Support", font=dict(size=16, color=COLOR_ACCENT)),
        height=380,
        margin=dict(l=40, r=20, t=50, b=40),
        showlegend=False
    )
    
    return fig

def plot_study_hours_vs_grades(df: pd.DataFrame):
    """
    Creates a scatter plot with a polynomial curve showing Study Hours vs Average Score,
    separated by Extracurricular participation.
    """
    fig = px.scatter(
        df,
        x="Study_Hours",
        y="Average",
        color="Extracurricular",
        color_discrete_map={"Yes": COLOR_ACCENT, "No": "#EF4444"},
        labels={"Study_Hours": "Weekly Study Hours", "Average": "Average Grade (%)"},
        opacity=0.7,
        size="Attendance",
        size_max=12
    )
    
    fig.update_layout(
        template=PLOTLY_TEMPLATE,
        title=dict(text="Study Hours vs. Grades (Size: Attendance)", font=dict(size=16, color=COLOR_ACCENT)),
        height=380,
        margin=dict(l=40, r=20, t=50, b=40)
    )
    
    return fig
