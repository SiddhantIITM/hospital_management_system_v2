"""
Admin API routes
"""
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import get_jwt_identity
from models import db, User, Doctor, Patient, Appointment, Department, Treatment
from utils.decorators import admin_required
from datetime import datetime, date, timedelta
from sqlalchemy import or_, func

admin_bp = Blueprint('admin', __name__)


@admin_bp.route('/dashboard', methods=['GET'])
@admin_required
def dashboard():
    """Admin dashboard statistics"""
    # Get statistics with caching
    cache = current_app.cache
    cache_key = 'admin_dashboard_stats'
    stats = cache.get(cache_key)
    
    if not stats:
        total_doctors = Doctor.query.filter_by(is_active=True).count()
        total_patients = Patient.query.join(User).filter(User.is_blacklisted == False).count()
        total_appointments = Appointment.query.count()
        upcoming_appointments = Appointment.query.filter(
            Appointment.status == 'Booked',
            Appointment.appointment_date >= date.today()
        ).count()
        
        stats = {
            'total_doctors': total_doctors,
            'total_patients': total_patients,
            'total_appointments': total_appointments,
            'upcoming_appointments': upcoming_appointments
        }
        cache.set(cache_key, stats, timeout=300)  # Cache for 5 minutes
    
    # Get recent appointments
    recent_appointments = Appointment.query.filter(
        Appointment.appointment_date >= date.today()
    ).order_by(Appointment.appointment_date, Appointment.appointment_time).limit(10).all()
    
    # Get registered doctors
    doctors = Doctor.query.filter_by(is_active=True).limit(10).all()
    
    # Get registered patients
    patients = Patient.query.join(User).filter(User.is_blacklisted == False).limit(10).all()
    
    return jsonify({
        'stats': stats,
        'recent_appointments': [apt.to_dict() for apt in recent_appointments],
        'doctors': [doc.to_dict() for doc in doctors],
        'patients': [pat.to_dict() for pat in patients]
    }), 200


@admin_bp.route('/doctors', methods=['GET'])
@admin_required
def doctors():
    """Get all doctors"""
    doctors = Doctor.query.filter_by(is_active=True).all()
    return jsonify({'doctors': [doc.to_dict() for doc in doctors]}), 200


