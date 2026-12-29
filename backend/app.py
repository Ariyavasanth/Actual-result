# Force reload - 2026-10-29 16:44
from functools import wraps
from flask import Blueprint, Flask, request, jsonify, Response, g
from flask_cors import CORS
from auth.auth import JWTValidator, get_user_country_details, get_user_profile_payload
from configparser import ConfigParser
from werkzeug.datastructures import ImmutableMultiDict
from werkzeug.exceptions import HTTPException

from others.institute import (
    insert_institute, get_institute_details, get_institute_list, get_campus_list,
    delete_institute, manage_institute, update_institute, update_institute_credits,
    add_or_deduct_institute_credits, get_institute_credit_transactions
)
from others.ai_credits import (
    get_ai_credits_summary_api,
    get_ai_feature_breakdown_api,
    get_ai_analytics_api,
    get_all_institutes_overview_api,
    get_test_ai_usage_api,
    get_qa_ai_usage_api,
    get_ai_date_wise_report_api,
    get_pricing_monitoring_status_api,
    get_pricing_versions_api,
    trigger_pricing_sync_api,
    approve_pricing_version_api,
    reject_pricing_version_api,
)
from others.users import insert_user, get_user_page_access, get_user_details, get_user_list, get_user_limit, user_bulk_upload, update_user_details, delete_user
from others.exams import add_exam, autosave_exam_answers, get_active_exam_status, get_exam_details, get_exam_list, launch_exam_details, submit_exam_answers,get_user_exam_details
from others.examschedule import add_exam_schedule, get_exam_schedule_details, delete_exam_schedule
from others.examschedule import update_exam_schedule
from others.category import add_categories, get_categories_list, get_category_details
from others.questions import add_question, get_questions_details, bulk_upload_questions, create_question_using_llm, fine_tune_questions_using_llm, upload_question_media, delete_question_media, scan_paper_structure, extract_questions_from_paper, cancel_paper_extraction, extract_and_map_answer_key, generate_paper_answers, fine_tune_paper_answer
from others.exam_review import review_user_exam, validate_answers, update_review_comments, update_manual_review_status, get_attempt_evaluation_progress
from others.exam_reports import get_user_wise_report, get_exam_analytics
from others.exam_reports import get_question_wrong_answers
from others.exam_reports import get_resources_for_answer, get_descriptive_ai_analysis

from others.ocr import extract_text_from_image

# Flask Application Core - Name Resolution Fix Reload
import os
from masters.location import get_location_hierarchy_details, get_registered_countries_details
from masters.insititute_masters import (
    get_institute_department_details,
    get_institute_team_details,
    get_institute_subject_details,
    add_institute_subject,
    update_institute_subject,
    delete_institute_subject
)
from masters.others import get_pages_list


from dashboard.super_admin_dashboard import superadmin_dashboard_details
from dashboard.admin_dashboard import admin_dashboard_details
from dashboard.user_dashboard import user_dashboard_details, dashboard_users_list

from others.demo_request import submit_demo_request, get_demo_requests, get_demo_request_by_id, update_demo_request_status, delete_demo_request
from db.db import SQLiteDB
from db.models import User, Institute, Page, UserPageAccess, Exam, ExamSchedule, Category, Question, PaperSchedule
from sqlalchemy import or_, and_, func
from others.settings import get_ai_confidence_threshold_response, update_ai_confidence_threshold

from dotenv import load_dotenv
import os

base_dir = os.path.dirname(os.path.abspath(__file__))
env_path = os.path.join(base_dir, ".env")
load_dotenv(dotenv_path=env_path)

# read jwt_secret
jwt_secret = os.getenv('JWT_SECRET') or os.getenv('jwt_secret')
if not jwt_secret:
    raise RuntimeError('JWT_SECRET environment variable is required')

try:
    from db.run_migrations import run_migrations
    run_migrations()
except Exception as _mig_err:
    print(f"Auto-migration error on startup: {_mig_err}")


GLOBAL_SCOPE_EXCLUDED_PATHS = (
    '/edu/api/login',
    '/edu/api/refresh-token',
    '/edu/api/logout',
    '/edu/api/session/heartbeat',
    '/edu/api/public',
    '/edu/api/superadmin-dashboard',
    '/edu/api/ai-credits',
)

GLOBAL_SCOPE_EXCLUDED_EXACT_PATHS = {
    '/edu/api/get-institutes',
    '/edu/api/get-institute-list',
    '/edu/api/institutes/list',
}


def normalize_global_scope_request():
    if request.method == 'OPTIONS':
        return None
    path = request.path or ''
    if path in GLOBAL_SCOPE_EXCLUDED_EXACT_PATHS or any(path.startswith(p) for p in GLOBAL_SCOPE_EXCLUDED_PATHS):
        return None

    scoped_institute_id = request.headers.get('X-Institute-Id') or request.headers.get('X-Global-Institute-Id')
    if not scoped_institute_id:
        return None

    current_user = get_current_user_from_request()
    if not current_user or not is_super_admin(current_user):
        return None

    scoped_institute_id = str(scoped_institute_id).strip()
    if not scoped_institute_id:
        return None

    g.global_institute_id = scoped_institute_id

    query_values = request.args.to_dict(flat=False)
    for key in ('institute_id', 'institute'):
        existing_values = [str(v) for v in query_values.get(key, []) if str(v or '').strip()]
        if existing_values and any(v != scoped_institute_id for v in existing_values):
            return jsonify({
                'status': False,
                'statusMessage': 'Institute scope mismatch. Clear or change the Global Institute Filter.'
            }), 403
        query_values[key] = [scoped_institute_id]
    try:
        request.args = ImmutableMultiDict(query_values)
    except Exception:
        pass

    if request.is_json:
        data = request.get_json(silent=True) or {}
        if isinstance(data, dict):
            for key in ('institute_id', 'institute'):
                existing = str(data.get(key) or '').strip()
                if existing and existing != scoped_institute_id:
                    return jsonify({
                        'status': False,
                        'statusMessage': 'Institute scope mismatch. Clear or change the Global Institute Filter.'
                    }), 403
            data['institute_id'] = scoped_institute_id
            data['institute'] = scoped_institute_id
            try:
                request._cached_json = (data, data)
            except Exception:
                pass

    return None
def get_current_user_from_request():
    if hasattr(g, 'current_user') and g.current_user is not None:
        return g.current_user
    auth_header = request.headers.get("Authorization", "")
    token = None
    if auth_header.startswith("Bearer "):
        token = auth_header.split(" ", 1)[1]
    elif request.args.get("token"):
        token = request.args.get("token")
    if not token:
        return None
    try:
        decoded = JWTValidator(jwt_secret).validate_jwt(token)
        email = decoded.get("sub")
        if not email:
            return None
        db = SQLiteDB()
        session = db.connect()
        if not session:
            return None
        user = session.query(User).filter_by(email=email).first()
        g.current_user = user
        return user
    except Exception:
        return None

def is_super_admin(user):
    role = str(getattr(user, "user_role", "") or "").lower()
    return role in ("super_admin", "superadmin", "super-admin")

def is_admin(user):
    role = str(getattr(user, "user_role", "") or "").lower()
    return role in ("admin", "super_admin", "superadmin", "super-admin")

def check_institute_toggle(user, test_type, session=None):
    if not user:
        return False
    if is_super_admin(user):
        return True
    inst_id = getattr(user, 'institute_id', None)
    if not inst_id:
        return False
    close_sess = False
    if not session:
        db = SQLiteDB()
        session = db.connect()
        close_sess = True
    if not session:
        return True
    try:
        inst = session.query(Institute).filter_by(institute_id=str(inst_id)).first()
        if not inst:
            return True
        if test_type == 'online':
            return bool(inst.allow_online_test) if getattr(inst, 'allow_online_test', None) is not None else True
        elif test_type == 'paper':
            return bool(inst.allow_paper_test) if getattr(inst, 'allow_paper_test', None) is not None else True
        return True
    finally:
        if close_sess:
            session.close()

def check_admin_page_permission(user, page_name, action='view', session=None):
    if not user:
        return False
    if is_super_admin(user):
        return True
    close_sess = False
    if not session:
        db = SQLiteDB()
        session = db.connect()
        close_sess = True
    if not session:
        return False
    try:
        from others.users import PAGE_NAME_MAP, REVERSE_PAGE_NAME_MAP
        norm_key = (str(page_name) or '').strip().lower()
        PAGE_ALIASES = {
            'user': 'Users',
            'users': 'Users',
            'category': 'Categories',
            'categories': 'Categories',
            'question bank': 'Categories',
            'question banks': 'Categories',
            'question': 'Questions',
            'questions': 'Questions',
            'exam': 'Exams',
            'exams': 'Exams',
            'create/edit test': 'Exams',
            'manage test': 'Exams',
            'schedule': 'Schedule Exam',
            'schedule exam': 'Schedule Exam',
            'schedule test': 'Schedule Exam',
            'scheduled tests': 'Schedule Exam',
            'create/edit paper test': 'Create/Edit Paper Test',
            'schedule paper test': 'Schedule Paper Test',
            'paper evaluation': 'Paper Evaluation',
        }
        db_page_name = PAGE_ALIASES.get(norm_key, page_name)
        alt_key = REVERSE_PAGE_NAME_MAP.get(page_name, page_name)
        p_obj = session.query(Page).filter(
            or_(
                Page.page_id == page_name,
                Page.page_name == page_name,
                Page.page_name == db_page_name,
                Page.page_name == alt_key,
                func.lower(Page.page_name) == norm_key,
                func.lower(Page.page_name) == func.lower(db_page_name)
            )
        ).first()
        if not p_obj:
            return False
        access = session.query(UserPageAccess).filter_by(user_id=str(user.user_id), page_id=p_obj.page_id).first()
        if not access:
            return False
        return bool(getattr(access, f'can_{action}', 0) == 1)
    finally:
        if close_sess:
            session.close()

# Initialize JWT Validator
def initialize_jwt_validator(request):
    jwt_validator = JWTValidator(jwt_secret)
    return jwt_validator.token_validation(request)

def handle_auth_validation_error(validation_result):
    if validation_result in ("Database connection error", "Database connection failed"):
        return jsonify({"status": False, "statusMessage": "Database service is temporarily unavailable. Please try again."}), 503
    return jsonify({"status": False, "statusMessage": validation_result}), 401

def jwt_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if request.method == 'OPTIONS':
            return jsonify({}), 200
        validation_result = initialize_jwt_validator(request)
        if validation_result != "Access granted":
            return handle_auth_validation_error(validation_result)
        scope_result = normalize_global_scope_request()
        if scope_result is not None:
            return scope_result
   
        return f(*args, **kwargs)
    return decorated_function

