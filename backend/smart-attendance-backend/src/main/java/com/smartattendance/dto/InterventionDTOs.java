package com.smartattendance.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

public final class InterventionDTOs {
    private InterventionDTOs() {}

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class CommandCenter {
        private long studentsAnalysed;
        private long criticalCount;
        private long highRiskCount;
        private long watchCount;
        private long onTrackCount;
        private List<StudentRisk> students;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class StudentRisk {
        private Long studentId;
        private String name;
        private String rollNumber;
        private String department;
        private Integer year;
        private Integer semester;
        private double riskScore;
        private String riskLevel;
        private double attendancePercentage;
        private double marksPercentage;
        private int attendanceRecords;
        private int assessments;
        private List<String> riskFactors;
        private List<String> recommendedActions;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class NotifyRequest {
        private String message;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class NotifyResponse {
        private Long notificationId;
        private String message;
    }
}
