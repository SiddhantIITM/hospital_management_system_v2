"""
Custom decorators for role-based access control using JWT
"""
from functools import wraps
from flask import jsonify
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from models import User

def admin_required(f):
    """Decorator to require admin role"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        verify_jwt_in_request()
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user or user.role != 'admin' or user.is_blacklisted or not user.is_active:
            return jsonify({'message': 'Access denied. Admin privileges required.', 'error': 'forbidden'}), 403
        return f(*args, **kwargs)
    return decorated_function


def doctor_required(f):
    """Decorator to require doctor role"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        verify_jwt_in_request()
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user or user.role != 'doctor' or user.is_blacklisted or not user.is_active:
            return jsonify({'message': 'Access denied. Doctor privileges required.', 'error': 'forbidden'}), 403
        return f(*args, **kwargs)
    return decorated_function


def patient_required(f):
    """Decorator to require patient role"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        verify_jwt_in_request()
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user or user.role != 'patient' or user.is_blacklisted or not user.is_active:
            return jsonify({'message': 'Access denied. Patient privileges required.', 'error': 'forbidden'}), 403
        return f(*args, **kwargs)
    return decorated_function
