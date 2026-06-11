import pandas as pd
import numpy as np
import os

# Set random seed for reproducibility
np.random.seed(42)

def generate_student_data(num_students=250):
    first_names = [
        "Liam", "Olivia", "Noah", "Emma", "Oliver", "Ava", "Elijah", "Charlotte", 
        "William", "Sophia", "James", "Amelia", "Benjamin", "Isabella", "Lucas", 
        "Mia", "Henry", "Evelyn", "Alexander", "Harper", "Mason", "Camila", 
        "Michael", "Gianna", "Ethan", "Abigail", "Daniel", "Luna", "Jacob", "Ella",
        "Arjun", "Maya", "Rahul", "Anu", "Vivek", "Neha", "Rohan", "Diya",
        "Aarav", "Ananya", "Kabir", "Zara", "Dev", "Priya", "Ishaan", "Riya"
    ]
    
    last_names = [
        "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", 
        "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", 
        "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin",
        "Sharma", "Verma", "Gupta", "Patel", "Mehta", "Reddy", "Nair", "Sen"
    ]
    
    grades = ["9th Grade", "10th Grade", "11th Grade", "12th Grade"]
    genders = ["Male", "Female", "Non-Binary"]
    parental_supports = ["Low", "Medium", "High"]
    extracurriculars = ["Yes", "No"]
    
    student_records = []
    
    for i in range(num_students):
        student_id = f"STD{1000 + i}"
        name = f"{np.random.choice(first_names)} {np.random.choice(last_names)}"
        grade_level = np.random.choice(grades)
        gender = np.random.choice(genders, p=[0.48, 0.48, 0.04])
        
        # Correlations: Study hours and attendance
        # We model study hours with a mean that varies slightly but average around 10 hours/week
        parent_support = np.random.choice(parental_supports, p=[0.2, 0.5, 0.3])
        
        # Base attendance linked to parental support
        if parent_support == "High":
            attendance = np.clip(np.random.normal(92, 5), 65, 100)
            study_hours = np.clip(np.random.randint(8, 22), 2, 30)
        elif parent_support == "Low":
            attendance = np.clip(np.random.normal(78, 10), 50, 100)
            study_hours = np.clip(np.random.randint(2, 12), 2, 30)
        else:
            attendance = np.clip(np.random.normal(85, 8), 55, 100)
            study_hours = np.clip(np.random.randint(5, 18), 2, 30)
            
        extra_curr = np.random.choice(extracurriculars, p=[0.4, 0.6])
        
        # Calculate grade components based on features (logical relationship for ML)
        # Base performance factors
        attendance_factor = (attendance - 50) / 50.0  # 0 to 1
        study_factor = study_hours / 30.0             # 0 to 1
        support_factor = {"High": 1.0, "Medium": 0.7, "Low": 0.4}[parent_support]
        extra_factor = 1.0 if extra_curr == "Yes" else 0.7
        
        # Combined performance index (out of 100)
        base_performance = 40 + (25 * attendance_factor) + (20 * study_factor) + (10 * support_factor) + (5 * extra_factor)
        
        # Add random variations per subject
        math_score = int(np.clip(np.random.normal(base_performance + 2, 8), 0, 100))
        # Science is slightly tougher on average
        science_score = int(np.clip(np.random.normal(base_performance - 3, 7), 0, 100))
        # English has less variance
        english_score = int(np.clip(np.random.normal(base_performance + 1, 6), 0, 100))
        # History is highly correlated with reading skills (English-like)
        history_score = int(np.clip(np.random.normal(base_performance - 1, 8), 0, 100))
        # Computer Science has high variance, tech-leaning
        comp_sci_score = int(np.clip(np.random.normal(base_performance + (4 if study_hours > 12 else 0), 9), 0, 100))
        
        record = {
            "Student_ID": student_id,
            "Name": name,
            "Grade_Level": grade_level,
            "Gender": gender,
            "Attendance": round(attendance, 1),
            "Study_Hours": study_hours,
            "Parental_Support": parent_support,
            "Extracurricular": extra_curr,
            "Math": math_score,
            "Science": science_score,
            "English": english_score,
            "History": history_score,
            "Computer_Science": comp_sci_score
        }
        student_records.append(record)
        
    df = pd.DataFrame(student_records)
    return df

if __name__ == "__main__":
    df = generate_student_data(250)
    os.makedirs("data", exist_ok=True)
    df.to_csv("data/students.csv", index=False)
    print(f"Generated data/students.csv with {len(df)} records.")
