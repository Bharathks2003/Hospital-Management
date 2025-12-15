package com.example.hospital.controller;

import com.example.hospital.dto.AppointmentRequest;
import com.example.hospital.entity.Appointment;
import com.example.hospital.entity.Doctor;
import com.example.hospital.entity.Patient;
import com.example.hospital.service.AppointmentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.List;

@RestController
@RequestMapping("/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @GetMapping
    public List<Appointment> all() {
        return appointmentService.getAllAppointments();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Appointment> getById(@PathVariable Long id) {
        return appointmentService.getAppointmentById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody AppointmentRequest req) {
        try {
            Appointment appointment = mapRequestToAppointment(req);
            Appointment saved = appointmentService.createAppointment(appointment);
            return ResponseEntity.created(URI.create("/appointments/" + saved.getId())).body(saved);
        } catch (IllegalArgumentException | IllegalStateException | DateTimeParseException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody AppointmentRequest req) {
        try {
            Appointment appointment = mapRequestToAppointment(req);
            Appointment updated = appointmentService.updateAppointment(id, appointment);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException | IllegalStateException | DateTimeParseException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        appointmentService.deleteAppointment(id);
        return ResponseEntity.noContent().build();
    }

    // ===== HELPER =====
    private Appointment mapRequestToAppointment(AppointmentRequest req) {
        Appointment appointment = new Appointment();

        // parse LocalDateTime from string if needed
        LocalDateTime dt = req.getAppointmentDateTime();
        if (dt == null) throw new IllegalArgumentException("appointmentDateTime is required");
        appointment.setAppointmentDateTime(dt);

        Patient patient = new Patient();
        patient.setId(req.getPatientId());
        appointment.setPatient(patient);

        Doctor doctor = new Doctor();
        doctor.setId(req.getDoctorId());
        appointment.setDoctor(doctor);

        appointment.setStatus(req.getStatus() != null ? req.getStatus() : "Scheduled");

        return appointment;
    }
}
