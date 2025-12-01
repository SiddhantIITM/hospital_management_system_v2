"""
Authentication API routes
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from models import db, User, Patient
from datetime import datetime

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/login', methods=['POST'])
def login():
    """User login - returns JWT token"""
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'message': 'Username and password are required', 'error': 'validation_error'}), 400
    
    user = User.query.filter_by(username=username).first()
    
    if user and user.check_password(password):
        if user.is_blacklisted:
            return jsonify({'message': 'Your account has been blacklisted. Please contact administrator.', 'error': 'account_blacklisted'}), 403
        
        if not user.is_active:
            return jsonify({'message': 'Your account is inactive. Please contact administrator.', 'error': 'account_inactive'}), 403
        
        # Create access token
        access_token = create_access_token(identity=user.id, additional_claims={'role': user.role})
        
        # Get user profile data
        user_data = user.to_dict()
        if user.role == 'patient' and user.patient_profile:
            user_data['patient_profile'] = user.patient_profile.to_dict()
        elif user.role == 'doctor' and user.doctor_profile:
            user_data['doctor_profile'] = user.doctor_profile.to_dict()
        
        return jsonify({
            'message': 'Login successful',
            'access_token': access_token,
            'user': user_data
        }), 200
    else:
        return jsonify({'message': 'Invalid username or password', 'error': 'invalid_credentials'}), 401


@auth_bp.route('/register', methods=['POST'])
def register():
    """Patient registration (only patients can register)"""
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    email = data.get('email')
    fullname = data.get('fullname')
    
    # Validation
    if not all([username, password, email, fullname]):
        return jsonify({'message': 'All fields are required', 'error': 'validation_error'}), 400
    
    # Check if username already exists
    if User.query.filter_by(username=username).first():
        return jsonify({'message': 'Username already exists. Please choose another.', 'error': 'username_exists'}), 400
    
    # Check if email already exists
    if User.query.filter_by(email=email).first():
        return jsonify({'message': 'Email already registered. Please use another email.', 'error': 'email_exists'}), 400
    
    # Parse date_of_birth if provided
    date_of_birth = None
    if data.get('date_of_birth'):
        try:
            date_of_birth = datetime.strptime(data.get('date_of_birth'), '%Y-%m-%d').date()
        except ValueError:
            pass  # Invalid date format, keep as None
    
    # Create user
    user = User(
        username=username,
        email=email,
        role='patient'
    )
    user.set_password(password)
    
    # Create patient profile
    patient = Patient(
        user=user,
        fullname=fullname,
        contact_number=data.get('contact_number'),
        date_of_birth=date_of_birth,
        gender=data.get('gender'),
        address=data.get('address')
    )
    
    try:
        db.session.add(user)
        db.session.add(patient)
        db.session.commit()
        
        # Create access token for auto-login
        access_token = create_access_token(identity=user.id, additional_claims={'role': user.role})
        user_data = user.to_dict()
        user_data['patient_profile'] = patient.to_dict()
        
        return jsonify({
            'message': 'Registration successful',
            'access_token': access_token,
            'user': user_data
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Registration failed. Please try again.', 'error': 'registration_failed', 'details': str(e)}), 500


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    """Get current authenticated user"""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'message': 'User not found', 'error': 'not_found'}), 404
    
    user_data = user.to_dict()
    if user.role == 'patient' and user.patient_profile:
        user_data['patient_profile'] = user.patient_profile.to_dict()
    elif user.role == 'doctor' and user.doctor_profile:
        user_data['doctor_profile'] = user.doctor_profile.to_dict()
    
    return jsonify({'user': user_data}), 200
