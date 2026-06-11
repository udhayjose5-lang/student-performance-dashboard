import { type Student } from "../data/students";

export interface Insight {
  type: "success" | "warning" | "info";
  category: string;
  text: string;
}

export class InsightsGenerator {
  public static generateAllInsights(df: Student[]): Insight[] {
    const insights: Insight[] = [];
    if (df.length === 0) {
      return insights;
    }

    // 1. Attendance vs. Performance Insight
    const lowAttLimit = 80.0;
    const highAttLimit = 90.0;

    const lowAttDf = df.filter((s) => s.Attendance < lowAttLimit);
    const highAttDf = df.filter((s) => s.Attendance >= highAttLimit);

    if (lowAttDf.length > 0 && highAttDf.length > 0) {
      const avgLow = lowAttDf.reduce((sum, s) => sum + s.Average, 0) / lowAttDf.length;
      const avgHigh = highAttDf.reduce((sum, s) => sum + s.Average, 0) / highAttDf.length;
      const diff = avgHigh - avgLow;

      insights.push({
        type: diff > 5 ? "warning" : "info",
        category: "Attendance Correlation",
        text: `Students maintaining attendance above ${highAttLimit}% average **${avgHigh.toFixed(1)}%** in scores, which is **${diff.toFixed(1)}%** higher than those below ${lowAttLimit}% attendance (**${avgLow.toFixed(1)}%**).`,
      });
    }

    // 2. Weak Subject Detection
    const subjects = ["Math", "Science", "English", "History", "Computer_Science"];
    const subjectMeans: Record<string, number> = {};

    subjects.forEach((sub) => {
      const sum = df.reduce((acc, s) => acc + (s[sub as keyof Student] as number), 0);
      subjectMeans[sub] = sum / df.length;
    });

    let weakestSub = subjects[0];
    let weakestAvg = subjectMeans[subjects[0]];

    subjects.forEach((sub) => {
      if (subjectMeans[sub] < weakestAvg) {
        weakestSub = sub;
        weakestAvg = subjectMeans[sub];
      }
    });

    const failedCount = df.filter((s) => (s[weakestSub as keyof Student] as number) < 60).length;
    const failPct = (failedCount / df.length) * 100;

    insights.push({
      type: weakestAvg < 72 ? "warning" : "info",
      category: "Subject Alert",
      text: `**${weakestSub.replace("_", " ")}** is the cohort's weakest subject on average (**${weakestAvg.toFixed(1)}%**), where **${failPct.toFixed(1)}%** of students score below a passing grade (60%).`,
    });

    // 3. Top Performers Success Profile
    const sortedAverages = [...df].map((s) => s.Average).sort((a, b) => a - b);
    const topPct = 10;
    // Find percentile cutoff
    const cutoffIdx = Math.max(0, Math.floor(sortedAverages.length * (1 - topPct / 100)));
    const cutoff = sortedAverages[cutoffIdx];

    const topStudents = df.filter((s) => s.Average >= cutoff);

    if (topStudents.length > 0) {
      const topAvgStudy = topStudents.reduce((sum, s) => sum + s.Study_Hours, 0) / topStudents.length;
      const topAvgAtt = topStudents.reduce((sum, s) => sum + s.Attendance, 0) / topStudents.length;

      insights.push({
        type: "success",
        category: "High Performer Profile",
        text: `**Success Profile**: The top ${topPct}% of academic performers study for an average of **${topAvgStudy.toFixed(1)}** hours weekly and maintain **${topAvgAtt.toFixed(1)}%** average attendance.`,
      });
    }

    // 4. Extracurricular Activity Impact
    const yesEc = df.filter((s) => s.Extracurricular === "Yes");
    const noEc = df.filter((s) => s.Extracurricular === "No");

    if (yesEc.length > 0 && noEc.length > 0) {
      const avgYes = yesEc.reduce((sum, s) => sum + s.Average, 0) / yesEc.length;
      const avgNo = noEc.reduce((sum, s) => sum + s.Average, 0) / noEc.length;
      const diffEc = avgYes - avgNo;

      if (diffEc > 0) {
        insights.push({
          type: diffEc > 3 ? "success" : "info",
          category: "Extracurriculars",
          text: `Students participating in extracurricular activities achieve an average score of **${avgYes.toFixed(1)}%**, performing **${diffEc.toFixed(1)}%** better than inactive students (**${avgNo.toFixed(1)}%**).`,
        });
      } else {
        insights.push({
          type: "info",
          category: "Extracurriculars",
          text: `Extracurricular activities show negligible negative impact on grades; participants score **${avgYes.toFixed(1)}%** vs non-participants **${avgNo.toFixed(1)}%**.`,
        });
      }
    }

    // 5. Parental Support Influence
    const highSupport = df.filter((s) => s.Parental_Support === "High");
    const lowSupport = df.filter((s) => s.Parental_Support === "Low");

    if (highSupport.length > 0 && lowSupport.length > 0) {
      const avgHighS = highSupport.reduce((sum, s) => sum + s.Average, 0) / highSupport.length;
      const avgLowS = lowSupport.reduce((sum, s) => sum + s.Average, 0) / lowSupport.length;
      const diffS = avgHighS - avgLowS;

      insights.push({
        type: diffS > 8 ? "success" : "info",
        category: "Home Support",
        text: `**Support gap**: High Parental Support correlates to a cohort average score of **${avgHighS.toFixed(1)}%**, compared to **${avgLowS.toFixed(1)}%** for students with Low Parental Support (a **${diffS.toFixed(1)}%** gap).`,
      });
    }

    // 6. Critical Risk Alert (Low attendance & low scores)
    const riskStudents = df.filter((s) => s.Attendance < 75 && s.Average < 60);
    if (riskStudents.length > 0) {
      insights.push({
        type: "warning",
        category: "Critical Risk Alert",
        text: `**Action Required**: Found **${riskStudents.length} students** with critical dual risk indicators (Attendance < 75% AND Average Grade < 60%). Immediate intervention advised.`,
      });
    }

    return insights;
  }
}
