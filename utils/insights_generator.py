import pandas as pd
import numpy as np

class InsightsGenerator:
    @staticmethod
    def generate_all_insights(df: pd.DataFrame) -> list:
        """
        Analyzes the dataframe and returns a list of dictionaries with insights.
        Each insight has:
        - 'type': 'success', 'warning', 'info'
        - 'category': String category (e.g. 'Attendance', 'Academics')
        - 'text': The formatted insight text
        """
        insights = []
        if df.empty:
            return insights

        # 1. Attendance vs. Performance Insight
        low_att_limit = 80.0
        high_att_limit = 90.0
        
        low_att_df = df[df["Attendance"] < low_att_limit]
        high_att_df = df[df["Attendance"] >= high_att_limit]
        
        if not low_att_df.empty and not high_att_df.empty:
            avg_low = low_att_df["Average"].mean()
            avg_high = high_att_df["Average"].mean()
            diff = avg_high - avg_low
            
            insights.append({
                "type": "warning" if diff > 5 else "info",
                "category": "Attendance Correlation",
                "text": f"Students maintaining attendance above {high_att_limit}% average **{avg_high:.1f}%** in scores, which is **{diff:.1f}%** higher than those below {low_att_limit}% attendance (**{avg_low:.1f}%**)."
            })
            
        # 2. Weak Subject Detection
        subjects = ["Math", "Science", "English", "History", "Computer_Science"]
        subject_means = {s: df[s].mean() for s in subjects}
        weakest_sub = min(subject_means, key=subject_means.get)
        weakest_avg = subject_means[weakest_sub]
        
        # Calculate percentage of students failing (scoring < 60) in the weakest subject
        fail_pct = (df[weakest_sub] < 60).sum() / len(df) * 100
        
        insights.append({
            "type": "warning" if weakest_avg < 72 else "info",
            "category": "Subject Alert",
            "text": f"**{weakest_sub.replace('_', ' ')}** is the cohort's weakest subject on average (**{weakest_avg:.1f}%**), where **{fail_pct:.1f}%** of students score below a passing grade (60%)."
        })

        # 3. Top Performers Success Profile
        top_pct = 10
        cutoff = np.percentile(df["Average"], 100 - top_pct)
        top_students = df[df["Average"] >= cutoff]
        
        if not top_students.empty:
            top_avg_study = top_students["Study_Hours"].mean()
            top_avg_att = top_students["Attendance"].mean()
            
            insights.append({
                "type": "success",
                "category": "High Performer Profile",
                "text": f"**Success Profile**: The top {top_pct}% of academic performers study for an average of **{top_avg_study:.1f}** hours weekly and maintain **{top_avg_att:.1f}%** average attendance."
            })

        # 4. Extracurricular Activity Impact
        yes_ec = df[df["Extracurricular"] == "Yes"]
        no_ec = df[df["Extracurricular"] == "No"]
        
        if not yes_ec.empty and not no_ec.empty:
            avg_yes = yes_ec["Average"].mean()
            avg_no = no_ec["Average"].mean()
            diff_ec = avg_yes - avg_no
            
            if diff_ec > 0:
                insights.append({
                    "type": "success" if diff_ec > 3 else "info",
                    "category": "Extracurriculars",
                    "text": f"Students participating in extracurricular activities achieve an average score of **{avg_yes:.1f}%**, performing **{diff_ec:.1f}%** better than inactive students (**{avg_no:.1f}%**)."
                })
            else:
                insights.append({
                    "type": "info",
                    "category": "Extracurriculars",
                    "text": f"Extracurricular activities show negligible negative impact on grades; participants score **{avg_yes:.1f}%** vs non-participants **{avg_no:.1f}%**."
                })

        # 5. Parental Support Influence
        high_support = df[df["Parental_Support"] == "High"]
        low_support = df[df["Parental_Support"] == "Low"]
        
        if not high_support.empty and not low_support.empty:
            avg_high_s = high_support["Average"].mean()
            avg_low_s = low_support["Average"].mean()
            diff_s = avg_high_s - avg_low_s
            
            insights.append({
                "type": "success" if diff_s > 8 else "info",
                "category": "Home Support",
                "text": f"**Support gap**: High Parental Support correlates to a cohort average score of **{avg_high_s:.1f}%**, compared to **{avg_low_s:.1f}%** for students with Low Parental Support (a **{diff_s:.1f}%** gap)."
            })
            
        # 6. Critical Risk Alert (Low attendance & low scores)
        risk_students = df[(df["Attendance"] < 75) & (df["Average"] < 60)]
        if len(risk_students) > 0:
            insights.append({
                "type": "warning",
                "category": "Critical Risk Alert",
                "text": f"**Action Required**: Found **{len(risk_students)} students** with critical dual risk indicators (Attendance < 75% AND Average Grade < 60%). Immediate intervention advised."
            })
            
        return insights
