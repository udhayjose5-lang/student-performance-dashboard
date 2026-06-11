import pandas as pd
from datetime import datetime

class ReportGenerator:
    @staticmethod
    def generate_html_report(df: pd.DataFrame, metrics: dict, insights: list) -> str:
        """
        Generates a premium, print-ready HTML/CSS report of the cohort's performance metrics.
        """
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
        # Build Subject Table rows
        subject_rows = ""
        subjects = ["Math", "Science", "English", "History", "Computer_Science"]
        for s in subjects:
            avg = df[s].mean()
            pass_rate = (df[s] >= 60).sum() / len(df) * 100
            subject_rows += f"""
            <tr>
                <td>{s.replace('_', ' ')}</td>
                <td>{avg:.2f}%</td>
                <td>{pass_rate:.1f}%</td>
                <td><span class="badge {'badge-success' if avg >= 75 else ('badge-warning' if avg >= 65 else 'badge-danger')}">
                    {'Optimal' if avg >= 75 else ('Moderate' if avg >= 65 else 'Action Needed')}
                </span></td>
            </tr>
            """
            
        # Build Risk Table rows (top 15 at-risk students for the executive overview)
        risk_df = df[df["Academic_Risk"]].sort_values(by="Average").head(15)
        risk_rows = ""
        if risk_df.empty:
            risk_rows = "<tr><td colspan='5' style='text-align: center; color: #10B981;'>No high-risk students detected. Cohort is performing optimally.</td></tr>"
        else:
            for _, row in risk_df.iterrows():
                risk_rows += f"""
                <tr>
                    <td>{row['Student_ID']}</td>
                    <td>{row['Name']}</td>
                    <td>{row['Attendance']:.1f}%</td>
                    <td>{row['Average']:.1f}%</td>
                    <td><span class="badge badge-danger">{row['Attendance_Risk']}</span></td>
                </tr>
                """
                
        # Build Insights section
        insights_html = ""
        for i in insights:
            icon = "🟢" if i["type"] == "success" else ("🟡" if i["type"] == "warning" else "🔵")
            insights_html += f"""
            <div class="insight-card insight-{i['type']}">
                <span class="insight-icon">{icon}</span>
                <div class="insight-content">
                    <strong>{i['category']}</strong>: {i['text'].replace('**', '')}
                </div>
            </div>
            """

        html_template = f"""
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>Student Performance Cohort Report</title>
            <style>
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&display=swap');
                
                body {{
                    font-family: 'Outfit', sans-serif;
                    background-color: #F9FAFB;
                    color: #1F2937;
                    margin: 0;
                    padding: 40px;
                    line-height: 1.5;
                }}
                
                .report-container {{
                    max-width: 1000px;
                    margin: 0 auto;
                    background: #FFFFFF;
                    padding: 40px;
                    border-radius: 12px;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
                    border: 1px solid #E5E7EB;
                }}
                
                .header-container {{
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-bottom: 2px solid #F3F4F6;
                    padding-bottom: 24px;
                    margin-bottom: 30px;
                }}
                
                .logo-section h1 {{
                    font-size: 26px;
                    font-weight: 700;
                    color: #111827;
                    margin: 0 0 5px 0;
                }}
                
                .logo-section p {{
                    font-size: 14px;
                    color: #6B7280;
                    margin: 0;
                }}
                
                .meta-section {{
                    text-align: right;
                    font-size: 12px;
                    color: #9CA3AF;
                }}
                
                .kpi-grid {{
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 15px;
                    margin-bottom: 30px;
                }}
                
                .kpi-card {{
                    background: #F3F4F6;
                    border-radius: 8px;
                    padding: 20px;
                    border-left: 4px solid #00D2C4;
                }}
                
                .kpi-card.risk {{
                    border-left-color: #EF4444;
                }}
                
                .kpi-title {{
                    font-size: 12px;
                    text-transform: uppercase;
                    color: #6B7280;
                    font-weight: 600;
                    margin-bottom: 8px;
                }}
                
                .kpi-value {{
                    font-size: 24px;
                    font-weight: 700;
                    color: #111827;
                }}
                
                .section-title {{
                    font-size: 18px;
                    font-weight: 600;
                    color: #111827;
                    border-left: 3px solid #00D2C4;
                    padding-left: 10px;
                    margin: 35px 0 15px 0;
                }}
                
                /* Insights style */
                .insights-list {{
                    display: grid;
                    grid-template-columns: 1fr;
                    gap: 12px;
                    margin-bottom: 30px;
                }}
                
                .insight-card {{
                    display: flex;
                    align-items: center;
                    padding: 14px 18px;
                    border-radius: 8px;
                    font-size: 14px;
                    background-color: #F3F4F6;
                    border: 1px solid #E5E7EB;
                }}
                
                .insight-success {{
                    background-color: #ECFDF5;
                    border-color: #A7F3D0;
                }}
                
                .insight-warning {{
                    background-color: #FFFBEB;
                    border-color: #FDE68A;
                }}
                
                .insight-icon {{
                    font-size: 20px;
                    margin-right: 15px;
                }}
                
                /* Tables */
                table {{
                    width: 100%;
                    border-collapse: collapse;
                    margin-bottom: 30px;
                    font-size: 14px;
                }}
                
                th, td {{
                    text-align: left;
                    padding: 12px 15px;
                    border-bottom: 1px solid #E5E7EB;
                }}
                
                th {{
                    background-color: #F9FAFB;
                    font-weight: 600;
                    color: #374151;
                }}
                
                .badge {{
                    display: inline-block;
                    padding: 3px 8px;
                    font-size: 11px;
                    font-weight: 600;
                    border-radius: 9999px;
                }}
                
                .badge-success {{
                    background-color: #D1FAE5;
                    color: #065F46;
                }}
                
                .badge-warning {{
                    background-color: #FEF3C7;
                    color: #92400E;
                }}
                
                .badge-danger {{
                    background-color: #FEE2E2;
                    color: #991B1B;
                }}
                
                .footer {{
                    margin-top: 50px;
                    border-top: 1px solid #E5E7EB;
                    padding-top: 20px;
                    text-align: center;
                    font-size: 12px;
                    color: #9CA3AF;
                }}
                
                @media print {{
                    body {{
                        padding: 0;
                        background: none;
                    }}
                    .report-container {{
                        border: none;
                        box-shadow: none;
                        padding: 0;
                    }}
                }}
            </style>
        </head>
        <body>
            <div class="report-container">
                <div class="header-container">
                    <div class="logo-section">
                        <h1>🎓 Student Performance Cohort Report</h1>
                        <p>SaaS Academic Analytics System</p>
                    </div>
                    <div class="meta-section">
                        Generated on: {timestamp}<br>
                        Scope: Full Cohort Analysis
                    </div>
                </div>
                
                <div class="kpi-grid">
                    <div class="kpi-card">
                        <div class="kpi-title">Total Students</div>
                        <div class="kpi-value">{metrics['total_students']}</div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-title">Cohort Academic Avg</div>
                        <div class="kpi-value">{metrics['overall_avg']}%</div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-title">Attendance Rate</div>
                        <div class="kpi-value">{metrics['avg_attendance']}%</div>
                    </div>
                    <div class="kpi-card risk">
                        <div class="kpi-title">Students At Academic Risk</div>
                        <div class="kpi-value">{metrics['at_risk_count']} ({metrics['at_risk_pct']}%)</div>
                    </div>
                </div>
                
                <div class="section-title">Cohort AI Insights</div>
                <div class="insights-list">
                    {insights_html}
                </div>
                
                <div class="section-title">Subject Performance Analysis</div>
                <table>
                    <thead>
                        <tr>
                            <th>Subject</th>
                            <th>Average Grade</th>
                            <th>Passing Rate (>=60)</th>
                            <th>Performance Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {subject_rows}
                    </tbody>
                </table>
                
                <div class="section-title">Risk Analysis: Immediate Attention Required (Top 15 Students)</div>
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Student Name</th>
                            <th>Attendance</th>
                            <th>Average Score</th>
                            <th>Risk Assessment</th>
                        </tr>
                    </thead>
                    <tbody>
                        {risk_rows}
                    </tbody>
                </table>
                
                <div class="footer">
                    This document contains confidential academic indicators. Generated by Student Performance Analytics Dashboard.
                </div>
            </div>
        </body>
        </html>
        """
        return html_template
