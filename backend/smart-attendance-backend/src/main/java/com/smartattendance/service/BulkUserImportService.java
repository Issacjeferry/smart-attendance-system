package com.smartattendance.service;

import com.smartattendance.dto.BulkUserImportDTOs.ImportResult;
import com.smartattendance.dto.BulkUserImportDTOs.RowResult;
import com.smartattendance.entity.User;
import com.smartattendance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class BulkUserImportService {
    private static final int MAX_ROWS = 1000;
    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private static final List<String> REQUIRED_HEADERS = List.of("name", "email", "password", "role", "department");

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public ImportResult importCsv(MultipartFile file) {
        if (file == null || file.isEmpty()) throw new IllegalArgumentException("Select a non-empty CSV file");
        if (file.getSize() > 2 * 1024 * 1024) throw new IllegalArgumentException("CSV file must be 2 MB or smaller");

        List<RowResult> results = new ArrayList<>();
        Set<String> emailsInFile = new HashSet<>();
        int created = 0;

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            String headerLine = reader.readLine();
            if (headerLine == null) throw new IllegalArgumentException("CSV file has no header row");
            List<String> headers = parseLine(headerLine);
            headers.replaceAll(value -> value.trim().toLowerCase(Locale.ROOT).replace("\uFEFF", ""));
            if (!headers.containsAll(REQUIRED_HEADERS)) {
                throw new IllegalArgumentException("Required columns: " + String.join(", ", REQUIRED_HEADERS));
            }

            String line;
            int rowNumber = 1;
            while ((line = reader.readLine()) != null) {
                rowNumber++;
                if (line.isBlank()) continue;
                if (results.size() >= MAX_ROWS) throw new IllegalArgumentException("CSV cannot contain more than " + MAX_ROWS + " data rows");

                List<String> values = parseLine(line);
                Map<String, String> row = new HashMap<>();
                for (int i = 0; i < headers.size(); i++) row.put(headers.get(i), i < values.size() ? values.get(i).trim() : "");
                String email = row.getOrDefault("email", "").toLowerCase(Locale.ROOT);

                try {
                    validate(row, email, emailsInFile);
                    User user = toUser(row, email);
                    userRepository.saveAndFlush(user);
                    emailsInFile.add(email);
                    created++;
                    results.add(new RowResult(rowNumber, email, true, "Created"));
                } catch (Exception ex) {
                    results.add(new RowResult(rowNumber, email, false, friendlyMessage(ex)));
                }
            }
        } catch (IllegalArgumentException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new IllegalArgumentException("Could not read CSV: " + ex.getMessage());
        }
        if (results.isEmpty()) throw new IllegalArgumentException("CSV contains no user rows");
        return new ImportResult(results.size(), created, results.size() - created, results);
    }

    private void validate(Map<String, String> row, String email, Set<String> emailsInFile) {
        require(row, "name"); require(row, "password"); require(row, "role"); require(row, "department");
        if (!EMAIL.matcher(email).matches()) throw new IllegalArgumentException("Invalid email address");
        if (row.get("password").length() < 8) throw new IllegalArgumentException("Password must be at least 8 characters");
        if (emailsInFile.contains(email)) throw new IllegalArgumentException("Duplicate email in this CSV");
        if (userRepository.existsByEmail(email)) throw new IllegalArgumentException("Email already exists");
        User.Role role;
        try { role = User.Role.valueOf(row.get("role").toUpperCase(Locale.ROOT)); }
        catch (Exception ex) { throw new IllegalArgumentException("Role must be STUDENT, FACULTY, HOD, or ADMIN"); }
        if (role == User.Role.STUDENT) {
            require(row, "rollnumber"); require(row, "year"); require(row, "semester"); require(row, "section");
            int year = number(row, "year"); int semester = number(row, "semester");
            if (year < 1 || year > 6) throw new IllegalArgumentException("Year must be between 1 and 6");
            if (semester < 1 || semester > 12) throw new IllegalArgumentException("Semester must be between 1 and 12");
            if (userRepository.findByRollNumber(row.get("rollnumber")).isPresent()) throw new IllegalArgumentException("Roll number already exists");
        } else {
            require(row, "employeeid");
            if (userRepository.findByEmployeeId(row.get("employeeid")).isPresent()) throw new IllegalArgumentException("Employee ID already exists");
        }
    }

    private User toUser(Map<String, String> row, String email) {
        User user = new User();
        user.setName(row.get("name")); user.setEmail(email);
        user.setPassword(passwordEncoder.encode(row.get("password")));
        user.setRole(User.Role.valueOf(row.get("role").toUpperCase(Locale.ROOT)));
        user.setDepartment(row.get("department")); user.setEnabled(true);
        if (user.getRole() == User.Role.STUDENT) {
            user.setRollNumber(row.get("rollnumber")); user.setYear(number(row, "year"));
            user.setSemester(number(row, "semester")); user.setSection(row.get("section"));
        } else {
            user.setEmployeeId(row.get("employeeid")); user.setDesignation(row.getOrDefault("designation", ""));
        }
        return user;
    }

    private static void require(Map<String, String> row, String key) {
        if (row.getOrDefault(key, "").isBlank()) throw new IllegalArgumentException(key + " is required");
    }
    private static int number(Map<String, String> row, String key) {
        try { return Integer.parseInt(row.get(key)); }
        catch (Exception ex) { throw new IllegalArgumentException(key + " must be a number"); }
    }
    private static String friendlyMessage(Exception ex) {
        String message = ex.getMessage();
        return message == null || message.isBlank() ? "Could not create user" : message;
    }

    static List<String> parseLine(String line) {
        List<String> values = new ArrayList<>(); StringBuilder value = new StringBuilder(); boolean quoted = false;
        for (int i = 0; i < line.length(); i++) {
            char ch = line.charAt(i);
            if (ch == '"') {
                if (quoted && i + 1 < line.length() && line.charAt(i + 1) == '"') { value.append('"'); i++; }
                else quoted = !quoted;
            } else if (ch == ',' && !quoted) { values.add(value.toString()); value.setLength(0); }
            else value.append(ch);
        }
        if (quoted) throw new IllegalArgumentException("Malformed CSV: unclosed quote");
        values.add(value.toString()); return values;
    }
}
