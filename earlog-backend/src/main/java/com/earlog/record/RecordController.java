package com.earlog.record;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/records")
public class RecordController {

    private final RecordService recordService;

    public RecordController(RecordService recordService) {
        this.recordService = recordService;
    }

    @GetMapping
    public List<RecordResponse> getAll(@AuthenticationPrincipal Long userId) {
        return recordService.getAll(userId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RecordResponse create(@AuthenticationPrincipal Long userId, @Valid @RequestBody RecordRequest request) {
        return recordService.create(userId, request);
    }

    @PutMapping("/{id}")
    public RecordResponse update(@AuthenticationPrincipal Long userId, @PathVariable Long id,
                                 @Valid @RequestBody RecordRequest request) {
        return recordService.update(userId, id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        recordService.delete(userId, id);
    }
}