def admin_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if request.method == 'OPTIONS':
            return jsonify({}), 200
        validation_result = initialize_jwt_validator(request)
        if validation_result != "Access granted":
            return handle_auth_validation_error(validation_result)
        scope_result = normalize_global_scope_request()
        if scope_result is not None:
            return scope_result
        current_user = get_current_user_from_request()
        if current_user and getattr(g, "current_user", None) is None:
            g.current_user = current_user
        if not current_user or not is_admin(current_user):
            return jsonify({"status": False, "statusMessage": "Admin access required"}), 403
        return f(*args, **kwargs)
    return decorated_function

def super_admin_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if request.method == 'OPTIONS':
            return jsonify({}), 200
        validation_result = initialize_jwt_validator(request)
        if validation_result != "Access granted":
            return handle_auth_validation_error(validation_result)
        scope_result = normalize_global_scope_request()
        if scope_result is not None:
            return scope_result
        current_user = get_current_user_from_request()
        if current_user and getattr(g, "current_user", None) is None:
            g.current_user = current_user
        if not current_user or not is_super_admin(current_user):
            return jsonify({"status": False, "statusMessage": "Super Admin access required"}), 403
        return f(*args, **kwargs)
    return decorated_function

def get_pagination():
    return (request.args.get('pageNumber', 1, type=int),
            request.args.get('pageSize', 25, type=int))

edu_blueprint = Blueprint('edu', __name__, url_prefix='/edu/api')

# @edu_blueprint.route('/ocr-extract', methods=['POST'])
# @jwt_required
# def ocr_extract_route():
#     response_data, status_code = extract_text_from_image(request)
#     return jsonify(response_data), status_code

@edu_blueprint.route('/settings/ai-confidence-threshold', methods=['GET', 'PUT'])
@admin_required
def ai_confidence_threshold_route():
    current_user = get_current_user_from_request()
    if request.method == 'GET':
        response_data, status_code = get_ai_confidence_threshold_response()
    else:
        response_data, status_code = update_ai_confidence_threshold(request.get_json(silent=True) or {}, current_user)
    return jsonify(response_data), status_code

@edu_blueprint.route('/register-institute', methods=['POST'])
@super_admin_required
def register_institute():
    data = request.json

    response_data, status_code = insert_institute(data)
    return jsonify(response_data), status_code

