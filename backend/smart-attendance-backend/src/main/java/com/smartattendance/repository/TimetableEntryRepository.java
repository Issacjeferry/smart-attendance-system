package com.smartattendance.repository;
import com.smartattendance.entity.TimetableEntry;
import com.smartattendance.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.DayOfWeek;
import java.util.List;
public interface TimetableEntryRepository extends JpaRepository<TimetableEntry, Long> {
    List<TimetableEntry> findByFacultyOrderByDayOfWeekAscStartTimeAsc(User faculty);
    List<TimetableEntry> findByFacultyAndDayOfWeekOrderByStartTimeAsc(User faculty, DayOfWeek day);
}
