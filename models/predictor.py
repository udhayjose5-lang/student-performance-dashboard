import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier
from sklearn.metrics import mean_absolute_error, r2_score, accuracy_score, f1_score

# Feature Encoding Maps
GRADE_MAP = {"9th Grade": 9, "10th Grade": 10, "11th Grade": 11, "12th Grade": 12}
GENDER_MAP = {"Male": 0, "Female": 1, "Non-Binary": 2}
SUPPORT_MAP = {"Low": 0, "Medium": 1, "High": 2}
EXTRA_MAP = {"No": 0, "Yes": 1}

class StudentPredictor:
    def __init__(self):
        self.regressor = RandomForestRegressor(n_estimators=100, random_state=42)
        self.classifier = RandomForestClassifier(n_estimators=100, random_state=42)
        self.is_trained = False
        self.metrics = {}
        self.feature_importances = {}

    def preprocess_df(self, df: pd.DataFrame) -> tuple:
        """
        Preprocesses dataframe into a purely numeric feature matrix X and targets y_reg, y_clf.
        """
        df_clean = df.copy()
        
        # Map categorical variables to numbers
        df_clean["Grade_Level_Num"] = df_clean["Grade_Level"].map(GRADE_MAP).fillna(10)
        df_clean["Gender_Num"] = df_clean["Gender"].map(GENDER_MAP).fillna(0)
        df_clean["Parental_Support_Num"] = df_clean["Parental_Support"].map(SUPPORT_MAP).fillna(1)
        df_clean["Extracurricular_Num"] = df_clean["Extracurricular"].map(EXTRA_MAP).fillna(0)
        
        features = [
            "Grade_Level_Num", 
            "Gender_Num", 
            "Attendance", 
            "Study_Hours", 
            "Parental_Support_Num", 
            "Extracurricular_Num"
        ]
        
        X = df_clean[features]
        y_reg = df_clean["Average"]
        y_clf = df_clean["Academic_Risk"].astype(int) # 1 if risk (Avg < 60 or Att < 75), 0 otherwise
        
        return X, y_reg, y_clf, features

    def train(self, df: pd.DataFrame):
        """
        Trains both models (regression & classification) and saves validation metrics.
        """
        if len(df) < 15:
            # Not enough data to train properly, fallback or throw warning
            raise ValueError("Insufficient data. Please upload a dataset with at least 15 students to train models.")

        X, y_reg, y_clf, feature_names = self.preprocess_df(df)
        
        # Split data
        X_train_r, X_test_r, y_train_r, y_test_r = train_test_split(X, y_reg, test_size=0.2, random_state=42)
        X_train_c, X_test_c, y_train_c, y_test_c = train_test_split(X, y_clf, test_size=0.2, random_state=42)
        
        # 1. Train Regression model (Predict Average Grade)
        self.regressor.fit(X_train_r, y_train_r)
        y_pred_r = self.regressor.predict(X_test_r)
        
        mae = mean_absolute_error(y_test_r, y_pred_r)
        r2 = r2_score(y_test_r, y_pred_r)
        
        # 2. Train Classification model (Predict Academic Risk Status)
        self.classifier.fit(X_train_c, y_train_c)
        y_pred_c = self.classifier.predict(X_test_c)
        
        acc = accuracy_score(y_test_c, y_pred_c)
        f1 = f1_score(y_test_c, y_pred_c, zero_division=0)
        
        # Store metrics
        self.metrics = {
            "regression_mae": round(mae, 2),
            "regression_r2": round(r2, 3),
            "classification_accuracy": round(acc * 100, 1),
            "classification_f1": round(f1, 3)
        }
        
        # Calculate feature importances
        importances = self.regressor.feature_importances_
        feature_labels = [f.replace("_Num", "").replace("_", " ") for f in feature_names]
        
        self.feature_importances = dict(zip(feature_labels, importances))
        self.is_trained = True
        
        return self.metrics

    def predict_student(self, grade_level: str, gender: str, attendance: float, study_hours: int, parental_support: str, extracurricular: str):
        """
        Predicts average score and risk status for a custom user input.
        """
        if not self.is_trained:
            raise RuntimeError("Model has not been trained yet. Call train() first.")
            
        # Map inputs
        gl_val = GRADE_MAP.get(grade_level, 10)
        gen_val = GENDER_MAP.get(gender, 0)
        ps_val = SUPPORT_MAP.get(parental_support, 1)
        ec_val = EXTRA_MAP.get(extracurricular, 0)
        
        features_array = np.array([[gl_val, gen_val, attendance, study_hours, ps_val, ec_val]])
        
        predicted_average = self.regressor.predict(features_array)[0]
        predicted_risk_prob = self.classifier.predict_proba(features_array)[0][1] # Probability of risk (class 1)
        predicted_risk = self.classifier.predict(features_array)[0]
        
        # Determine Letter Grade matching the predicted score
        from utils.data_processor import calculate_grade
        pred_letter_grade = calculate_grade(predicted_average)
        
        return {
            "predicted_average": round(predicted_average, 2),
            "predicted_grade": pred_letter_grade,
            "risk_probability": round(predicted_risk_prob * 100, 1),
            "risk_classification": "At Risk" if predicted_risk == 1 else "Normal Status"
        }
