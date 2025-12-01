"""
Doctor API routes
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import get_jwt_identity
from models import db, Doctor, Appointment, Treatment, DoctorAvailability, Patient
from utils.decorators import doctor_required
from datetime import datetime, date, timedelta

doctor_bp = Blueprint('doctor', __name__)


@doctor_bp.route('/dashboard', methods=['GET'])
@doctor_required
def dashboard():
    """Doctor dashboard"""
    user_id = get_jwt_identity()
    doctor = Doctor.query.filter_by(user_id=user_id).first_or_404()
    
    # Get today's date
    today = date.today()
    week_end = today + timedelta(days=7)
    
    # Get upcoming appointments for today and next 7 days
    upcoming_appointments = Appointment.query.filter(
        Appointment.doctor_id == doctor.id,
        Appointment.status == 'Booked',
        Appointment.appointment_date >= today,
        Appointment.appointment_date <= week_end
    ).order_by(Appointment.appointment_date, Appointment.appointment_time).all()
    
    # Get all assigned patients (patients who have appointments with this doctor)
    assigned_patients = Patient.query.join(Appointment).filter(
        Appointment.doctor_id == doctor.id
    ).distinct().all()
    
    return jsonify({
        'doctor': doctor.to_dict(),
        'upcoming_appointments': [apt.to_dict() for apt in upcoming_appointments],
        'assigned_patients': [pat.to_dict() for pat in assigned_patients]
    }), 200


@doctor_bp.route('/appointments', methods=['GET'])
@doctor_required
def appointments():
    """Get all appointments for the doctor"""
    user_id = get_jwt_identity()
    doctor = Doctor.query.filter_by(user_id=user_id).first_or_404()
    
    status_filter = request.args.get('status', 'all')
    date_filter = request.args.get('date')
    
    query = Appointment.query.filter(Appointment.doctor_id == doctor.id)
    
    if status_filter != 'all':
        query = query.filter(Appointment.status == status_filter)
    
    if date_filter:
        try:
            filter_date = datetime.strptime(date_filter, '%Y-%m-%d').date()
            query = query.filter(Appointment.appointment_date == filter_date)
        except:
            pass
    
    appointments = query.order_by(Appointment.appointment_date.desc(), Appointment.appointment_time).all()
    
    return jsonify({
        'appointments': [apt.to_dict() for apt in appointments],
        'filters': {'status': status_filter, 'date': date_filter}
    }), 200


@doctor_bp.route('/appointments/<int:appointment_id>', methods=['GET'])
@doctor_required
def get_appointment(appointment_id):
    """Get appointment details"""
    user_id = get_jwt_identity()
    doctor = Doctor.query.filter_by(user_id=user_id).first_or_404()
    appointment = Appointment.query.get_or_404(appointment_id)
    
    # Verify appointment belongs to this doctor
    if appointment.doctor_id != doctor.id:
        return jsonify({'message': 'Access denied', 'error': 'forbidden'}), 403
    
    return jsonify({'appointment': appointment.to_dict()}), 200


@doctor_bp.route('/appointments/<int:appointment_id>', methods=['PUT'])
@doctor_required
def update_appointment(appointment_id):
    """Update appointment status and patient history"""
    user_id = get_jwt_identity()
    doctor = Doctor.query.filter_by(user_id=user_id).first_or_404()
    appointment = Appointment.query.get_or_404(appointment_id)
    
    # Verify appointment belongs to this doctor
    if appointment.doctor_id != doctor.id:
        return jsonify({'message': 'Access denied', 'error': 'forbidden'}), 403
    
    data = request.get_json()
    
    # Update appointment status
    new_status = data.get('status')
    if new_status in ['Booked', 'Completed', 'Cancelled']:
        appointment.status = new_status
        appointment.updated_at = datetime.utcnow()
    
    # If completed, create/update treatment record
    if new_status == 'Completed':
        diagnosis = data.get('diagnosis')
        if not diagnosis:
            return jsonify({'message': 'Diagnosis is required for completed appointments', 'error': 'validation_error'}), 400
        
        treatment = Treatment.query.filter_by(appointment_id=appointment.id).first()
        
        if treatment:
            # Update existing treatment
            treatment.visit_type = data.get('visit_type')
            treatment.tests_done = data.get('tests_done')
            treatment.diagnosis = diagnosis
            treatment.prescription = data.get('prescription')
            treatment.medicines = data.get('medicines')
            treatment.notes = data.get('notes')
            treatment.updated_at = datetime.utcnow()
        else:
            # Create new treatment
            treatment = Treatment(
                appointment_id=appointment.id,
                visit_type=data.get('visit_type'),
                tests_done=data.get('tests_done'),
                diagnosis=diagnosis,
                prescription=data.get('prescription'),
                medicines=data.get('medicines'),
                notes=data.get('notes')
            )
            db.session.add(treatment)
    
    try:
        db.session.commit()
        return jsonify({'message': 'Appointment updated successfully', 'appointment': appointment.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Failed to update appointment', 'error': 'update_failed', 'details': str(e)}), 500


@doctor_bp.route('/appointments/<int:appointment_id>/complete', methods=['POST'])
@doctor_required
def complete_appointment(appointment_id):
    """Mark appointment as completed"""
    user_id = get_jwt_identity()
    doctor = Doctor.query.filter_by(user_id=user_id).first_or_404()
    appointment = Appointment.query.get_or_404(appointment_id)
    
    if appointment.doctor_id != doctor.id:
        return jsonify({'message': 'Access denied', 'error': 'forbidden'}), 403
    
    appointment.status = 'Completed'
    appointment.updated_at = datetime.utcnow()
    
    try:
        db.session.commit()
        return jsonify({'message': 'Appointment marked as completed', 'appointment': appointment.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Failed to update appointment', 'error': 'update_failed', 'details': str(e)}), 500


@doctor_bp.route('/appointments/<int:appointment_id>/cancel', methods=['POST'])
@doctor_required
def cancel_appointment(appointment_id):
    """Cancel appointment"""
    user_id = get_jwt_identity()
    doctor = Doctor.query.filter_by(user_id=user_id).first_or_404()
    appointment = Appointment.query.get_or_404(appointment_id)
    
    if appointment.doctor_id != doctor.id:
        return jsonify({'message': 'Access denied', 'error': 'forbidden'}), 403
    
    appointment.status = 'Cancelled'
    appointment.updated_at = datetime.utcnow()
    
    try:
        db.session.commit()
        return jsonify({'message': 'Appointment cancelled', 'appointment': appointment.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Failed to cancel appointment', 'error': 'update_failed', 'details': str(e)}), 500


@doctor_bp.route('/patients/<int:patient_id>/history', methods=['GET'])
@doctor_required
def view_patient_history(patient_id):
    """View patient history"""
    user_id = get_jwt_identity()
    doctor = Doctor.query.filter_by(user_id=user_id).first_or_404()
    patient = Patient.query.get_or_404(patient_id)
    
    # Get all completed appointments with this patient
    appointments = Appointment.query.filter(
        Appointment.doctor_id == doctor.id,
        Appointment.patient_id == patient.id,
        Appointment.status == 'Completed'
    ).order_by(Appointment.appointment_date.desc()).all()
    
    return jsonify({
        'patient': patient.to_dict(),
        'doctor': doctor.to_dict(),
        'appointments': [apt.to_dict() for apt in appointments]
    }), 200


@doctor_bp.route('/availability', methods=['GET'])
@doctor_required
def get_availability():
    """Get doctor availability for next 7 days"""
    user_id = get_jwt_identity()
    doctor = Doctor.query.filter_by(user_id=user_id).first_or_404()
    
    # Get existing availability for next 7 days
    today = date.today()
    week_dates = [today + timedelta(days=i) for i in range(7)]
    
    availabilities = {}
    for d in week_dates:
        avail = DoctorAvailability.query.filter_by(
            doctor_id=doctor.id,
            date=d
        ).first()
        availabilities[d.isoformat()] = avail.to_dict() if avail else None
    
    return jsonify({
        'doctor_id': doctor.id,
        'availabilities': availabilities
    }), 200


@doctor_bp.route('/availability', methods=['POST'])
@doctor_required
def update_availability():
    """Update doctor availability for next 7 days"""
    user_id = get_jwt_identity()
    doctor = Doctor.query.filter_by(user_id=user_id).first_or_404()
    data = request.get_json()
    
    today = date.today()
    
    # Process availability for next 7 days
    for i in range(7):
        current_date = today + timedelta(days=i)
        date_str = current_date.isoformat()
        
        day_data = data.get(date_str, {})
        morning_start = day_data.get('morning_start')
        morning_end = day_data.get('morning_end')
        evening_start = day_data.get('evening_start')
        evening_end = day_data.get('evening_end')
        
        # Check if availability exists for this date
        availability = DoctorAvailability.query.filter_by(
            doctor_id=doctor.id,
            date=current_date
        ).first()
        
        if morning_start and morning_end:
            if availability:
                # Update existing
                availability.morning_start = datetime.strptime(morning_start, '%H:%M').time()
                availability.morning_end = datetime.strptime(morning_end, '%H:%M').time()
                if evening_start and evening_end:
                    availability.evening_start = datetime.strptime(evening_start, '%H:%M').time()
                    availability.evening_end = datetime.strptime(evening_end, '%H:%M').time()
                else:
                    availability.evening_start = None
                    availability.evening_end = None
            else:
                # Create new
                availability = DoctorAvailability(
                    doctor_id=doctor.id,
                    date=current_date,
                    morning_start=datetime.strptime(morning_start, '%H:%M').time(),
                    morning_end=datetime.strptime(morning_end, '%H:%M').time()
                )
                if evening_start and evening_end:
                    availability.evening_start = datetime.strptime(evening_start, '%H:%M').time()
                    availability.evening_end = datetime.strptime(evening_end, '%H:%M').time()
                
                db.session.add(availability)
    
    try:
        db.session.commit()
        return jsonify({'message': 'Availability updated successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Failed to update availability', 'error': 'update_failed', 'details': str(e)}), 500
