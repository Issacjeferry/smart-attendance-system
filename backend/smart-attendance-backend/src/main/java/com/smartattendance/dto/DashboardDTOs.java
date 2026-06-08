package com.smartattendance.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

public class DashboardDTOs {

    @Data
    public static class AdminOverview {
        private Integer totalStudents;
        private Integer totalFaculty;
        private Integer totalSubjects;
        private Double averageAttendance;
        private Double averagePerformance;
        private List<AttendanceTrend> attendanceTrends;
        private List<SubjectPerformance> subjectPerformances;
    }

    @Data
    public static class FacultyOverview {
        private Integer totalSubjects;
        private Integer totalStudents;
        private Double averageAttendance;
        private List<AttendanceTrend> attendanceTrends;
    }

    @Data
    public static class StudentOverview {
        private Double overallAttendance;
        private Double averagePerformance;
        private List<AttendanceDTOs.AttendanceSummary> attendanceSummary;
        private List<MarkDTOs.MarkSummary> markSummary;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AttendanceTrend {
        private String label;
        private Double value;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SubjectPerformance {
        private String subjectName;
        private Double averageMark;
    }
}
