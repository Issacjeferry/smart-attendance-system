package com.smartattendance.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.DayOfWeek;
import java.time.LocalTime;

@Entity @Table(name = "timetable_entries") @Data @NoArgsConstructor
public class TimetableEntry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne @JoinColumn(name = "subject_id", nullable = false) private Subject subject;
    @ManyToOne @JoinColumn(name = "faculty_id", nullable = false) private User faculty;
    @Enumerated(EnumType.STRING) @Column(name = "day_of_week", nullable = false) private DayOfWeek dayOfWeek;
    @Column(name = "start_time", nullable = false) private LocalTime startTime;
    @Column(name = "end_time", nullable = false) private LocalTime endTime;
    private String room;
    private String section;
}
