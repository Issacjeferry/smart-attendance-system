package com.smartattendance.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

public final class BulkUserImportDTOs {
    private BulkUserImportDTOs() {}

    @Data
    @AllArgsConstructor
    public static class RowResult {
        private int row;
        private String email;
        private boolean success;
        private String message;
    }

    @Data
    @AllArgsConstructor
    public static class ImportResult {
        private int totalRows;
        private int created;
        private int failed;
        private List<RowResult> results;
    }
}
