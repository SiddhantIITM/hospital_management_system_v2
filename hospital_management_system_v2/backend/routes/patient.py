"""
Patient API routes
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import get_jwt_identity
from models import db, Patient, Doctor, Appointment, Treatment, Department, DoctorAvailability
from utils.decorators import patient_required
from datetime import datetime, date, timedelta
from sqlalchemy import or_
# tasks will be imported inside functions to avoid circular imports

patient_bp = Blueprint('patient', __name__)


@patient_bp.route('/dashboard', methods=['GET'])
@patient_required
def dashboard():
    """Patient dashboard"""
    user_id = get_jwt_identity()
    patient = Patient.query.filter_by(user_id=user_id).first_or_404()
    
    # Get all departments
    departments = Department.query.all()
    
    # Get upcoming appointments
    upcoming_appointments = Appointment.query.filter(
        Appointment.patient_id == patient.id,
        Appointment.status == 'Booked',
        Appointment.appointment_date >= date.today()
    ).order_by(Appointment.appointment_date, Appointment.appointment_time).all()
    
    return jsonify({
        'patient': patient.to_dict(),
        'departments': [dept.to_dict() for dept in departments],
        'upcoming_appointments': [apt.to_dict() for apt in upcoming_appointments]
    }), 200


@patient_bp.route('/departments', methods=['GET'])
@patient_required
def departments():
    """Get all departments"""
    departments = Department.query.all()
    return jsonify({'departments': [dept.to_dict() for dept in departments]}), 200


@patient_bp.route('/departments/<int:department_id>', methods=['GET'])
@patient_required
def department_details(department_id):
    """Get department details and doctors"""
    department = Department.query.get_or_404(department_id)
    doctors = Doctor.query.filter_by(
        department_id=department_id,
        is_active=True
    ).all()
    
    return jsonify({
        'department': department.to_dict(),
        'doctors': [doc.to_dict() for doc in doctors]
    }), 200


@patient_bp.route('/doctors/<int:doctor_id>', methods=['GET'])
@patient_required
def doctor_details(doctor_id):
    """Get doctor details"""
    doctor = Doctor.query.get_or_404(doctor_id)
    
    if not doctor.is_active:
        return jsonify({'message': 'Doctor not available', 'error': 'not_available'}), 404
    
    return jsonify({'doctor': doctor.to_dict()}), 200


@patient_bp.route('/doctors/<int:doctor_id>/availability', methods=['GET'])
@patient_required
def doctor_availability(doctor_id):
    """Get doctor availability and booked slots"""
    doctor = Doctor.query.get_or_404(doctor_id)
    user_id = get_jwt_identity()
    patient = Patient.query.filter_by(user_id=user_id).first_or_404()
    
    if not doctor.is_active:
        return jsonify({'message': 'Doctor not available', 'error': 'not_available'}), 404
    
    # Get availability for next 7 days
    today = date.today()
    week_dates = [today + timedelta(days=i) for i in range(7)]
    
    availabilities = {}
    for d in week_dates:
        avail = DoctorAvailability.query.filter_by(
            doctor_id=doctor.id,
            date=d
        ).first()
        availabilities[d.isoformat()] = avail.to_dict() if avail else None
    
    # Get booked slots for this doctor
    booked_slots = {}
    appointments = Appointment.query.filter(
        Appointment.doctor_id == doctor.id,
        Appointment.status == 'Booked',
        Appointment.appointment_date >= today,
        Appointment.appointment_date <= week_dates[-1]
    ).all()
    
    for apt in appointments:
        date_key = apt.appointment_date.isoformat()
        if date_key not in booked_slots:
            booked_slots[date_key] = []
        booked_slots[date_key].append(apt.appointment_time.strftime('%H:%M'))
    
    return jsonify({
        'doctor': doctor.to_dict(),
        'patient': patient.to_dict(),
        'availabilities': availabilities,
        'booked_slots': booked_slots
    }), 200


@patient_bp.route('/appointments', methods=['POST'])
@patient_required
def book_appointment():
    """Book an appointment"""
    user_id = get_jwt_identity()
    patient = Patient.query.filter_by(user_id=user_id).first_or_404()
    data = request.get_json()
    
    doctor_id = data.get('doctor_id')
    appointment_date = data.get('appointment_date')
    appointment_time = data.get('appointment_time')
    visit_type = data.get('visit_type', 'In-person')
    
    if not all([doctor_id, appointment_date, appointment_time]):
        return jsonify({'message': 'Please provide all required information', 'error': 'validation_error'}), 400
    
    doctor = Doctor.query.get_or_404(doctor_id)
    
    if not doctor.is_active:
        return jsonify({'message': 'Doctor is not available', 'error': 'not_available'}), 404
    
    try:
        # Parse date and time
        apt_date = datetime.strptime(appointment_date, '%Y-%m-%d').date()
        apt_time = datetime.strptime(appointment_time, '%H:%M').time()
        
        # Check if slot is already booked
        existing = Appointment.query.filter_by(
            doctor_id=doctor_id,
            appointment_date=apt_date,
            appointment_time=apt_time,
            status='Booked'
        ).first()
        
        if existing:
            return jsonify({'message': 'This time slot is already booked. Please choose another.', 'error': 'slot_booked'}), 400
        
        # Check if date is in the past
        if apt_date < date.today():
            return jsonify({'message': 'Cannot book appointments in the past', 'error': 'invalid_date'}), 400
        
        # Create appointment
        appointment = Appointment(
            patient_id=patient.id,
            doctor_id=doctor_id,
            appointment_date=apt_date,
            appointment_time=apt_time,
            visit_type=visit_type,
            status='Booked'
        )
        
        db.session.add(appointment)
        db.session.commit()
        return jsonify({'message': 'Appointment booked successfully', 'appointment': appointment.to_dict()}), 201
        
    except ValueError as e:
        return jsonify({'message': 'Invalid date or time format', 'error': 'invalid_format', 'details': str(e)}), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Failed to book appointment', 'error': 'booking_failed', 'details': str(e)}), 500


@patient_bp.route('/appointments', methods=['GET'])
@patient_required
def appointments():
    """Get all appointments for the patient"""
    user_id = get_jwt_identity()
    patient = Patient.query.filter_by(user_id=user_id).first_or_404()
    
    status_filter = request.args.get('status', 'all')
    
    query = Appointment.query.filter(Appointment.patient_id == patient.id)
    
    if status_filter != 'all':
        query = query.filter(Appointment.status == status_filter)
    
    appointments = query.order_by(Appointment.appointment_date.desc(), Appointment.appointment_time).all()
    
    return jsonify({
        'appointments': [apt.to_dict() for apt in appointments],
        'filters': {'status': status_filter}
    }), 200


@patient_bp.route('/appointments/<int:appointment_id>/cancel', methods=['POST'])
@patient_required
def cancel_appointment(appointment_id):
    """Cancel appointment"""
    user_id = get_jwt_identity()
    patient = Patient.query.filter_by(user_id=user_id).first_or_404()
    appointment = Appointment.query.get_or_404(appointment_id)
    
    if appointment.patient_id != patient.id:
        return jsonify({'message': 'Access denied', 'error': 'forbidden'}), 403
    
    if appointment.status != 'Booked':
        return jsonify({'message': 'Only booked appointments can be cancelled', 'error': 'invalid_status'}), 400
    
    appointment.status = 'Cancelled'
    appointment.updated_at = datetime.utcnow()
    
    try:
        db.session.commit()
        return jsonify({'message': 'Appointment cancelled successfully', 'appointment': appointment.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Failed to cancel appointment', 'error': 'cancel_failed', 'details': str(e)}), 500


@patient_bp.route('/history', methods=['GET'])
@patient_required
def history():
    """Get patient treatment history"""
    user_id = get_jwt_identity()
    patient = Patient.query.filter_by(user_id=user_id).first_or_404()
    
    # Get all completed appointments
    appointments = Appointment.query.filter(
        Appointment.patient_id == patient.id,
        Appointment.status == 'Completed'
    ).order_by(Appointment.appointment_date.desc()).all()
    
    return jsonify({
        'patient': patient.to_dict(),
        'appointments': [apt.to_dict() for apt in appointments]
    }), 200


@patient_bp.route('/profile', methods=['GET'])
@patient_required
def get_profile():
    """Get patient profile"""
    user_id = get_jwt_identity()
    patient = Patient.query.filter_by(user_id=user_id).first_or_404()
    return jsonify({'patient': patient.to_dict(), 'user': patient.user.to_dict()}), 200


@patient_bp.route('/profile', methods=['PUT'])
@patient_required
def update_profile():
    """Update patient profile"""
    user_id = get_jwt_identity()
    patient = Patient.query.filter_by(user_id=user_id).first_or_404()
    data = request.get_json()
    
    patient.fullname = data.get('fullname', patient.fullname)
    patient.contact_number = data.get('contact_number', patient.contact_number)
    
    if data.get('date_of_birth'):
        try:
            patient.date_of_birth = datetime.strptime(data.get('date_of_birth'), '%Y-%m-%d').date()
        except:
            pass
    
    patient.gender = data.get('gender', patient.gender)
    patient.address = data.get('address', patient.address)
    patient.emergency_contact = data.get('emergency_contact', patient.emergency_contact)
    patient.emergency_phone = data.get('emergency_phone', patient.emergency_phone)
    
    # Update user details
    if data.get('email'):
        patient.user.email = data.get('email')
    if data.get('password'):
        patient.user.set_password(data.get('password'))
    
    try:
        db.session.commit()
        return jsonify({'message': 'Profile updated successfully', 'patient': patient.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Failed to update profile', 'error': 'update_failed', 'details': str(e)}), 500


@patient_bp.route('/search', methods=['GET'])
@patient_required
def search():
    """Search for doctors or departments"""
    query = request.args.get('q', '').strip()
    search_type = request.args.get('type', 'all')  # 'all', 'doctor', 'department'
    
    results = {
        'doctors': [],
        'departments': []
    }
    
    if query:
        if search_type in ['all', 'doctor']:
            doctors = Doctor.query.filter(
                or_(
                    Doctor.fullname.ilike(f'%{query}%'),
                    Doctor.specialization.ilike(f'%{query}%')
                )
            ).filter_by(is_active=True).all()
            results['doctors'] = [doc.to_dict() for doc in doctors]
        
        if search_type in ['all', 'department']:
            departments = Department.query.filter(
                Department.name.ilike(f'%{query}%')
            ).all()
            results['departments'] = [dept.to_dict() for dept in departments]
    
    return jsonify({'results': results, 'query': query, 'search_type': search_type}), 200


@patient_bp.route('/export-csv', methods=['POST'])
@patient_required
def export_csv():
    """Export treatment history as CSV (direct download)"""
    from flask import Response
    import csv
    import io
    
    user_id = get_jwt_identity()
    patient = Patient.query.filter_by(user_id=user_id).first_or_404()
    
    # Get all completed appointments with treatments
    appointments = Appointment.query.filter(
        Appointment.patient_id == patient.id,
        Appointment.status == 'Completed'
    ).order_by(Appointment.appointment_date).all()
    
    # Create CSV in memory
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Write header
    writer.writerow([
        'User ID', 'Username', 'Consulting Doctor', 'Appointment Date',
        'Diagnosis', 'Treatment', 'Next Visit Suggested', 'Medicines', 'Notes'
    ])
    
    # Write data
    for appointment in appointments:
        treatment = appointment.treatment
        doctor = appointment.doctor
        
        writer.writerow([
            patient.user_id,
            patient.user.username,
            doctor.fullname if doctor else 'N/A',
            appointment.appointment_date.strftime('%Y-%m-%d'),
            treatment.diagnosis if treatment else 'N/A',
            treatment.prescription if treatment and treatment.prescription else 'N/A',
            treatment.notes if treatment and 'next visit' in (treatment.notes or '').lower() else 'N/A',
            treatment.medicines if treatment and treatment.medicines else 'N/A',
            treatment.notes if treatment else 'N/A'
        ])
    
    csv_content = output.getvalue()
    output.close()
    
    # Create response with CSV content
    filename = f"treatment_history_{patient.id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
    
    response = Response(
        csv_content,
        mimetype='text/csv',
        headers={
            'Content-Disposition': f'attachment; filename={filename}',
            'Content-Type': 'text/csv; charset=utf-8'
        }
    )
    
    return response


@patient_bp.route('/export-csv/status/<task_id>', methods=['GET'])
@patient_required
def export_csv_status(task_id):
    """Check CSV export status"""
    from celery_app import celery
    from celery.result import AsyncResult
    
    task = AsyncResult(task_id, app=celery)
    
    if task.state == 'PENDING':
        response = {'state': task.state, 'status': 'Waiting to start'}
    elif task.state == 'PROGRESS':
        response = {'state': task.state, 'status': 'Processing', 'progress': task.info}
    elif task.state == 'SUCCESS':
        response = {
            'state': task.state,
            'status': 'Completed',
            'result': task.result
        }
    else:
        response = {'state': task.state, 'status': 'Failed', 'error': str(task.info)}
    
    return jsonify(response), 200
