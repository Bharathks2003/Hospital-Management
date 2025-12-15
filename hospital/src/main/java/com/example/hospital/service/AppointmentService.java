package com.example.hospital.service;

import com.example.hospital.entity.Appointment;
import com.example.hospital.entity.Doctor;
import com.example.hospital.entity.Patient;
import com.example.hospital.repository.AppointmentRepository;
import com.example.hospital.repository.DoctorRepository;
import com.example.hospital.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;

    public AppointmentService(AppointmentRepository appointmentRepository,
                              PatientRepository patientRepository,
                              DoctorRepository doctorRepository) {
        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
    }

    public List<Appointment> getAllAppointments() {
        return appointmentRepository.findAll();
    }

    public Optional<Appointment> getAppointmentById(Long id) {
        return appointmentRepository.findById(id);
    }

    @Transactional
    public Appointment createAppointment(Appointment appointment) {
        // fetch full patient and doctor from DB
        Patient patient = patientRepository.findById(appointment.getPatient().getId())
                .orElseThrow(() -> new IllegalArgumentException("Patient not found with id: " + appointment.getPatient().getId()));

        Doctor doctor = doctorRepository.findById(appointment.getDoctor().getId())
                .orElseThrow(() -> new IllegalArgumentException("Doctor not found with id: " + appointment.getDoctor().getId()));

        // check conflicts
        LocalDateTime dt = appointment.getAppointmentDateTime();
        if (!appointmentRepository.findByDoctorIdAndAppointmentDateTime(doctor.getId(), dt).isEmpty()) {
            throw new IllegalStateException("Doctor is not available at this time.");
        }
        if (!appointmentRepository.findByPatientIdAndAppointmentDateTime(patient.getId(), dt).isEmpty()) {
            throw new IllegalStateException("Patient already has an appointment at this time.");
        }

        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setStatus(appointment.getStatus() != null ? appointment.getStatus() : "Scheduled");

        return appointmentRepository.save(appointment);
    }

    @Transactional
    public Appointment updateAppointment(Long id, Appointment appointment) {
        Appointment existing = appointmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found with id: " + id));

        // fetch full patient and doctor
        Patient patient = patientRepository.findById(appointment.getPatient().getId())
                .orElseThrow(() -> new IllegalArgumentException("Patient not found with id: " + appointment.getPatient().getId()));

        Doctor doctor = doctorRepository.findById(appointment.getDoctor().getId())
                .orElseThrow(() -> new IllegalArgumentException("Doctor not found with id: " + appointment.getDoctor().getId()));

        LocalDateTime dt = appointment.getAppointmentDateTime();

        // check conflicts excluding current appointment
        boolean doctorConflict = appointmentRepository
                .findByDoctorIdAndAppointmentDateTime(doctor.getId(), dt)
                .stream().anyMatch(a -> !a.getId().equals(id));

        if (doctorConflict)
            throw new IllegalStateException("Doctor is not available at this time.");

        boolean patientConflict = appointmentRepository
                .findByPatientIdAndAppointmentDateTime(patient.getId(), dt)
                .stream().anyMatch(a -> !a.getId().equals(id));

        if (patientConflict)
            throw new IllegalStateException("Patient already has an appointment at this time.");

        existing.setPatient(patient);
        existing.setDoctor(doctor);
        existing.setAppointmentDateTime(dt);
        existing.setStatus(appointment.getStatus() != null ? appointment.getStatus() : "Scheduled");

        return appointmentRepository.save(existing);
    }

    public void deleteAppointment(Long id) {
        appointmentRepository.deleteById(id);
    }
}