@admin_bp.route('/doctors', methods=['POST'])
@admin_required
def create_doctor():
    """Create a new doctor"""
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    email = data.get('email')
    fullname = data.get('fullname')
    
    if not all([username, password, email, fullname]):
        return jsonify({'message': 'Username, password, email, and fullname are required', 'error': 'validation_error'}), 400
    
    # Check if username exists
    if User.query.filter_by(username=username).first():
        return jsonify({'message': 'Username already exists', 'error': 'username_exists'}), 400
    
    # Check if email exists
    if User.query.filter_by(email=email).first():
        return jsonify({'message': 'Email already registered', 'error': 'email_exists'}), 400
    
    # Create user
    user = User(username=username, email=email, role='doctor')
    user.set_password(password)
    
    # Create doctor profile
    doctor = Doctor(
        user=user,
        fullname=fullname,
        specialization=data.get('specialization'),
        department_id=int(data.get('department_id')) if data.get('department_id') else None,
        experience_years=int(data.get('experience_years', 0)),
        qualifications=data.get('qualifications'),
        bio=data.get('bio'),
        contact_number=data.get('contact_number')
    )
    
    try:
        db.session.add(user)
        db.session.add(doctor)
        db.session.commit()
        current_app.cache.delete('admin_dashboard_stats')  # Invalidate cache
        return jsonify({'message': 'Doctor created successfully', 'doctor': doctor.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Failed to create doctor', 'error': 'creation_failed', 'details': str(e)}), 500


@admin_bp.route('/doctors/<int:doctor_id>', methods=['GET'])
@admin_required
def get_doctor(doctor_id):
    """Get doctor details"""
    doctor = Doctor.query.get_or_404(doctor_id)
    return jsonify({'doctor': doctor.to_dict()}), 200


@admin_bp.route('/doctors/<int:doctor_id>', methods=['PUT'])
@admin_required
def update_doctor(doctor_id):
    """Update doctor details"""
    doctor = Doctor.query.get_or_404(doctor_id)
    data = request.get_json()
    
    doctor.fullname = data.get('fullname', doctor.fullname)
    doctor.specialization = data.get('specialization', doctor.specialization)
    doctor.department_id = int(data.get('department_id')) if data.get('department_id') else doctor.department_id
    doctor.experience_years = int(data.get('experience_years', doctor.experience_years))
    doctor.qualifications = data.get('qualifications', doctor.qualifications)
    doctor.bio = data.get('bio', doctor.bio)
    doctor.contact_number = data.get('contact_number', doctor.contact_number)
    
    # Update user details
    if data.get('email'):
        doctor.user.email = data.get('email')
    if data.get('password'):
        doctor.user.set_password(data.get('password'))
    
    try:
        db.session.commit()
        current_app.cache.delete('admin_dashboard_stats')
        return jsonify({'message': 'Doctor updated successfully', 'doctor': doctor.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Failed to update doctor', 'error': 'update_failed', 'details': str(e)}), 500


@admin_bp.route('/doctors/<int:doctor_id>', methods=['DELETE'])
@admin_required
def delete_doctor(doctor_id):
    """Delete doctor (soft delete)"""
    doctor = Doctor.query.get_or_404(doctor_id)
    try:
        doctor.is_active = False
        doctor.user.is_active = False
        db.session.commit()
        current_app.cache.delete('admin_dashboard_stats')
        return jsonify({'message': 'Doctor deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Failed to delete doctor', 'error': 'delete_failed', 'details': str(e)}), 500


@admin_bp.route('/doctors/<int:doctor_id>/blacklist', methods=['POST'])
@admin_required
def blacklist_doctor(doctor_id):
    """Blacklist/unblacklist doctor"""
    doctor = Doctor.query.get_or_404(doctor_id)
    data = request.get_json()
    blacklist = data.get('blacklist', True)
    
    doctor.user.is_blacklisted = blacklist
    try:
        db.session.commit()
        action = 'blacklisted' if blacklist else 'unblacklisted'
        return jsonify({'message': f'Doctor {action} successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Failed to update doctor status', 'error': 'update_failed', 'details': str(e)}), 500


@admin_bp.route('/patients', methods=['GET'])
@admin_required
def patients():
    """Get all patients"""
    patients = Patient.query.join(User).filter(User.is_blacklisted == False).all()
    return jsonify({'patients': [pat.to_dict() for pat in patients]}), 200


@admin_bp.route('/patients/<int:patient_id>', methods=['GET'])
@admin_required
def get_patient(patient_id):
    """Get patient details"""
    patient = Patient.query.get_or_404(patient_id)
    return jsonify({'patient': patient.to_dict()}), 200


@admin_bp.route('/patients/<int:patient_id>', methods=['PUT'])
@admin_required
def update_patient(patient_id):
    """Update patient details"""
    patient = Patient.query.get_or_404(patient_id)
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
        return jsonify({'message': 'Patient updated successfully', 'patient': patient.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Failed to update patient', 'error': 'update_failed', 'details': str(e)}), 500


@admin_bp.route('/patients/<int:patient_id>', methods=['DELETE'])
@admin_required
def delete_patient(patient_id):
    """Delete patient (soft delete)"""
    patient = Patient.query.get_or_404(patient_id)
    try:
        patient.user.is_active = False
        db.session.commit()
        current_app.cache.delete('admin_dashboard_stats')
        return jsonify({'message': 'Patient deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Failed to delete patient', 'error': 'delete_failed', 'details': str(e)}), 500


@admin_bp.route('/patients/<int:patient_id>/blacklist', methods=['POST'])
@admin_required
def blacklist_patient(patient_id):
    """Blacklist/unblacklist patient"""
    patient = Patient.query.get_or_404(patient_id)
    data = request.get_json()
    blacklist = data.get('blacklist', True)
    
    patient.user.is_blacklisted = blacklist
    try:
        db.session.commit()
        action = 'blacklisted' if blacklist else 'unblacklisted'
        return jsonify({'message': f'Patient {action} successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Failed to update patient status', 'error': 'update_failed', 'details': str(e)}), 500


@admin_bp.route('/appointments', methods=['GET'])
@admin_required
def appointments():
    """Get all appointments with optional filters"""
    status_filter = request.args.get('status', 'all')
    date_filter = request.args.get('date')
    
    query = Appointment.query
    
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


@admin_bp.route('/appointments/<int:appointment_id>', methods=['GET'])
@admin_required
def view_appointment(appointment_id):
    """Get appointment details and patient history"""
    appointment = Appointment.query.get_or_404(appointment_id)
    
    # Get all appointments for this patient with this doctor
    patient_history = Appointment.query.filter(
        Appointment.patient_id == appointment.patient_id,
        Appointment.doctor_id == appointment.doctor_id,
        Appointment.status == 'Completed'
    ).order_by(Appointment.appointment_date.desc()).all()
    
    return jsonify({
        'appointment': appointment.to_dict(),
        'patient_history': [apt.to_dict() for apt in patient_history]
    }), 200


@admin_bp.route('/search', methods=['GET'])
@admin_required
def search():
    """Search for doctors, patients, or departments"""
    query = request.args.get('q', '').strip()
    search_type = request.args.get('type', 'all')  # 'all', 'doctor', 'patient', 'department'
    
    results = {
        'doctors': [],
        'patients': [],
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
        
        if search_type in ['all', 'patient']:
            patients = Patient.query.join(User).filter(
                or_(
                    Patient.fullname.ilike(f'%{query}%'),
                    Patient.contact_number.ilike(f'%{query}%'),
                    User.email.ilike(f'%{query}%')
                )
            ).filter(User.is_blacklisted == False).all()
            results['patients'] = [pat.to_dict() for pat in patients]
        
        if search_type in ['all', 'department']:
            departments = Department.query.filter(
                Department.name.ilike(f'%{query}%')
            ).all()
            results['departments'] = [dept.to_dict() for dept in departments]
    
    return jsonify({'results': results, 'query': query, 'search_type': search_type}), 200


@admin_bp.route('/departments', methods=['GET'])
@admin_required
def departments():
    """Get all departments"""
    departments = Department.query.all()
    return jsonify({'departments': [dept.to_dict() for dept in departments]}), 200
