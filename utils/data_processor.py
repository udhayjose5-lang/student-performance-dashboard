import pandas as pd
import numpy as np

REQUIRED_SUBJECTS = ["Math", "Science", "English", "History", "Computer_Science"]
REQUIRED_COLUMNS = ["Name", "Attendance", "Study_Hours"] + REQUIRED_SUBJECTS

def calculate_grade(avg):
    if avg >= 90:
        return "A+"
    elif avg >= 80:
        return "A"
    elif avg >= 70:
        return "B"
    elif avg >= 60:
        return "C"
    else:
        return "D"

def get_performance_level(avg):
    if avg >= 90:
        return "Elite (>=90)"
    elif avg >= 75:
        return "Proficient (75-89)"
    elif avg >= 60:
        return "Developing (60-74)"
    else:
        return "Underperforming (<60)"

class DataProcessor:
    @staticmethod
    def validate_dataset(df: pd.DataFrame):
        """
        Validates whether the uploaded CSV contains the required columns.
        Returns a tuple (bool, list of missing columns)
        """
        missing_cols = [col for col in REQUIRED_COLUMNS if col not in df.columns]
        if missing_cols:
            # Let's see if we can do fuzzy mapping or fallback
            # E.g., if there's 'Computer Science' but not 'Computer_Science'
            mapped_cols = {}
            for col in missing_cols:
                # Try finding case-insensitive or space-replaced matches
                for df_col in df.columns:
                    if df_col.strip().lower().replace(" ", "_") == col.lower():
                        mapped_cols[df_col] = col
            
            if len(mapped_cols) == len(missing_cols):
                # We can rename and recover
                df.rename(columns=mapped_cols, inplace=True)
                return True, []
            return False, missing_cols
        return True, []

    @staticmethod
    def process_data(df: pd.DataFrame) -> pd.DataFrame:
        """
        Cleans data, handles missing values, and adds calculated columns.
        """
        df = df.copy()
        
        # 1. Fill missing numeric columns with their mean/median
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        for col in numeric_cols:
            if df[col].isnull().any():
                df[col] = df[col].fillna(df[col].mean())
                
        # 2. Fill missing categorical columns with mode
        categorical_cols = df.select_dtypes(exclude=[np.number]).columns
        for col in categorical_cols:
            if df[col].isnull().any():
                df[col] = df[col].fillna(df[col].mode()[0])

        # 3. Calculate Average and Grade
        df["Average"] = df[REQUIRED_SUBJECTS].mean(axis=1)
        df["Grade"] = df["Average"].apply(calculate_grade)
        df["Performance_Level"] = df["Average"].apply(get_performance_level)
        
        # 4. Attendance Risk Level
        # Risk is "High" if attendance < 75, "Medium" if attendance between 75-85, else "Low"
        def check_attendance_risk(att):
            if att < 75.0:
                return "High Risk"
            elif att < 85.0:
                return "Moderate Risk"
            else:
                return "Low Risk"
                
        df["Attendance_Risk"] = df["Attendance"].apply(check_attendance_risk)
        
        # 5. Academic Risk Status (True if Average < 60 or Attendance < 75)
        df["Academic_Risk"] = (df["Average"] < 60) | (df["Attendance"] < 75)
        
        return df

    @staticmethod
    def get_summary_metrics(df: pd.DataFrame) -> dict:
        """
        Returns high-level KPI metrics from the dataset.
        """
        total_students = len(df)
        overall_avg = df["Average"].mean()
        avg_attendance = df["Attendance"].mean()
        
        topper_idx = df["Average"].idxmax()
        topper = df.loc[topper_idx]
        
        at_risk_count = df["Academic_Risk"].sum()
        at_risk_pct = (at_risk_count / total_students) * 100
        
        return {
            "total_students": total_students,
            "overall_avg": round(overall_avg, 2),
            "avg_attendance": round(avg_attendance, 1),
            "topper_name": topper["Name"],
            "topper_score": round(topper["Average"], 2),
            "at_risk_count": int(at_risk_count),
            "at_risk_pct": round(at_risk_pct, 1)
        }
        
    @staticmethod
    def get_subject_averages(df: pd.DataFrame) -> dict:
        """
        Returns subject-wise average grades.
        """
        averages = {}
        for subject in REQUIRED_SUBJECTS:
            averages[subject] = round(df[subject].mean(), 2)
        return averages
