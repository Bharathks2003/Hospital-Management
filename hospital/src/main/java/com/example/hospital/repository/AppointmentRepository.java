package com.example.hospital.repository;

import com.example.hospital.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    // find appointments for a doctor exactly at a datetime
    List<Appointment> findByDoctorIdAndAppointmentDateTime(Long doctorId, LocalDateTime appointmentDateTime);

    // find appointments for a patient exactly at a datetime
    List<Appointment> findByPatientIdAndAppointmentDateTime(Long patientId, LocalDateTime appointmentDateTime);

    // optionally find overlapping appointments if you later add duration:
    @Query("select a from Appointment a where a.doctor.id = :doctorId and a.appointmentDateTime between :start and :end")
    List<Appointment> findDoctorAppointmentsBetween(@Param("doctorId") Long doctorId,
                                                    @Param("start") LocalDateTime start,
                                                    @Param("end") LocalDateTime end);
}