@edu_blueprint.route('/update-institute', methods=['PUT'])
@super_admin_required
def update_institute_route():
    response_data, status_code = update_institute(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/institutes/update-credits', methods=['POST', 'PUT'])
@super_admin_required
def update_institute_credits_route():
    response_data, status_code = update_institute_credits(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/institutes/credit-transaction', methods=['POST'])
@super_admin_required
def credit_transaction_route():
    response_data, status_code = add_or_deduct_institute_credits(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/institutes/credit-transactions', methods=['GET'])
@super_admin_required
def credit_transactions_list_route():
    response_data, status_code = get_institute_credit_transactions(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/ai-credits/summary', methods=['GET'])
@admin_required
def ai_credits_summary_route():
    return get_ai_credits_summary_api()

@edu_blueprint.route('/ai-credits/feature-breakdown', methods=['GET'])
@admin_required
def ai_credits_feature_breakdown_route():
    return get_ai_feature_breakdown_api()

@edu_blueprint.route('/ai-credits/analytics', methods=['GET'])
@admin_required
def ai_credits_analytics_route():
    return get_ai_analytics_api()

@edu_blueprint.route('/ai-credits/institutes-overview', methods=['GET'])
@super_admin_required
def ai_credits_institutes_overview_route():
    return get_all_institutes_overview_api()

@edu_blueprint.route('/ai-credits/date-wise-report', methods=['GET'])
@admin_required
def ai_credits_date_wise_report_route():
    return get_ai_date_wise_report_api()

@edu_blueprint.route('/ai-credits/pricing/status', methods=['GET'])
@super_admin_required
def ai_credits_pricing_status_route():
    return get_pricing_monitoring_status_api()

@edu_blueprint.route('/ai-credits/pricing/versions', methods=['GET'])
@super_admin_required
def ai_credits_pricing_versions_route():
    return get_pricing_versions_api()

@edu_blueprint.route('/ai-credits/pricing/sync', methods=['POST'])
@super_admin_required
def ai_credits_pricing_sync_route():
    current_user = get_current_user_from_request()
    uid = getattr(current_user, 'user_id', None) or getattr(current_user, 'email', 'super_admin')
    return trigger_pricing_sync_api(triggered_by=str(uid))

@edu_blueprint.route('/ai-credits/pricing/approve', methods=['POST'])
@super_admin_required
def ai_credits_pricing_approve_route():
    current_user = get_current_user_from_request()
    uid = getattr(current_user, 'user_id', None) or getattr(current_user, 'email', 'super_admin')
    return approve_pricing_version_api(approved_by=str(uid))

@edu_blueprint.route('/ai-credits/pricing/reject', methods=['POST'])
@super_admin_required
def ai_credits_pricing_reject_route():
    current_user = get_current_user_from_request()
    uid = getattr(current_user, 'user_id', None) or getattr(current_user, 'email', 'super_admin')
    return reject_pricing_version_api(rejected_by=str(uid))

@edu_blueprint.route('/ai-credits/test-usage', methods=['GET'])
@admin_required
def ai_credits_test_usage_route():
    return get_test_ai_usage_api()

@edu_blueprint.route('/ai-credits/qa-usage', methods=['GET'])
@admin_required
def ai_credits_qa_usage_route():
    return get_qa_ai_usage_api()

# Alias to eliminate legacy 404s
@edu_blueprint.route('/get-ai-credit-summary', methods=['GET'])
@admin_required
def legacy_ai_credits_summary_route():
    return get_ai_credits_summary_api()

# AI Credit Notification System Routes
@edu_blueprint.route('/ai-credits/notifications', methods=['GET'])
@admin_required
def get_ai_credit_notifications_route():
    from others.ai_credit_notifications import credit_notification_manager
    current_user = get_current_user_from_request()
    is_super = is_super_admin(current_user)
    inst_id = request.args.get('institute_id') or (None if is_super else getattr(current_user, 'institute_id', None))
    is_read_param = request.args.get('is_read')
    is_read = (is_read_param.lower() == 'true') if is_read_param is not None else None
    page = request.args.get('pageNumber', request.args.get('page', 1, type=int), type=int)
    page_size = request.args.get('pageSize', 20, type=int)

    data = credit_notification_manager.get_notifications(
        institute_id=inst_id,
        is_super_admin=is_super,
        is_read=is_read,
        page=page,
        page_size=page_size
    )
    return jsonify({"status": True, "data": data}), 200

@edu_blueprint.route('/ai-credits/notifications/unread-count', methods=['GET'])
@admin_required
def get_ai_credit_unread_count_route():
    from others.ai_credit_notifications import credit_notification_manager
    current_user = get_current_user_from_request()
    is_super = is_super_admin(current_user)
    inst_id = request.args.get('institute_id') or (None if is_super else getattr(current_user, 'institute_id', None))

    data = credit_notification_manager.get_notifications(
        institute_id=inst_id,
        is_super_admin=is_super,
        page=1,
        page_size=1
    )
    return jsonify({"status": True, "unread_count": data.get("unread_count", 0)}), 200

@edu_blueprint.route('/ai-credits/notifications/mark-read', methods=['POST'])
@admin_required
def mark_ai_credit_notification_read_route():
    from others.ai_credit_notifications import credit_notification_manager
    current_user = get_current_user_from_request()
    body = request.get_json(silent=True) or {}
    notification_id = body.get('notification_id')
    if not notification_id:
        return jsonify({"status": False, "statusMessage": "notification_id is required"}), 400

    uid = getattr(current_user, 'user_id', None)
    success = credit_notification_manager.mark_as_read(notification_id, user_id=uid)
    return jsonify({"status": success, "statusMessage": "Marked as read" if success else "Notification not found"}), 200 if success else 404

@edu_blueprint.route('/ai-credits/notifications/mark-all-read', methods=['POST'])
@admin_required
def mark_all_ai_credit_notifications_read_route():
    from others.ai_credit_notifications import credit_notification_manager
    current_user = get_current_user_from_request()
    is_super = is_super_admin(current_user)
    body = request.get_json(silent=True) or {}
    inst_id = body.get('institute_id') or request.args.get('institute_id') or (None if is_super else getattr(current_user, 'institute_id', None))
    uid = getattr(current_user, 'user_id', None)

    count = credit_notification_manager.mark_all_as_read(institute_id=inst_id, is_super_admin=is_super, user_id=uid)
    return jsonify({"status": True, "statusMessage": f"Marked {count} notifications as read", "count": count}), 200

@edu_blueprint.route('/ai-credits/notifications/stream', methods=['GET'])
@admin_required
def ai_credits_notifications_stream_route():
    from others.ai_credit_notifications import credit_notification_manager
    current_user = get_current_user_from_request()
    is_super = is_super_admin(current_user)
    inst_id = request.args.get('institute_id') or (None if is_super else getattr(current_user, 'institute_id', None))

    response = Response(
        credit_notification_manager.subscribe(institute_id=inst_id, is_super_admin=is_super),
        mimetype='text/event-stream'
    )
    response.headers['Cache-Control'] = 'no-cache, no-transform'
    response.headers['X-Accel-Buffering'] = 'no'
    response.headers['Connection'] = 'keep-alive'
    return response

@edu_blueprint.route('/get-institutes', methods=['GET'])
@super_admin_required
def get_institutes():
    response_data, status_code = get_institute_details(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/get-institute-list', methods=['GET'])
@admin_required
def get_institute_list_route():
    current_user = get_current_user_from_request()
    response_data, status_code = get_institute_list(current_user, request)
    return jsonify(response_data), status_code


@edu_blueprint.route('/institutes/list', methods=['GET'])
@admin_required
def institutes_list_route():
    # reuse existing get_institute_list function and normalize output
    current_user = get_current_user_from_request()
    response_data, status_code = get_institute_list(current_user, request)
    if not response_data:
        return jsonify([]), 200
    # if response_data contains a list under 'institutes' or similar, normalize
    if isinstance(response_data, dict):
        arr = response_data.get('institutes') or response_data.get('data') or response_data.get('items') or []
    elif isinstance(response_data, list):
        arr = response_data
    else:
        arr = []
    # return normalized array of { id, name, short_name, industry_type, industry_sector }
    out = []
    for i in arr:
        try:
            iid = i.get('institute_id') or i.get('id') or i.get('instituteId')
            name = i.get('institute_name') or i.get('name') or i.get('institute') or i.get('short_name')
            ind = i.get('industry_type') or i.get('industry') or ''
            sec = i.get('industry_sector') or i.get('sector') or ''
            if iid and name:
                out.append({
                    'id': str(iid),
                    'name': str(name),
                    'short_name': i.get('short_name'),
                    'industry_type': str(ind),
                    'industry_sector': str(sec)
                })
        except Exception:
            continue
    return jsonify(out), 200

@edu_blueprint.route('/get_pages_list',methods=['GET'])
@jwt_required
def get_pages_list_route():
    response_data, status_code = get_pages_list(request)
    return jsonify(response_data), status_code

# delete method for institute, user, category, exam-schedule, question, exam
@edu_blueprint.route('/delete/<page>/<id>', methods=['DELETE'])
@admin_required
def delete_page(page, id):
    current_user = get_current_user_from_request()
    supported_pages = ('institute', 'user', 'category', 'categories', 'question', 'questions', 'exam', 'exams', 'exam-schedule', 'exam-schedules', 'schedule')
    if page not in supported_pages:
        return jsonify({"statusMessage": f"Unknown page '{page}'", "status": False}), 400

    if page == 'institute' and not is_super_admin(current_user):
        return jsonify({"statusMessage": "Super Admin access required to delete institute", "status": False}), 403

    # Institute ownership and granular permission check for non-superadmins
    if not is_super_admin(current_user):
        db = SQLiteDB()
        session = db.connect()
        try:
            if page == 'user':
                target_user = session.query(User).filter_by(user_id=str(id)).first() if session else None
                if not target_user:
                    return jsonify({"status": False, "statusMessage": "User not found"}), 404
                if str(target_user.institute_id) != str(current_user.institute_id):
                    return jsonify({"status": False, "statusMessage": "Unauthorized: Record does not belong to your institute"}), 403
                if not check_admin_page_permission(current_user, 'User', 'delete', session=session):
                    return jsonify({"status": False, "statusMessage": "Permission denied: Cannot delete users"}), 403

            elif page in ('category', 'categories'):
                target_cat = session.query(Category).filter_by(category_id=str(id)).first() if session else None
                if not target_cat:
                    return jsonify({"status": False, "statusMessage": "Category not found"}), 404
                if str(target_cat.institute_id) != str(current_user.institute_id):
                    return jsonify({"status": False, "statusMessage": "Unauthorized: Record does not belong to your institute"}), 403
                if not check_admin_page_permission(current_user, 'Category', 'delete', session=session):
                    return jsonify({"status": False, "statusMessage": "Permission denied: Cannot delete categories"}), 403

            elif page in ('question', 'questions'):
                target_q = session.query(Question).filter_by(question_id=str(id)).first() if session else None
                if not target_q:
                    return jsonify({"status": False, "statusMessage": "Question not found"}), 404
                if str(target_q.institute_id) != str(current_user.institute_id):
                    return jsonify({"status": False, "statusMessage": "Unauthorized: Record does not belong to your institute"}), 403
                if not check_admin_page_permission(current_user, 'Question', 'delete', session=session):
                    return jsonify({"status": False, "statusMessage": "Permission denied: Cannot delete questions"}), 403

            elif page in ('exam', 'exams'):
                target_exam = session.query(Exam).filter_by(exam_id=str(id)).first() if session else None
                if not target_exam:
                    return jsonify({"status": False, "statusMessage": "Exam not found"}), 404
                if str(target_exam.institute_id) != str(current_user.institute_id):
                    return jsonify({"status": False, "statusMessage": "Unauthorized: Record does not belong to your institute"}), 403
                test_mode = str(getattr(target_exam, 'test_mode', 'online') or 'online').lower()
                toggle_type = 'paper' if test_mode == 'paper' else 'online'
                page_name = 'Create/Edit Paper Test' if test_mode == 'paper' else 'Exams'
                if not check_institute_toggle(current_user, toggle_type, session=session):
                    return jsonify({"status": False, "statusMessage": f"{toggle_type.capitalize()} Test is disabled for this institute"}), 403
                if not check_admin_page_permission(current_user, page_name, 'delete', session=session):
                    return jsonify({"status": False, "statusMessage": f"Permission denied: Cannot delete {page_name}"}), 403

            elif page in ('exam-schedule', 'exam-schedules', 'schedule'):
                target_sched = session.query(ExamSchedule).filter_by(schedule_id=str(id)).first() if session else None
                if not target_sched:
                    return jsonify({"status": False, "statusMessage": "Exam schedule not found"}), 404
                if str(target_sched.institute_id) != str(current_user.institute_id):
                    return jsonify({"status": False, "statusMessage": "Unauthorized: Record does not belong to your institute"}), 403
                if not check_institute_toggle(current_user, 'online', session=session):
                    return jsonify({"status": False, "statusMessage": "Online Test is disabled for this institute"}), 403
                if not check_admin_page_permission(current_user, 'Schedule Exam', 'delete', session=session):
                    return jsonify({"status": False, "statusMessage": "Permission denied: Cannot delete exam schedules"}), 403
        finally:
            if session:
                session.close()

    deleted_by = getattr(current_user, 'user_name', None) or request.args.get('current_user', 'system')
    if page == 'institute':
        response_data, status_code = delete_institute(id, deleted_by)
    elif page == 'user':
        response_data, status_code = delete_user(id, deleted_by)
    elif page == 'category' or page == 'categories':
        from others.category import delete_category
        response_data, status_code = delete_category(id, deleted_by)
    elif page == 'question' or page == 'questions':
        from others.questions import delete_question
        response_data, status_code = delete_question(id, deleted_by)
    elif page == 'exam' or page == 'exams':
        from others.exams import delete_exam
        response_data, status_code = delete_exam(id, deleted_by)
    elif page == 'exam-schedule' or page == 'exam-schedules' or page == 'schedule':
        response_data, status_code = delete_exam_schedule(id, deleted_by)
    return jsonify(response_data), status_code

@edu_blueprint.route('/<page>/<action>/<uuid>', methods=['PUT'])
@admin_required
def manage_page(page, action, uuid):
    current_user = get_current_user_from_request()
    if action not in ["activate", "deactivate"]:
        return jsonify({"error": f"Invalid action '{action}'. Use 'activate' or 'deactivate' ."}), 400
    if page == 'institute' and not is_super_admin(current_user):
        return jsonify({"error": "Super Admin access required to manage institute"}), 403

    if not is_super_admin(current_user):
        db = SQLiteDB()
        session = db.connect()
        try:
            if page == 'user':
                target_user = session.query(User).filter_by(user_id=str(uuid)).first() if session else None
                if target_user and str(target_user.institute_id) != str(current_user.institute_id):
                    return jsonify({"error": "Unauthorized: Record does not belong to your institute"}), 403
                if not check_admin_page_permission(current_user, 'User', 'edit', session=session):
                    return jsonify({"error": "Permission denied: Cannot edit users"}), 403
            elif page in ('category', 'categories'):
                target_cat = session.query(Category).filter_by(category_id=str(uuid)).first() if session else None
                if target_cat and str(target_cat.institute_id) != str(current_user.institute_id):
                    return jsonify({"error": "Unauthorized: Record does not belong to your institute"}), 403
                if not check_admin_page_permission(current_user, 'Category', 'edit', session=session):
                    return jsonify({"error": "Permission denied: Cannot edit categories"}), 403
            elif page in ('exam-schedule', 'exam-schedules', 'schedule'):
                target_sched = session.query(ExamSchedule).filter_by(schedule_id=str(uuid)).first() if session else None
                if target_sched and str(target_sched.institute_id) != str(current_user.institute_id):
                    return jsonify({"error": "Unauthorized: Record does not belong to your institute"}), 403
                if not check_institute_toggle(current_user, 'online', session=session):
                    return jsonify({"error": "Online Test is disabled for this institute"}), 403
                if not check_admin_page_permission(current_user, 'Schedule Exam', 'edit', session=session):
                    return jsonify({"error": "Permission denied: Cannot edit exam schedules"}), 403
        finally:
            if session:
                session.close()

    updated_by = getattr(current_user, 'user_name', None) or (request.json or {}).get('current_user', 'system')
    if page == 'institute':
        response_data, status_code =  manage_institute(action, uuid, updated_by)
    elif page == 'user':
        from others.users import manage_user
        response_data, status_code = manage_user(action, uuid, updated_by)
    elif page == 'category' or page == 'categories':
        from others.category import manage_category
        response_data, status_code = manage_category(action, uuid, updated_by)
    elif page == 'exam-schedule' or page == 'exam-schedules' or page == 'schedule':
        from others.examschedule import manage_schedule
        response_data, status_code = manage_schedule(action, uuid, updated_by)
    else:
        return jsonify({"error": f"Unknown page '{page}'"}), 400
    return response_data, status_code

@edu_blueprint.route('/get-campus-list', methods=['GET'])
@admin_required
def get_campus_list_route():
    response_data, status_code = get_campus_list(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/register-user', methods=['POST'])
@admin_required
def register_user():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_admin_page_permission(current_user, 'User', 'add'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot add users"}), 403
    data = request.json

    response_data, status_code = insert_user(data)
    return jsonify(response_data), status_code

@edu_blueprint.route('/update-user/<user_id>', methods=['PUT', 'OPTIONS'])
@jwt_required
def update_user(user_id):
    if request.method == 'OPTIONS':
        return jsonify({}), 200
    current_user = get_current_user_from_request()
    if not current_user:
        return jsonify({"status": False, "statusMessage": "Authenticated user not found"}), 401
    if not is_admin(current_user) and str(current_user.user_id) != str(user_id):
        return jsonify({"status": False, "statusMessage": "Unauthorized to modify other users"}), 403
    if not is_super_admin(current_user) and is_admin(current_user) and str(current_user.user_id) != str(user_id):
        if not check_admin_page_permission(current_user, 'User', 'edit'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot edit users"}), 403
    response_data, status_code = update_user_details(user_id, request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/get-user-page-access/<user_id>', methods=['GET'])
@jwt_required
def get_user_page_access_route(user_id):
    current_user = get_current_user_from_request()
    if not current_user:
        return jsonify({"status": False, "statusMessage": "Authenticated user not found"}), 401
    if not is_admin(current_user) and str(current_user.user_id) != str(user_id):
        return jsonify({"status": False, "statusMessage": "Unauthorized access to other user profile"}), 403
    response_data, status_code = get_user_page_access(user_id)
    return jsonify(response_data), status_code

@edu_blueprint.route('/bulk-register-users', methods=['POST'])
@admin_required
def bulk_upload_users():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_admin_page_permission(current_user, 'User', 'add'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot add users"}), 403
    response_data, status_code = user_bulk_upload(request)
    if status_code == 400:
        # auto-download the error report as CSV
        df = response_data.get('data', [])
        if df:
            import pandas as pd
            from io import StringIO
            csv_data = StringIO()
            pd.DataFrame(df).to_csv(csv_data, index=False)
            csv_data.seek(0)
            status_msg = response_data.get('statusMessage', '')
            return Response(
                csv_data,
                mimetype='text/csv',
                headers={
                    'Content-Disposition': 'attachment; filename=error_report.csv',
                    'X-Status-Message': status_msg,
                    'Access-Control-Expose-Headers': 'Content-Disposition, X-Status-Message'
                }
            )
            
    return jsonify(response_data), status_code

@edu_blueprint.route('/upload-questions', methods=['POST'])
@admin_required
def bulk_upload_questions_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_admin_page_permission(current_user, 'Question', 'add'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot add questions"}), 403
    response_data, status_code = bulk_upload_questions(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/create-question-using-ai', methods=['POST'])
@admin_required
def create_question_using_ai_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_admin_page_permission(current_user, 'Question', 'add'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot add questions"}), 403
    response_data, status_code = create_question_using_llm(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/fine-tune-question', methods=['POST'])
@admin_required
def fine_tune_question_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_admin_page_permission(current_user, 'Question', 'edit'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot edit questions"}), 403
    response_data, status_code = fine_tune_questions_using_llm(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/scan-paper-structure', methods=['POST'])
@admin_required
def scan_paper_structure_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'paper'):
            return jsonify({"status": False, "statusMessage": "Paper Test is disabled for this institute"}), 403
        if not check_admin_page_permission(current_user, 'Question', 'add'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot add questions"}), 403
    response_data, status_code = scan_paper_structure(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/extract-questions-from-paper', methods=['POST'])
@admin_required
def extract_questions_from_paper_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'paper'):
            return jsonify({"status": False, "statusMessage": "Paper Test is disabled for this institute"}), 403
        if not check_admin_page_permission(current_user, 'Question', 'add'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot add questions"}), 403
    response_data, status_code = extract_questions_from_paper(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/cancel-paper-extraction', methods=['POST'])
@admin_required
def cancel_paper_extraction_route():
    response_data, status_code = cancel_paper_extraction(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/extract-and-map-answer-key', methods=['POST'])
@admin_required
def extract_and_map_answer_key_route():
    response_data, status_code = extract_and_map_answer_key(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/generate-paper-answers', methods=['POST'])
@admin_required
def generate_paper_answers_route():
    response_data, status_code = generate_paper_answers(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/fine-tune-paper-answer', methods=['POST'])
@admin_required
def fine_tune_paper_answer_route():
    response_data, status_code = fine_tune_paper_answer(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/questions/upload-media', methods=['POST'])
@admin_required
def upload_question_media_route():
    response_data, status_code = upload_question_media(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/questions/delete-media', methods=['POST'])
@admin_required
def delete_question_media_route():
    response_data, status_code = delete_question_media(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/get-users', methods=['GET'])
@admin_required
def get_users():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_admin_page_permission(current_user, 'User', 'view'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot view users"}), 403
    response_data, status_code = get_user_details(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/get-users-list', methods=['GET'])
@admin_required
def get_users_list():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_admin_page_permission(current_user, 'User', 'view'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot view users"}), 403
    response_data, status_code = get_user_list(request, current_user)
    return jsonify(response_data), status_code

@edu_blueprint.route('/get-user-limit', methods=['GET'])
@admin_required
def get_user_limit_route():
    response_data, status_code = get_user_limit(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/get-exams-list', methods=['GET'])
@admin_required
def get_exams_list():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not (check_admin_page_permission(current_user, 'Exams', 'view') or check_admin_page_permission(current_user, 'Create/Edit Paper Test', 'view')):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot view exams"}), 403
    response_data, status_code = get_exam_list(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/get-user-exams-details', methods=['GET'])
@jwt_required
def get_user_exams():
    current_user = get_current_user_from_request()
    if not current_user:
        return jsonify({"status": False, "statusMessage": "Authenticated user not found"}), 401
    if not is_admin(current_user):
        query_dict = request.args.to_dict()
        query_dict['user_id'] = str(current_user.user_id)
        if current_user.institute_id:
            query_dict['institute_id'] = str(current_user.institute_id)
        request.args = ImmutableMultiDict(query_dict)
    response_data, status_code = get_user_exam_details(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/review-user-exam', methods=['GET'])
@jwt_required
def review_user_exam_route():
    current_user = get_current_user_from_request()
    response_data, status_code = review_user_exam(request, current_user)
    return jsonify(response_data), status_code

@edu_blueprint.route('/validate-answers/<attempt_id>', methods=['POST'])
@admin_required
def validate_answers_route(attempt_id):
    current_user = get_current_user_from_request()
    response_data, status_code = validate_answers(attempt_id)
    return jsonify(response_data), status_code

@edu_blueprint.route('/exam-evaluation-progress/<attempt_id>', methods=['GET'])
@jwt_required
def exam_evaluation_progress_route(attempt_id):
    current_user = get_current_user_from_request()
    if not current_user:
        return jsonify({"statusMessage": "Authenticated user not found", "status": False}), 401
    user_id_param = None if is_admin(current_user) else current_user.user_id
    response_data, status_code = get_attempt_evaluation_progress(attempt_id, user_id_param)
    return jsonify(response_data), status_code

@edu_blueprint.route('/update-review-comments/<action>', methods=['POST'])
@admin_required
def update_review_comments_route(action):
    current_user = get_current_user_from_request()
    response_data, status_code = update_review_comments(request, action, current_user)
    return jsonify(response_data), status_code

@edu_blueprint.route('/update-manual-review-status', methods=['PUT'])
@admin_required
def update_manual_review_status_route():
    response_data, status_code = update_manual_review_status(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/update-descriptive-marks', methods=['POST'])
@admin_required
def update_descriptive_marks_route():
    current_user = get_current_user_from_request()
    from others.exam_review import update_descriptive_marks
    response_data, status_code = update_descriptive_marks(request, current_user)
    return jsonify(response_data), status_code

@edu_blueprint.route('/clear-question-attention', methods=['POST'])
@admin_required
def clear_question_attention_route():
    current_user = get_current_user_from_request()
    from others.exams import clear_question_attention
    response_data, status_code = clear_question_attention(request, current_user)
    return jsonify(response_data), status_code

@edu_blueprint.route('/delete-exam', methods=['DELETE', 'OPTIONS'])
@admin_required
def delete_exam_route():
    if request.method == 'OPTIONS':
        return jsonify({}), 200
    exam_id = request.args.get('exam_id') or request.args.get('id')
    if not exam_id:
        return jsonify({"statusMessage": "exam_id is required", "status": False}), 400
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        db = SQLiteDB()
        session = db.connect()
        try:
            target_exam = session.query(Exam).filter_by(exam_id=str(exam_id)).first() if session else None
            if not target_exam:
                return jsonify({"status": False, "statusMessage": "Exam not found"}), 404
            if str(target_exam.institute_id) != str(current_user.institute_id):
                return jsonify({"status": False, "statusMessage": "Unauthorized: Record does not belong to your institute"}), 403
            test_mode = str(getattr(target_exam, 'test_mode', 'online') or 'online').lower()
            toggle_type = 'paper' if test_mode == 'paper' else 'online'
            page_name = 'Create/Edit Paper Test' if test_mode == 'paper' else 'Exams'
            if not check_institute_toggle(current_user, toggle_type, session=session):
                return jsonify({"status": False, "statusMessage": f"{toggle_type.capitalize()} Test is disabled for this institute"}), 403
            if not check_admin_page_permission(current_user, page_name, 'delete', session=session):
                return jsonify({"status": False, "statusMessage": f"Permission denied: Cannot delete {page_name}"}), 403
        finally:
            if session:
                session.close()

    from others.exams import delete_exam
    deleted_by = getattr(current_user, 'user_name', None) or request.args.get('current_user', 'system')
    response_data, status_code = delete_exam(exam_id, deleted_by)
    return jsonify(response_data), status_code

@edu_blueprint.route('/get-exams-details', methods=['GET'])
@admin_required
def get_exams():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not (
            check_admin_page_permission(current_user, 'Exams', 'view')
            or check_admin_page_permission(current_user, 'Create/Edit Paper Test', 'view')
            or check_admin_page_permission(current_user, 'Schedule Paper Test', 'view')
            or check_admin_page_permission(current_user, 'Schedule Exam', 'view')
        ):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot view exam details"}), 403
    response_data, status_code = get_exam_details(request)
    if request.args.get('exam_id') and not request.args.get('summary_only'):
        import json
        print("VIEW EXAM DETAILS RESPONSE:", status_code, json.dumps(response_data, indent=2, default=str, ensure_ascii=False), flush=True)
    return jsonify(response_data), status_code

@edu_blueprint.route('/publish-paper-schedule', methods=['POST'])
@admin_required
def publish_paper_schedule_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'paper'):
            return jsonify({"status": False, "statusMessage": "Paper Test is disabled for this institute"}), 403
        if not check_admin_page_permission(current_user, 'Schedule Paper Test', 'edit'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot publish paper test schedules"}), 403
    from others.paper_schedules import publish_paper_schedule
    response_data, status_code = publish_paper_schedule(request, current_user)
    return jsonify(response_data), status_code

@edu_blueprint.route('/get-paper-schedules', methods=['GET'])
@admin_required
def get_paper_schedules_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_admin_page_permission(current_user, 'Schedule Paper Test', 'view'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot view paper test schedules"}), 403
    from others.paper_schedules import get_paper_schedules
    response_data, status_code = get_paper_schedules(request, current_user)
    return jsonify(response_data), status_code

@edu_blueprint.route('/delete-paper-schedule', methods=['POST'])
@admin_required
def delete_paper_schedule_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        sched_id = (request.json or {}).get('schedule_id') or (request.json or {}).get('id') or request.args.get('schedule_id') or request.args.get('id')
        db = SQLiteDB()
        session = db.connect()
        try:
            if sched_id and session:
                target_sched = session.query(PaperSchedule).filter_by(schedule_id=str(sched_id)).first()
                if target_sched and str(target_sched.institute_id) != str(current_user.institute_id):
                    return jsonify({"status": False, "statusMessage": "Unauthorized: Record does not belong to your institute"}), 403
            if not check_institute_toggle(current_user, 'paper', session=session):
                return jsonify({"status": False, "statusMessage": "Paper Test is disabled for this institute"}), 403
            if not check_admin_page_permission(current_user, 'Schedule Paper Test', 'delete', session=session):
                return jsonify({"status": False, "statusMessage": "Permission denied: Cannot delete paper test schedules"}), 403
        finally:
            if session:
                session.close()
    from others.paper_schedules import delete_paper_schedule
    response_data, status_code = delete_paper_schedule(request, current_user)
    return jsonify(response_data), status_code

@edu_blueprint.route('/update-paper-schedule', methods=['POST'])
@admin_required
def update_paper_schedule_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'paper'):
            return jsonify({"status": False, "statusMessage": "Paper Test is disabled for this institute"}), 403
        if not check_admin_page_permission(current_user, 'Schedule Paper Test', 'edit'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot edit paper test schedules"}), 403
    from others.paper_schedules import update_paper_schedule
    response_data, status_code = update_paper_schedule(request, current_user)
    return jsonify(response_data), status_code

@edu_blueprint.route('/get-user-paper-results', methods=['GET'])
@jwt_required
def get_user_paper_results_route():
    from others.paper_schedules import get_user_paper_results
    current_user = get_current_user_from_request()
    if not current_user:
        return jsonify({"status": False, "statusMessage": "Authenticated user not found"}), 401
    response_data, status_code = get_user_paper_results(request, current_user)
    return jsonify(response_data), status_code

@edu_blueprint.route('/test-evaluation/student-evaluation-details', methods=['GET'])
@jwt_required
def get_student_evaluation_details_route():
    from others.exams import get_student_evaluation_details
    current_user = get_current_user_from_request()
    if not current_user:
        return jsonify({"status": False, "statusMessage": "Authenticated user not found"}), 401
    # Paper Evaluation is a default module for Admin; no UserPageAccess check required
    response_data, status_code = get_student_evaluation_details(request, current_user)
    return jsonify(response_data), status_code

@edu_blueprint.route('/test-evaluation/finalize-evaluation', methods=['POST'])
@admin_required
def finalize_student_evaluation_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'paper'):
            return jsonify({"status": False, "statusMessage": "Paper Test is disabled for this institute"}), 403
    from others.exams import finalize_student_evaluation
    response_data, status_code = finalize_student_evaluation(request, current_user)
    return jsonify(response_data), status_code

@edu_blueprint.route('/test-evaluation/upload-answer-sheet', methods=['POST'])
@admin_required
def upload_answer_sheet_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'paper'):
            return jsonify({"status": False, "statusMessage": "Paper Test is disabled for this institute"}), 403

    from others.ai_credits import check_institute_ai_access
    has_access, err_msg, err_code = check_institute_ai_access(
        user_id=current_user,
        request_obj=request
    )
    if not has_access:
        return jsonify({"status": False, "statusMessage": err_msg, "error": err_msg, "message": err_msg}), err_code

    from others.exams import upload_answer_sheet
    response_data, status_code = upload_answer_sheet(request, current_user)
    return jsonify(response_data), status_code


@edu_blueprint.route('/test-evaluation/upload-answer-sheet-async', methods=['POST'])
@admin_required
def upload_answer_sheet_async_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'paper'):
            return jsonify({"status": False, "statusMessage": "Paper Test is disabled for this institute"}), 403

    from others.ai_credits import check_institute_ai_access
    has_access, err_msg, err_code = check_institute_ai_access(
        user_id=current_user,
        request_obj=request
    )
    if not has_access:
        return jsonify({"status": False, "statusMessage": err_msg, "error": err_msg, "message": err_msg}), err_code

    from others.exams import start_single_answer_sheet_job
    response_data, status_code = start_single_answer_sheet_job(request, current_user)
    return jsonify(response_data), status_code


@edu_blueprint.route('/test-evaluation/edit-student-paper-async', methods=['POST'])
@admin_required
def edit_student_paper_async_route():
    import json
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'paper'):
            return jsonify({"status": False, "statusMessage": "Paper Test is disabled for this institute"}), 403

    try:
        layout = json.loads(request.form.get("page_layout") or "[]")
    except Exception:
        layout = []
    has_new_pages = any(isinstance(item, dict) and item.get("kind") == "new" for item in layout)
    if has_new_pages:
        from others.ai_credits import check_institute_ai_access
        has_access, err_msg, err_code = check_institute_ai_access(
            user_id=current_user,
            request_obj=request
        )
        if not has_access:
            return jsonify({"status": False, "statusMessage": err_msg, "error": err_msg, "message": err_msg}), err_code

    from others.exams import start_edit_student_paper_job
    response_data, status_code = start_edit_student_paper_job(request, current_user)
    return jsonify(response_data), status_code


@edu_blueprint.route('/test-evaluation/single-eval-stream/<job_id>', methods=['GET'])
@admin_required
def single_eval_stream_route(job_id):
    from others.exams import subscribe_single_eval_events
    response = Response(
        subscribe_single_eval_events(job_id),
        mimetype='text/event-stream'
    )
    response.headers['Cache-Control'] = 'no-cache, no-transform'
    response.headers['X-Accel-Buffering'] = 'no'
    response.headers['Connection'] = 'keep-alive'
    return response

@edu_blueprint.route('/test-evaluation/remove-answer-sheet', methods=['POST'])
@admin_required
def remove_answer_sheet_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'paper'):
            return jsonify({"status": False, "statusMessage": "Paper Test is disabled for this institute"}), 403
    from others.exams import remove_answer_sheet
    response_data, status_code = remove_answer_sheet(request, current_user)
    return jsonify(response_data), status_code


@edu_blueprint.route('/test-evaluation/start-bulk-evaluation', methods=['POST'])
@admin_required
def start_bulk_evaluation_route():
    import json
    from others.bulk_eval_manager import bulk_eval_manager
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'paper'):
            return jsonify({"status": False, "statusMessage": "Paper Test is disabled for this institute"}), 403

    from others.ai_credits import check_institute_ai_access
    has_access, err_msg, err_code = check_institute_ai_access(
        user_id=current_user,
        request_obj=request
    )
    if not has_access:
        return jsonify({"status": False, "statusMessage": err_msg, "error": err_msg, "message": err_msg}), err_code

    exam_id = request.form.get('exam_id') or request.form.get('schedule_id')
    schedule_id = request.form.get('schedule_id') or exam_id
    if not exam_id:
        return jsonify({"status": False, "statusMessage": "exam_id is required"}), 400

    raw_manifest = request.form.get('manifest') or '[]'
    try:
        manifest = json.loads(raw_manifest)
    except Exception:
        manifest = []

    files = request.files.getlist('files') or request.files.getlist('file')
    if not files or len(files) == 0:
        return jsonify({"status": False, "statusMessage": "No answer sheet files uploaded"}), 400

    # Build map of uploaded files by original name and prefixed key
    uploaded_files_by_name = {}
    for f in files:
        if f and f.filename:
            uploaded_files_by_name[f.filename] = f.read()

    student_tasks = []
    # If manifest is provided, map each student to their file(s) / page selections
    if manifest and isinstance(manifest, list):
        for item in manifest:
            user_id = str(item.get('user_id') or '')
            st_name = item.get('name') or 'Student'
            file_entries = item.get('file_entries')
            if isinstance(file_entries, list) and len(file_entries) > 0:
                resolved_items = []
                for fe in file_entries:
                    if not isinstance(fe, dict):
                        continue
                    fe_name = fe.get('file_name') or ''
                    fe_pages = fe.get('page_numbers') or []
                    fe_bytes = uploaded_files_by_name.get(fe_name)
                    if not fe_bytes and fe_name:
                        for k, v in uploaded_files_by_name.items():
                            if k == f"{user_id}___{fe_name}" or fe_name in k:
                                fe_bytes = v
                                break
                    if not fe_bytes:
                        continue
                    if fe_name.lower().endswith('.pdf') and fe_pages:
                        try:
                            import fitz
                            src_doc = fitz.open(stream=fe_bytes, filetype="pdf")
                            out_doc = fitz.open()
                            try:
                                for pn in fe_pages:
                                    idx = int(pn) - 1
                                    if 0 <= idx < len(src_doc):
                                        out_doc.insert_pdf(src_doc, from_page=idx, to_page=idx)
                                if len(out_doc) > 0:
                                    resolved_items.append((fe_name, out_doc.tobytes()))
                            finally:
                                out_doc.close()
                                src_doc.close()
                        except Exception:
                            resolved_items.append((fe_name, fe_bytes))
                    else:
                        resolved_items.append((fe_name, fe_bytes))
                if user_id and resolved_items:
                    student_tasks.append({
                        "user_id": user_id,
                        "student_name": st_name,
                        "file_items": resolved_items
                    })
                continue

            target_fname = item.get('file_name') or ''

            # Find matching file bytes
            matched_bytes = None
            matched_name = target_fname

            # 1. Exact match
            if target_fname in uploaded_files_by_name:
                matched_bytes = uploaded_files_by_name[target_fname]
            # 2. Prefixed match (e.g. user_id___filename)
            if not matched_bytes:
                for k, v in uploaded_files_by_name.items():
                    if k.startswith(f"{user_id}___"):
                        matched_bytes = v
                        matched_name = k.split("___", 1)[-1]
                        break
            # 3. Fallback to filename partial match
            if not matched_bytes and target_fname:
                for k, v in uploaded_files_by_name.items():
                    if target_fname in k or k in target_fname:
                        matched_bytes = v
                        matched_name = k
                        break

            if user_id and matched_bytes:
                student_tasks.append({
                    "user_id": user_id,
                    "student_name": st_name,
                    "file_items": [(matched_name, matched_bytes)]
                })

    # If no manifest or some files unmapped, pair up by user_ids list if passed
    if not student_tasks and request.form.getlist('user_ids'):
        user_ids = request.form.getlist('user_ids')
        names = request.form.getlist('student_names') or []
        for idx, uid in enumerate(user_ids):
            if idx < len(files):
                f = files[idx]
                st_name = names[idx] if idx < len(names) else f"Student {idx + 1}"
                f_bytes = uploaded_files_by_name.get(f.filename) or b''
                student_tasks.append({
                    "user_id": uid,
                    "student_name": st_name,
                    "file_items": [(f.filename, f_bytes)]
                })

    if not student_tasks:
        return jsonify({"status": False, "statusMessage": "No matched student answer sheets found to evaluate"}), 400

    # Support partial queuing if selected by user
    allowed_uids = request.form.getlist('allowed_user_ids')
    if allowed_uids:
        allowed_set = set(str(u) for u in allowed_uids if u)
        student_tasks = [t for t in student_tasks if str(t.get('user_id')) in allowed_set]
    elif request.form.get('limit') and int(request.form.get('limit')) > 0:
        student_tasks = student_tasks[:int(request.form.get('limit'))]

    if not student_tasks:
        return jsonify({"status": False, "statusMessage": "No students selected within the permitted credit limit."}), 400

    target_inst_id = (request.form.get('institute_id') or '').strip() or None
    job_id = bulk_eval_manager.create_job(
        exam_id=exam_id,
        student_tasks=student_tasks,
        current_user=current_user,
        schedule_id=schedule_id,
        explicit_inst_id=target_inst_id
    )

    return jsonify({
        "status": True,
        "statusMessage": f"Enqueued {len(student_tasks)} answer sheet(s) for AI evaluation.",
        "job_id": job_id,
        "total": len(student_tasks)
    }), 200

@edu_blueprint.route('/test-evaluation/stop-bulk-evaluation', methods=['POST'])
@admin_required
def stop_bulk_evaluation_route():
    from others.bulk_eval_manager import bulk_eval_manager
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'paper'):
            return jsonify({"status": False, "statusMessage": "Paper Test is disabled for this institute"}), 403
    data = request.get_json(silent=True) or {}
    job_id = data.get('job_id')
    user_id = data.get('user_id')
    exam_id = data.get('exam_id')

    if job_id:
        res = bulk_eval_manager.stop_job(job_id=job_id, user_id=user_id)
        if res.get("status"):
            return jsonify(res), 200
        # If job is no longer in memory (e.g. after server restart), fall through to DB cleanup if exam_id & user_id are given
        if not (exam_id and user_id):
            return jsonify(res), 200

    if exam_id and user_id:
        try:
            from others.exams import SQLiteDB, Exam_Attempt, Answer, AnswerSheetPage, ExamSchedule
            from sqlalchemy import func, String, or_
            db = SQLiteDB()
            sess = db.connect()
            if sess:
                sched_subq = sess.query(ExamSchedule.schedule_id).filter(ExamSchedule.exam_id == str(exam_id))
                att_rows = sess.query(Exam_Attempt.attempt_id).filter(
                    Exam_Attempt.user_id == str(user_id),
                    Exam_Attempt.status == "in_progress",
                    or_(
                        Exam_Attempt.schedule_id == str(exam_id),
                        Exam_Attempt.schedule_id.in_(sched_subq)
                    )
                ).all()
                att_ids = [str(r[0]) for r in att_rows if r[0]]
                if att_ids:
                    sess.query(Answer).filter(func.cast(Answer.attempt_id, String).in_(att_ids)).delete(synchronize_session=False)
                    sess.query(AnswerSheetPage).filter(func.cast(AnswerSheetPage.attempt_id, String).in_(att_ids)).delete(synchronize_session=False)
                    sess.query(Exam_Attempt).filter(func.cast(Exam_Attempt.attempt_id, String).in_(att_ids)).delete(synchronize_session=False)
                    sess.commit()
                sess.close()
            return jsonify({"status": True, "statusMessage": "Stopped in-progress evaluation."}), 200
        except Exception as e:
            return jsonify({"status": False, "statusMessage": f"Error stopping evaluation: {e}"}), 500

    return jsonify({"status": False, "statusMessage": "job_id or (exam_id and user_id) is required"}), 400

@edu_blueprint.route('/test-evaluation/evaluation-stream/<job_id>', methods=['GET'])
@admin_required
def evaluation_stream_route(job_id):
    from others.bulk_eval_manager import bulk_eval_manager
    response = Response(
        bulk_eval_manager.subscribe_events(job_id),
        mimetype='text/event-stream'
    )
    response.headers['Cache-Control'] = 'no-cache, no-transform'
    response.headers['X-Accel-Buffering'] = 'no'
    response.headers['Connection'] = 'keep-alive'
    return response

@edu_blueprint.route('/test-evaluation/evaluation-status/<job_id>', methods=['GET'])
@admin_required
def evaluation_status_route(job_id):
    from others.bulk_eval_manager import bulk_eval_manager
    summary = bulk_eval_manager.get_job_summary(job_id)
    if not summary:
        return jsonify({"status": False, "statusMessage": "Job not found"}), 404
    return jsonify({"status": True, "data": summary}), 200

@edu_blueprint.route('/test-evaluation/identify-student', methods=['POST'])
@admin_required
def identify_student_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'paper'):
            return jsonify({"status": False, "statusMessage": "Paper Test is disabled for this institute"}), 403
    from others.exams import identify_student_from_answer_sheet
    response_data, status_code = identify_student_from_answer_sheet(request, current_user)
    return jsonify(response_data), status_code


@edu_blueprint.route('/test-evaluation/split-multi-student-pdf', methods=['POST'])
@admin_required
def split_multi_student_pdf_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'paper'):
            return jsonify({"status": False, "statusMessage": "Paper Test is disabled for this institute"}), 403
    from others.exams import split_and_identify_multi_student_pdf
    response_data, status_code = split_and_identify_multi_student_pdf(request, current_user)
    return jsonify(response_data), status_code


@edu_blueprint.route('/test-evaluation/split-status/<batch_id>', methods=['GET'])
@admin_required
def split_multi_student_status_route(batch_id):
    from others.exams import get_split_multi_student_status
    response_data, status_code = get_split_multi_student_status(batch_id)
    return jsonify(response_data), status_code


@edu_blueprint.route('/test-evaluation/split-cancel/<batch_id>', methods=['POST'])
@admin_required
def split_multi_student_cancel_route(batch_id):
    from others.exams import cancel_split_multi_student_job
    response_data, status_code = cancel_split_multi_student_job(batch_id)
    return jsonify(response_data), status_code


@edu_blueprint.route('/test-evaluation/confirm-split-evaluation', methods=['POST'])
@admin_required
def confirm_split_evaluation_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'paper'):
            return jsonify({"status": False, "statusMessage": "Paper Test is disabled for this institute"}), 403
    from others.exams import confirm_and_enqueue_split_evaluations
    response_data, status_code = confirm_and_enqueue_split_evaluations(request, current_user)
    return jsonify(response_data), status_code


@edu_blueprint.route('/test-evaluation/assemble-split-pages', methods=['POST'])
@admin_required
def assemble_split_pages_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'paper'):
            return jsonify({"status": False, "statusMessage": "Paper Test is disabled for this institute"}), 403
    from others.exams import assemble_split_pages_pdf
    result, status_code = assemble_split_pages_pdf(request, current_user)
    if status_code != 200:
        return jsonify(result), status_code
    return Response(result, mimetype='application/pdf'), 200

@edu_blueprint.route('/test-evaluation/pending-split-batch', methods=['GET', 'DELETE'])
@admin_required
def pending_split_batch_route():
    exam_id = request.args.get('exam_id')
    if not exam_id:
        return jsonify({"status": False, "statusMessage": "exam_id is required"}), 400
    from others.gcs_service import gcs_storage
    import json
    gcs_path = f"split_batches/{exam_id}/latest_batch.json"
    if request.method == 'DELETE':
        if gcs_storage.is_gcs_active():
            try:
                gcs_storage.delete_media(gcs_path)
            except Exception:
                pass
        return jsonify({"status": True}), 200
    if gcs_storage.is_gcs_active():
        try:
            raw = gcs_storage.download_media_bytes(gcs_path)
            if raw:
                return jsonify({"status": True, "data": json.loads(raw.decode("utf-8"))}), 200
        except Exception:
            pass
    return jsonify({"status": False, "data": None}), 200

@edu_blueprint.route('/test-evaluation/active-job', methods=['GET'])
@admin_required
def active_job_for_exam_route():
    exam_id = request.args.get('exam_id')
    if not exam_id:
        return jsonify({"status": False, "statusMessage": "exam_id is required"}), 400
    from others.bulk_eval_manager import bulk_eval_manager
    summary = bulk_eval_manager.get_active_job_for_exam(exam_id)
    return jsonify({"status": bool(summary), "data": summary}), 200

@edu_blueprint.route('/test-evaluation/estimate-credits', methods=['POST'])
@admin_required
def estimate_evaluation_credits_route():
    from others.ai_credits import estimate_evaluation_credits_api
    return estimate_evaluation_credits_api(request)

@edu_blueprint.route('/test-evaluation/resume-bulk-job', methods=['POST'])
@admin_required
def resume_bulk_job_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'paper'):
            return jsonify({"status": False, "statusMessage": "Paper Test is disabled for this institute"}), 403
    from others.bulk_eval_manager import bulk_eval_manager
    data = request.get_json(silent=True) or {}
    job_id = data.get("job_id")
    if not job_id:
        return jsonify({"status": False, "statusMessage": "job_id is required"}), 400
    res = bulk_eval_manager.resume_evaluation_job(job_id)
    if not res.get("status"):
        status_code = 403 if res.get("code") == "AI_CREDIT_EXHAUSTED" else 400
        return jsonify(res), status_code
    return jsonify(res), 200

@edu_blueprint.route('/uploads/answer_sheets/<path:filename>', methods=['GET'])
def serve_answer_sheet_file(filename):
    import os
    from flask import send_from_directory
    upload_folder = os.path.join(os.path.dirname(__file__), 'static', 'uploads', 'answer_sheets')
    return send_from_directory(upload_folder, filename)

@edu_blueprint.route('/uploads/media/<path:filename>', methods=['GET'])
def serve_question_media_file(filename):
    import os
    from flask import send_from_directory
    upload_folder = os.path.join(os.path.dirname(__file__), 'static', 'uploads')
    return send_from_directory(upload_folder, filename)

@edu_blueprint.route('/get-media-content', methods=['GET'])
def get_media_content():
    """
    Safely streams question media / document bytes (e.g. XLSX) from GCS or local storage.
    Enables client-side spreadsheet preview without CORS restrictions.
    """
    from flask import request, Response, jsonify
    from others.gcs_service import gcs_storage
    import mimetypes

    gcs_path = (request.args.get('gcs_path') or '').strip()
    media_url = (request.args.get('url') or '').strip()

    if not gcs_path and media_url:
        if 'storage.googleapis.com/' in media_url:
            parts = media_url.split('storage.googleapis.com/', 1)[-1].split('?', 1)[0]
            subparts = parts.split('/', 1)
            if len(subparts) > 1:
                gcs_path = subparts[1]
            else:
                gcs_path = parts
        elif '/edu/api/uploads/media/' in media_url:
            gcs_path = media_url.split('/edu/api/uploads/media/', 1)[-1]
        elif '/uploads/media/' in media_url:
            gcs_path = media_url.split('/uploads/media/', 1)[-1]

    if not gcs_path:
        return jsonify({"status": False, "statusMessage": "gcs_path or url is required"}), 400

    try:
        data = None
        if gcs_path.startswith("split_batches/") and not gcs_storage.is_gcs_active():
            parts = gcs_path.split("/")
            if len(parts) == 4 and parts[3] == "source.pdf":
                try:
                    b_id = parts[2]
                    from others.exams import _SPLIT_JOB_SOURCE_BYTES, _SPLIT_JOBS_LOCK
                    with _SPLIT_JOBS_LOCK:
                        data = _SPLIT_JOB_SOURCE_BYTES.get(b_id)
                except Exception:
                    data = None
            elif len(parts) == 4 and parts[3].startswith("segment_") and parts[3].endswith(".pdf"):
                try:
                    b_id = parts[2]
                    s_idx = int(parts[3].replace("segment_", "").replace(".pdf", ""))
                    from others.exams import _SPLIT_JOB_SEGMENT_BYTES, _SPLIT_JOBS_LOCK
                    with _SPLIT_JOBS_LOCK:
                        data = (_SPLIT_JOB_SEGMENT_BYTES.get(b_id) or {}).get(s_idx)
                except Exception:
                    data = None
        if data is None:
            data = gcs_storage.download_media_bytes(gcs_path)
        mime_type, _ = mimetypes.guess_type(gcs_path)
        if not mime_type:
            mime_type = "application/octet-stream"

        resp = Response(data, mimetype=mime_type)
        resp.headers['Access-Control-Allow-Origin'] = '*'
        resp.headers['Cache-Control'] = 'public, max-age=86400'
        return resp
    except Exception as e:
        print(f"[get_media_content] Error serving '{gcs_path}': {e}")
        return jsonify({"status": False, "statusMessage": f"Could not load media: {e}"}), 404




@edu_blueprint.route('/launch-exam', methods=['GET'])
@jwt_required
def launch_exam_route():
    current_user = get_current_user_from_request()
    if not current_user:
        return jsonify({"statusMessage": "Authenticated user not found", "status": False}), 401
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'online'):
            return jsonify({"statusMessage": "Online Test is disabled for your institute", "status": False}), 403
    schedule_id = request.args.get('schedule_id')
    if not schedule_id:
        return jsonify({"statusMessage": "schedule_id is required", "status": False}), 400
    if is_admin(current_user):
        user_id = request.args.get('user_id') or str(current_user.user_id)
    else:
        user_id = str(current_user.user_id)
    response_data, status_code = launch_exam_details(schedule_id, user_id)
    return jsonify(response_data), status_code

@edu_blueprint.route('/autosave-exam', methods=['POST'])
@jwt_required
def autosave_exam_route():
    current_user = get_current_user_from_request()
    if not current_user:
        return jsonify({"statusMessage": "Authenticated user not found", "status": False}), 401
    response_data, status_code = autosave_exam_answers(request.json or {}, current_user.user_id)
    return jsonify(response_data), status_code


# 6th steps
@edu_blueprint.route('/submit-exam', methods=['POST'])
@jwt_required
def submit_exam_route():
    data = request.json
    current_user = get_current_user_from_request()
    if not current_user:
        return jsonify({"statusMessage": "Authenticated user not found", "status": False}), 401
    response_data, status_code = submit_exam_answers(data, current_user.user_id)
    return jsonify(response_data), status_code

@edu_blueprint.route('/active-exam-status', methods=['GET'])
@jwt_required
def active_exam_status_route():
    current_user = get_current_user_from_request()
    if not current_user:
        return jsonify({"statusMessage": "Authenticated user not found", "status": False}), 401
    response_data, status_code = get_active_exam_status(
        request.args.get('attempt_id'),
        current_user.user_id,
        request.args.get('remaining_seconds'),
    )
    return jsonify(response_data), status_code

@edu_blueprint.route('/register-exam', methods=['POST'])
@admin_required
def register_exam_route():
    import json
    print("REGISTER EXAM REQUEST:\n" + json.dumps(request.get_json(silent=True), indent=2, default=str), flush=True)
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        test_mode = str((request.json or {}).get('test_mode', 'online')).lower()
        toggle_type = 'paper' if test_mode == 'paper' else 'online'
        page_name = 'Create/Edit Paper Test' if test_mode == 'paper' else 'Exams'
        if not check_institute_toggle(current_user, toggle_type):
            return jsonify({"status": False, "statusMessage": f"{toggle_type.capitalize()} Test is disabled for this institute"}), 403
        if not check_admin_page_permission(current_user, page_name, 'add'):
            return jsonify({"status": False, "statusMessage": f"Permission denied: Cannot create {page_name}"}), 403
    response_data, status_code = add_exam(request)
    print("REGISTER EXAM RESPONSE:", status_code, json.dumps(response_data, indent=2, default=str), flush=True)
    return jsonify(response_data), status_code


@edu_blueprint.route('/update-exam', methods=['POST', 'PUT'])
@admin_required
def update_exam_route():
    import json
    print("UPDATE EXAM REQUEST:\n" + json.dumps(request.get_json(silent=True), indent=2, default=str), flush=True)
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        test_mode = str((request.json or {}).get('test_mode', 'online')).lower()
        toggle_type = 'paper' if test_mode == 'paper' else 'online'
        page_name = 'Create/Edit Paper Test' if test_mode == 'paper' else 'Exams'
        if not check_institute_toggle(current_user, toggle_type):
            return jsonify({"status": False, "statusMessage": f"{toggle_type.capitalize()} Test is disabled for this institute"}), 403
        if not check_admin_page_permission(current_user, page_name, 'edit'):
            return jsonify({"status": False, "statusMessage": f"Permission denied: Cannot edit {page_name}"}), 403
    from others.exams import update_exam
    response_data, status_code = update_exam(request)
    print("UPDATE EXAM RESPONSE:", status_code, json.dumps(response_data, indent=2, default=str), flush=True)
    return jsonify(response_data), status_code


@edu_blueprint.route('/sync-paper-answers', methods=['POST'])
@admin_required
def sync_paper_answers_route():
    from others.exams import sync_paper_answers
    response_data, status_code = sync_paper_answers(request)
    return jsonify(response_data), status_code


@edu_blueprint.route('/publish-exam', methods=['POST'])
@admin_required
def publish_exam_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'online'):
            return jsonify({"status": False, "statusMessage": "Online Test is disabled for this institute"}), 403
        if not check_admin_page_permission(current_user, 'Exams', 'edit'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot publish exams"}), 403
    from others.exams import publish_exam
    response_data, status_code = publish_exam(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/add-exam-schedule', methods=['POST'])
@admin_required
def add_exam_schedule_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'online'):
            return jsonify({"status": False, "statusMessage": "Online Test is disabled for this institute"}), 403
        if not check_admin_page_permission(current_user, 'Schedule Exam', 'add'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot schedule exams"}), 403
    try:
        response_data, status_code = add_exam_schedule(request)
        return jsonify(response_data), status_code
    except Exception as exc:
        print(f"Unhandled add-exam-schedule error: {exc}", flush=True)
        return jsonify({
            "status": False,
            "statusMessage": f"Failed to save scheduled test: {str(exc)}"
        }), 500

@edu_blueprint.route('/get-exam-schedule-details', methods=['GET'])
@admin_required
def get_exam_schedule_details_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_admin_page_permission(current_user, 'Schedule Exam', 'view'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot view exam schedules"}), 403
    response_data, status_code = get_exam_schedule_details(request)
    return jsonify(response_data), status_code


@edu_blueprint.route('/get-exam-user-report', methods=['GET'])
@admin_required
def get_exam_user_report_route():
    response_data, status_code = get_user_wise_report(request)
    return jsonify(response_data), status_code


@edu_blueprint.route('/get-exam-analytics', methods=['GET'])
@admin_required
def get_exam_analytics_route():
    response_data, status_code = get_exam_analytics(request)
    return jsonify(response_data), status_code


@edu_blueprint.route('/get-question-wrong-answers', methods=['GET'])
@admin_required
def get_question_wrong_answers_route():
    response_data, status_code = get_question_wrong_answers(request)
    return jsonify(response_data), status_code


@edu_blueprint.route('/get-answer-resources', methods=['GET'])
@admin_required
def get_answer_resources_route():
    response_data, status_code = get_resources_for_answer(request)
    return jsonify(response_data), status_code


@edu_blueprint.route('/get-descriptive-ai-analysis', methods=['GET'])
@admin_required
def get_descriptive_ai_analysis_route():
    response_data, status_code = get_descriptive_ai_analysis(request)
    return jsonify(response_data), status_code


@edu_blueprint.route('/update-exam-schedule', methods=['POST', 'PUT'])
@admin_required
def update_exam_schedule_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_institute_toggle(current_user, 'online'):
            return jsonify({"status": False, "statusMessage": "Online Test is disabled for this institute"}), 403
        if not check_admin_page_permission(current_user, 'Schedule Exam', 'edit'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot edit exam schedules"}), 403
    response_data, status_code = update_exam_schedule(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/add-question', methods=['POST'])
@admin_required
def add_question_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_admin_page_permission(current_user, 'Question', 'add'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot add questions"}), 403
    response_data, status_code = add_question(request)
    return jsonify(response_data), status_code


@edu_blueprint.route('/update-question/<question_id>', methods=['PUT'])
@admin_required
def update_question_route(question_id):
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_admin_page_permission(current_user, 'Question', 'edit'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot edit questions"}), 403
    from others.questions import update_question
    response_data, status_code = update_question(question_id, request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/get-questions-details', methods=['GET'])
@admin_required
def get_questions_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_admin_page_permission(current_user, 'Question', 'view'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot view questions"}), 403
    response_data, status_code = get_questions_details(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/add-categories', methods=['POST'])
@admin_required
def add_categories_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_admin_page_permission(current_user, 'Category', 'add'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot add categories"}), 403
    try:
        response_data, status_code = add_categories(request)
        return jsonify(response_data), status_code
    except Exception as exc:
        print(f"Unhandled add-categories error: {exc}", flush=True)
        return jsonify({
            "status": False,
            "statusMessage": f"Failed to add category: {str(exc)}"
        }), 500


@edu_blueprint.route('/update-category/<category_id>', methods=['PUT', 'OPTIONS'])
@admin_required
def update_category_route(category_id):
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_admin_page_permission(current_user, 'Category', 'edit'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot edit categories"}), 403
    try:
        from others.category import update_category
        response_data, status_code = update_category(category_id, request)
        return jsonify(response_data), status_code
    except Exception as exc:
        print(f"Unhandled update-category error: {exc}", flush=True)
        return jsonify({
            "status": False,
            "statusMessage": f"Failed to update category: {str(exc)}"
        }), 500

@edu_blueprint.route('/get-categories-list', methods=['GET'])
@admin_required
def get_categories_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_admin_page_permission(current_user, 'Category', 'view'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot view categories"}), 403
    response_data, status_code = get_categories_list(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/category-details', methods=['GET'])
@admin_required
def get_category_details_route():
    current_user = get_current_user_from_request()
    if not is_super_admin(current_user):
        if not check_admin_page_permission(current_user, 'Category', 'view'):
            return jsonify({"status": False, "statusMessage": "Permission denied: Cannot view categories"}), 403
    response_data, status_code = get_category_details(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/location-hierarchy', methods=['GET'])
@admin_required
def get_location_hierarchy():
    response_data, status_code = get_location_hierarchy_details(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/registered-countries', methods=['GET'])
@admin_required
def get_registered_countries():
    response_data, status_code = get_registered_countries_details(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/get-department-list', methods=['GET'])
@admin_required
def get_department_details():
    filter_by_institute = ('institute_id' in request.args) or ('institute' in request.args)
    institute_id = request.args.get('institute_id') or request.args.get('institute')
    response_data, status_code = get_institute_department_details(institute_id, filter_by_institute=filter_by_institute)
    return jsonify(response_data), status_code

@edu_blueprint.route('/get-teams-list', methods=['GET'])
@admin_required
def get_team_details():
    filter_by_institute = ('institute_id' in request.args) or ('institute' in request.args)
    institute_id = request.args.get('institute_id') or request.args.get('institute')
    response_data, status_code = get_institute_team_details(institute_id, filter_by_institute=filter_by_institute)
    return jsonify(response_data), status_code

@edu_blueprint.route('/get-subject-list', methods=['GET'])
@admin_required
def get_subject_details():
    filter_by_institute = ('institute_id' in request.args) or ('institute' in request.args)
    institute_id = request.args.get('institute_id') or request.args.get('institute')
    active_only = request.args.get('active_only', 'false').lower() in ('true', '1')
    response_data, status_code = get_institute_subject_details(institute_id, filter_by_institute=filter_by_institute, active_only=active_only)
    return jsonify(response_data), status_code

@edu_blueprint.route('/add-subject', methods=['POST'])
@admin_required
def add_subject_route():
    try:
        data = request.get_json(silent=True) or {}
        current_user_id = getattr(request, 'user_id', None)
        response_data, status_code = add_institute_subject(data, current_user_id=current_user_id)
        return jsonify(response_data), status_code
    except Exception as exc:
        print(f"Unhandled add-subject error: {exc}", flush=True)
        return jsonify({
            "status": False,
            "statusMessage": f"Failed to add subject: {str(exc)}"
        }), 500

@edu_blueprint.route('/update-subject/<subject_id>', methods=['PUT', 'OPTIONS'])
@admin_required
def update_subject_route(subject_id):
    try:
        data = request.get_json(silent=True) or {}
        current_user_id = getattr(request, 'user_id', None)
        response_data, status_code = update_institute_subject(subject_id, data, current_user_id=current_user_id)
        return jsonify(response_data), status_code
    except Exception as exc:
        print(f"Unhandled update-subject error: {exc}", flush=True)
        return jsonify({
            "status": False,
            "statusMessage": f"Failed to update subject: {str(exc)}"
        }), 500

@edu_blueprint.route('/delete-subject/<subject_id>', methods=['DELETE', 'OPTIONS'])
@admin_required
def delete_subject_route(subject_id):
    try:
        current_user_id = getattr(request, 'user_id', None)
        response_data, status_code = delete_institute_subject(subject_id, current_user_id=current_user_id)
        return jsonify(response_data), status_code
    except Exception as exc:
        print(f"Unhandled delete-subject error: {exc}", flush=True)
        return jsonify({
            "status": False,
            "statusMessage": f"Failed to delete subject: {str(exc)}"
        }), 500


@edu_blueprint.route('/superadmin-dashboard', methods=['GET'])
@super_admin_required
def superadmin_dashboard_route():
    try:
        response_data = superadmin_dashboard_details()
        return jsonify(response_data), 200
    except Exception as exc:
        return jsonify({"status": False, "statusMessage": str(exc)}), 500


@edu_blueprint.route('/admin-dashboard', methods=['GET'])
@admin_required
def admin_dashboard_route():
    institute_id = request.args.get('institute_id')
    response_data = admin_dashboard_details(institute_id)
    return jsonify(response_data), 200


@edu_blueprint.route('/user-dashboard', methods=['GET'])
@jwt_required
def user_dashboard_route():
    current_user = get_current_user_from_request()
    user_id = request.args.get('user_id')
    if current_user and not is_super_admin(current_user):
        if getattr(current_user, "user_role", None) == "admin":
            db = SQLiteDB()
            session = db.connect()
            requested_user = session.query(User).filter_by(user_id=user_id).first() if session and user_id else None
            if requested_user and requested_user.institute_id == current_user.institute_id:
                user_id = requested_user.user_id
            else:
                user_id = current_user.user_id
        else:
            user_id = current_user.user_id
    response_data = user_dashboard_details(user_id)
    return jsonify(response_data), 200


@edu_blueprint.route('/dashboard/users', methods=['GET'])
@admin_required
def dashboard_users_route():
    response_data = dashboard_users_list()
    return jsonify(response_data), 200

@edu_blueprint.route('/login', methods=['POST'])
def login():
    data = request.get_json(silent=True) or {}

    jwt_validator = JWTValidator(jwt_secret) 

    login_status, status_code = jwt_validator.login(data)
    return jsonify(login_status), status_code


@edu_blueprint.route('/refresh-token', methods=['POST'])
def refresh_token_route():
    jwt_validator = JWTValidator(jwt_secret)
    response_data, status_code = jwt_validator.refresh_token(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/session/validate', methods=['GET'])
@jwt_required
def validate_session_route():
    auth_header = request.headers.get("Authorization", "")
    token = auth_header.split(" ", 1)[1] if auth_header.startswith("Bearer ") else ""
    print(f"[Auth.validate] Authorization token received: {token[:12]}...", flush=True)
    user = get_current_user_from_request()
    if not user:
        print(f"[Auth.validate] User not resolved for token={token[:12]}...", flush=True)
        return jsonify({"status": False, "statusMessage": "Invalid session"}), 401
    print(f"[Auth.validate] Session valid for user_id={user.user_id}, email={user.email}", flush=True)
    
    db = SQLiteDB()
    session = db.connect()
    user_payload = {}
    if session:
        try:
            user_payload = get_user_profile_payload(session, user)
        finally:
            session.close()

    return jsonify({
        "status": True,
        "user": user_payload
    }), 200

@edu_blueprint.route('/logout', methods=['POST'])
@jwt_required
def logout():
    jwt_validator = JWTValidator(jwt_secret)
    logout_status, status_code = jwt_validator.logout(request)
    return jsonify(logout_status), status_code

@edu_blueprint.route('/session/heartbeat', methods=['POST'])
@jwt_required
def heartbeat_route():
    jwt_validator = JWTValidator(jwt_secret)
    hb_status, status_code = jwt_validator.heartbeat(request)
    return jsonify(hb_status), status_code

# ─────────────────────────────────────────────────────────────
# Demo Request Endpoints (Public - No JWT required for submit)
# ─────────────────────────────────────────────────────────────

@edu_blueprint.route('/demo-request', methods=['POST'])
def submit_demo_request_route():
    """Submit a new demo request (public endpoint - no auth required)"""
    data = request.json
    response_data, status_code = submit_demo_request(data)
    return jsonify(response_data), status_code

@edu_blueprint.route('/demo-requests', methods=['GET'])
@admin_required
def get_demo_requests_route():
    """Get all demo requests with pagination and filtering (admin only)"""
    response_data, status_code = get_demo_requests(request)
    return jsonify(response_data), status_code

@edu_blueprint.route('/demo-request/<request_id>', methods=['GET'])
@admin_required
def get_demo_request_details_route(request_id):
    """Get a single demo request by ID (admin only)"""
    response_data, status_code = get_demo_request_by_id(request_id)
    return jsonify(response_data), status_code

@edu_blueprint.route('/demo-request/<request_id>', methods=['PUT'])
@admin_required
def update_demo_request_route(request_id):
    """Update demo request status and notes (admin only)"""
    data = request.json
    response_data, status_code = update_demo_request_status(request_id, data)
    return jsonify(response_data), status_code

@edu_blueprint.route('/demo-request/<request_id>', methods=['DELETE'])
@admin_required
def delete_demo_request_route(request_id):
    """Delete a demo request (admin only)"""
    response_data, status_code = delete_demo_request(request_id)
    return jsonify(response_data), status_code

app = Flask(__name__)
# CORS(app, resources={r"/edu/api/*": {"origins": ["http://localhost:4200","http://192.168.1.5:4200" ]}}, supports_credentials=True)
# CORS(app, resources={r"/edu/api/*": {"origins": "*" }}, supports_credentials=True)

ALLOWED_ORIGINS = {
    "http://localhost:4200",
    "http://127.0.0.1:4200",
    "http://34.100.213.250:4200",
}

def is_allowed_origin(origin):
    if not origin:
        return False
    if origin in ALLOWED_ORIGINS:
        return True
    # Allow local LAN/Wi-Fi IPs (192.168.x.x, 10.x.x.x, 172.x.x.x)
    if origin.startswith("http://192.168.") or origin.startswith("http://10.") or origin.startswith("http://172."):
        return True
    return False

CORS(
    app,
    resources={
        r"/edu/api/*": {
            "origins": r"http://(localhost|127\.0\.0\.1|34\.100\.213\.250|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.\d+\.\d+\.\d+):4200",
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization", "X-Institute-Id", "X-Global-Institute-Id", "X-Skip-Institute-Context"],
        }
    },
    supports_credentials=True,
)

@app.after_request
def add_local_cors_headers(response):
    # Authenticated API data must not be reused across user or institute scopes.
    if (request.path or '').startswith('/edu/api/'):
        response.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, private'
        response.headers['Pragma'] = 'no-cache'
        response.headers['Expires'] = '0'
    origin = request.headers.get("Origin")
    if is_allowed_origin(origin):
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Access-Control-Allow-Credentials"] = "true"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization, X-Institute-Id, X-Global-Institute-Id, X-Skip-Institute-Context"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    return response

@app.errorhandler(Exception)
def handle_global_exception(e):
    if isinstance(e, HTTPException):
        response = jsonify({
            "status": False,
            "statusMessage": e.description or str(e)
        })
        response.status_code = e.code
        return add_local_cors_headers(response)

    print(f"Unhandled Exception: {e}")
    response = jsonify({"status": False, "statusMessage": f"Server error: {str(e)}"})
    response.status_code = 500
    return add_local_cors_headers(response)

app.register_blueprint(edu_blueprint)
if __name__ == '__main__':
    from jobs.pricing_sync_job import start_pricing_sync_scheduler
    start_pricing_sync_scheduler(run_immediately=False)
    app.run(debug=False, threaded=True, host='0.0.0.0', port=5001)
 



