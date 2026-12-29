import uuid
from sqlalchemy import (
     Column, Date, String, Unicode, UnicodeText, Integer, Boolean, DateTime, ForeignKey, Text, CheckConstraint, UniqueConstraint, Float, BigInteger, Numeric, Index, text
)
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.dialects.mssql import UNIQUEIDENTIFIER
from sqlalchemy.orm import relationship
import datetime

Base = declarative_base()

def generate_uuid():
     return str(uuid.uuid4())

class Institute(Base):
     __tablename__ = 'Institutes'
     institute_id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
     name = Column(String(255), nullable=False)
     short_name = Column(String(100))
     address = Column(String)
     country = Column(String)
     city = Column(String)
     state = Column(String)
     pincode = Column(Integer)
     email = Column(String)
     contact_no = Column(String)
     active_status = Column(Integer, default=1)
     is_deleted = Column(Boolean, default=0)

     primary_contact_person = Column(String(255))
     primary_contact_email = Column(String(255))
     primary_contact_phone = Column(String(50))
     website = Column(String(500))
     industry_type = Column(String(255))
     industry_sector = Column(String(255))
     max_users = Column(Integer, default=0)
     subscription_start = Column(Date)
     subscription_end = Column(Date)
     qa_character_limits = Column(String, default='[{"marks": 2, "character_limit": 450}, {"marks": 5, "character_limit": 1000}, {"marks": 10, "character_limit": 1500}]')
     allocated_credits = Column(Integer, default=0)
     credit_alert_threshold = Column(Integer, default=10)
     allow_online_test = Column(Boolean, default=1)
     allow_paper_test = Column(Boolean, default=1)

     created_by = Column(String)
     created_date = Column(DateTime, default=datetime.datetime.utcnow)
     updated_by = Column(String)
     updated_date = Column(DateTime)

     users = relationship("User", back_populates="institute")
     exams = relationship("Exam", back_populates="institute")

class Country(Base):
     __tablename__ = 'Countries'
     country_id = Column(String, primary_key=True, default=generate_uuid)
     country_name = Column(String, nullable=False)
     iso2 = Column(String, nullable=False, unique=True)
     iso3 = Column(String, nullable=False, unique=True)
     phone_code = Column(String, nullable=False)
     currency_code = Column(String, nullable=False)
     created_by = Column(String)
     created_date = Column(DateTime, default=datetime.datetime.utcnow)
     updated_by = Column(String)
     updated_date = Column(DateTime)

class State(Base):
     __tablename__ = 'States'
     state_id = Column(String, primary_key=True, default=generate_uuid)
     state_name = Column(String, nullable=False)
     state_code = Column(String)
     country_id = Column(String, ForeignKey('Countries.country_id'), nullable=False)
     created_by = Column(String)
     created_date = Column(DateTime, default=datetime.datetime.utcnow)
     updated_by = Column(String)
     updated_date = Column(DateTime)

class City(Base):
     __tablename__ = 'Cities'
     city_id = Column(String, primary_key=True, default=generate_uuid)
     city_name = Column(String, nullable=False)
     city_code = Column(String)
     state_id = Column(String, ForeignKey('States.state_id'))
     country_id = Column(String, ForeignKey('Countries.country_id'))
     created_by = Column(String)
     created_date = Column(DateTime, default=datetime.datetime.utcnow)
     updated_by = Column(String)
     updated_date = Column(DateTime)

class InstituteCampus(Base):
     __tablename__ = 'InstituteCampuses'
     campus_id = Column(String, primary_key=True, default=generate_uuid)
     institute_id = Column(String, ForeignKey('Institutes.institute_id'), nullable=False)
     # Keep campus names aligned with the production SQL Server column size.
     name = Column(String(255), nullable=False)
     address = Column(String(500))
     country_id = Column(String, ForeignKey('Countries.country_id'))
     state_id = Column(String, ForeignKey('States.state_id'))
     city_id = Column(String)
     # User-entered city text. city_id remains available for master-data references.
     city_name = Column(String(255))
     email = Column(String(255))
     phone = Column(String(50))
     pin_code = Column(String(20))
     is_primary = Column(String(50), default='0')
     active_status = Column(String(50), default='1')
     created_by = Column(String)
     created_date = Column(DateTime, default=datetime.datetime.utcnow)
     updated_by = Column(String)
     updated_date = Column(DateTime)

class InstituteDepartment(Base):
     __tablename__ = 'InstituteDepartments'
     department_id = Column(String, primary_key=True, default=generate_uuid)
     institute_id = Column(String, ForeignKey('Institutes.institute_id'), nullable=False)
     name = Column(String(255), nullable=False)
     active_status = Column(Integer, default=1)
     created_by = Column(String)
     created_date = Column(DateTime, default=datetime.datetime.utcnow)
     updated_by = Column(String)
     updated_date = Column(DateTime)

class InstituteTeam(Base):
     __tablename__ = 'InstituteTeams'
     team_id = Column(String, primary_key=True, default=generate_uuid)
     institute_id = Column(String, ForeignKey('Institutes.institute_id'), nullable=False)
     department_id = Column(String, ForeignKey('InstituteDepartments.department_id'), nullable=True)
     name = Column(String(255), nullable=False)
     active_status = Column(Integer, default=1)
     created_by = Column(String)
     created_date = Column(DateTime, default=datetime.datetime.utcnow)
     updated_by = Column(String)
     updated_date = Column(DateTime)

class IndustryType(Base):
     __tablename__ = 'IndustryTypes'
     type_id = Column(String, primary_key=True, default=generate_uuid)
     name = Column(String, nullable=False, unique=True)

class IndustrySector(Base):
     __tablename__ = 'IndustrySectors'
     sector_id = Column(String, primary_key=True, default=generate_uuid)
     type_id = Column(String, ForeignKey('IndustryTypes.type_id'), nullable=False)
     name = Column(String, nullable=False)

class Page(Base):
     __tablename__ = 'Pages'
     page_id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
     page_name = Column(String, nullable=False, unique=True)
     page_url = Column(String, nullable=False)
     parent_page_id = Column(String, ForeignKey('Pages.page_id'))
     menu_order = Column(Integer, default=0)
     icon_class = Column(String)
     description = Column(String)
     active_status = Column(Integer, default=1)
     created_by = Column(String)
     created_date = Column(DateTime, default=datetime.datetime.utcnow)
     updated_by = Column(String)
     updated_date = Column(DateTime)

class UserPageAccess(Base):
     __tablename__ = 'UserPageAccess'
     access_id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
     user_id = Column(String, ForeignKey('Users.user_id'), nullable=False)
     page_id = Column(String, ForeignKey('Pages.page_id'), nullable=False)
     can_view = Column(Integer, default=0)
     can_add = Column(Integer, default=0)
     can_edit = Column(Integer, default=0)
     can_delete = Column(Integer, default=0)
     created_by = Column(String)
     created_date = Column(DateTime, default=datetime.datetime.utcnow)
     updated_by = Column(String)
     updated_date = Column(DateTime)
	# UniqueConstraint('user_id', 'page_id', name='uix_user_page')

class User(Base):
     __tablename__ = 'Users'
     user_id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
     institute_id = Column(String, ForeignKey('Institutes.institute_id'))
     full_name = Column(String, nullable=False)
     user_name = Column(String, unique=True, nullable=False)
     email = Column(String, unique=True, nullable=False)
     user_role = Column(String, CheckConstraint("user_role IN ('admin', 'user')"), nullable=False)
     contact_no = Column(String)
     department_id = Column(String,  ForeignKey('InstituteDepartments.department_id'))
     team_id = Column(String, ForeignKey('InstituteTeams.team_id'))
     campus_id = Column(String, ForeignKey('InstituteCampuses.campus_id'))
     country_id = Column(String, ForeignKey('Countries.country_id'))
     state_id = Column(String, ForeignKey('States.state_id'))
     city_id = Column(String, ForeignKey('Cities.city_id'))
     contact_no = Column(String)
     joining_date = Column(DateTime)
     active_status = Column(Integer, default=1)
     is_deleted = Column(Boolean, default=0)
     created_by = Column(String)
     created_date = Column(DateTime, default=datetime.datetime.utcnow)
     updated_by = Column(String)
     updated_date = Column(DateTime)

     institute = relationship("Institute", back_populates="users")
     credentials = relationship("Credential", uselist=False, back_populates="user")
     sessions = relationship("AppSession", back_populates="user")
     answers = relationship("Answer", back_populates="user")

class Credential(Base):
     __tablename__ = 'Credentials'
     id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
     user_id = Column(String, ForeignKey('Users.user_id'), unique=True, nullable=False)
     password_hash = Column(String, nullable=False)
     created_date = Column(DateTime, default=datetime.datetime.utcnow)

     user = relationship("User", back_populates="credentials")

class AppSession(Base):
     __tablename__ = 'App_Session'
     id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
     user_id = Column(String, ForeignKey('Users.user_id'), nullable=False)
     token = Column(String, nullable=False)
     created_date = Column(DateTime, default=datetime.datetime.utcnow)
     expires_at = Column(DateTime)
     last_heartbeat = Column(DateTime, default=datetime.datetime.utcnow)

     user = relationship("User", back_populates="sessions")

class Exam(Base):
     __tablename__ = 'Exams'
     exam_id = Column(String(64), primary_key=True, default=generate_uuid)
     title = Column(Unicode(500), nullable=False)
     description = Column(UnicodeText)
     institute_id = Column(String, ForeignKey('Institutes.institute_id'), nullable=False)
     subject_id = Column(String)
     subject_name = Column(String)
     duration_mins = Column(Integer, default=10)
     total_questions = Column(Integer, default=0)
     number_of_attempts = Column(Integer, default=1)
     pass_mark = Column(Integer)
     start_time = Column(DateTime)
     end_time = Column(DateTime)
     published = Column(Integer, default=0)
     public_access = Column(Integer, default=0)
     created_by = Column(String)
     created_date = Column(DateTime, default=datetime.datetime.utcnow)
     updated_by = Column(String)
     updated_date = Column(DateTime)
     test_mode = Column(String, default='online')
     total_marks = Column(Integer)
     is_draft = Column(Integer, default=0)

     institute = relationship("Institute", back_populates="exams")
    #  questions = relationship("Question", back_populates="exam")
    #  answers = relationship("Answer", back_populates="exam")

class ExamSection(Base):
     __tablename__ = 'ExamSections'
     section_id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
     exam_id = Column(String, ForeignKey('Exams.exam_id'), nullable=False)
     name = Column(Unicode(500), nullable=False)
     sub_heading = Column(Unicode(500), nullable=True)
     instructions = Column(UnicodeText, nullable=True)
     question_type = Column(String, nullable=False)
     target_count = Column(Integer)
     max_questions_to_answer = Column(Integer, nullable=True)
     order_number = Column(Integer, default=1)
     created_date = Column(DateTime, default=datetime.datetime.utcnow)

class ExamMapping(Base):
     __tablename__ = 'ExamMapping'
     mapping_id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
     exam_id = Column(String, ForeignKey('Exams.exam_id'), nullable=False)
     category_id = Column(String, ForeignKey('Categories.category_id'), nullable=False)
     number_of_questions = Column(Integer)
     randomize_questions = Column(Integer)
     created_by = Column(String)
     created_date = Column(DateTime, default=datetime.datetime.utcnow)
     updated_by = Column(String)
     updated_date = Column(DateTime)

class ExamQuestionMapping(Base):
     __tablename__ = 'exam_question_mapping'
     map_id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
     exam_id = Column(String, ForeignKey('Exams.exam_id'), nullable=False)
     category_id = Column(String, ForeignKey('Categories.category_id'))
     question_id = Column(String, ForeignKey('Questions.question_id'), nullable=False)    
     section_id = Column(String, nullable=True)
     order_number = Column(Integer)
     

class ExamSchedule(Base):
     __tablename__ = 'ExamSchedules'
     schedule_id = Column(String(64), primary_key=True, default=generate_uuid)
     exam_id = Column(String, ForeignKey('Exams.exam_id'), nullable=False)
     title = Column(String)
     institute_id = Column(String, ForeignKey('Institutes.institute_id'), nullable=True)
     start_time = Column(DateTime, nullable=False)
     end_time = Column(DateTime, nullable=False)
     duration_mins = Column(Integer, default=10)
     total_questions = Column(Integer, default=0)
     pass_mark = Column(Integer, default=0)
     number_of_attempts = Column(Integer, default=1)
     published = Column(Integer, default=0)
     user_review = Column(Integer, default=0)
     # Controls repeat viewing of one submitted attempt; this is not a retake/attempt setting.
     multiple_review = Column(Boolean, nullable=False, default=False)
     review_mode = Column(String(32), default='no_review')
     # Admin-controlled student access gate used only by Manual Review.
     manual_review_enabled = Column(Boolean, nullable=False, default=False)
     review_at = Column(DateTime)
     review_end_at = Column(DateTime)
     show_score = Column(Boolean, default=True)
     show_correct_answers = Column(Boolean, default=True)
     show_student_answers = Column(Boolean, default=True)
     show_explanations = Column(Boolean, default=True)
     enable_microphone = Column(Boolean, nullable=False, default=True)
     enable_scan_text = Column(Boolean, nullable=False, default=True)
     enable_camera = Column(Boolean, nullable=False, default=True)
     timezone = Column(String(100), nullable=True)
     created_by = Column(String)
     created_date = Column(DateTime, default=datetime.datetime.utcnow)
     updated_by = Column(String)
     updated_date = Column(DateTime)
     is_deleted = Column(Boolean)

class ExamScheduleMapping(Base):
    __tablename__ = 'ExamScheduleMapping'
    mapping_id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
    schedule_id = Column(String, ForeignKey('ExamSchedules.schedule_id'), nullable=False)
    user_id = Column(String, ForeignKey('Users.user_id'))
    department_id = Column(String, ForeignKey('InstituteDepartments.department_id'))
    team_id = Column(String, ForeignKey('InstituteTeams.team_id'))
    campus_id = Column(String, ForeignKey('InstituteCampuses.campus_id'))
    created_by = Column(String)
    created_date = Column(DateTime, default=datetime.datetime.utcnow)
    updated_by = Column(String)
    updated_date = Column(DateTime)

    # # -- ensure exactly one target (user OR department OR team OR campus) is set
    # CHECK (
    #     (user_id IS NOT NULL) + (department_id IS NOT NULL) + (team_id IS NOT NULL) + (campus_id IS NOT NULL) = 1
    # ),
    # # -- prevent duplicate mappings for same schedule and target
    # UNIQUE(schedule_id, user_id, department_id, team_id, campus_id)


class PaperSchedule(Base):
    __tablename__ = 'PaperSchedules'
    schedule_id = Column(String(64), primary_key=True, default=generate_uuid)
    exam_id = Column(String(64), nullable=False)
    title = Column(String(255), nullable=False)
    institute_id = Column(String(64), nullable=True)
    start_time = Column(DateTime, nullable=True)
    end_time = Column(DateTime, nullable=True)
    duration_mins = Column(Integer, default=10)
    total_marks = Column(Integer, nullable=True)
    pass_mark = Column(Integer, nullable=True)
    total_questions = Column(Integer, default=0)
    number_of_attempts = Column(Integer, default=1)
    published = Column(Integer, default=1)
    status = Column(String(32), default='published')
    user_review = Column(Integer, default=0)
    multiple_review = Column(Boolean, nullable=False, default=False)
    review_mode = Column(String(32), default='no_review')
    manual_review_enabled = Column(Boolean, nullable=False, default=False)
    review_at = Column(DateTime, nullable=True)
    review_end_at = Column(DateTime, nullable=True)
    created_by = Column(String(255), nullable=True)
    created_date = Column(DateTime, default=datetime.datetime.utcnow)
    updated_by = Column(String(255), nullable=True)
    updated_date = Column(DateTime, nullable=True)
    is_deleted = Column(Boolean, default=False)


class PaperScheduleMapping(Base):
    __tablename__ = 'PaperScheduleMapping'
    mapping_id = Column(String(64), primary_key=True, default=generate_uuid)
    schedule_id = Column(String(64), nullable=False)
    user_id = Column(String(64), nullable=True)
    department_id = Column(String(64), nullable=True)
    team_id = Column(String(64), nullable=True)
    campus_id = Column(String(64), nullable=True)
    created_by = Column(String(255), nullable=True)
    created_date = Column(DateTime, default=datetime.datetime.utcnow)


class Question(Base):
     __tablename__ = 'Questions'
     question_id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
    #  institute_id = Column(String, ForeignKey('Institutes.institute_id'))
    #  exam_id = Column(String, ForeignKey('Exam.exam_id'))
     question_text = Column(UnicodeText, nullable=False)
     question_type = Column(String, CheckConstraint("question_type IN ('choose', 'multi', 'fill', 'descriptive', 'paragraph', 'case_study')"), nullable=False)
     marks = Column(Integer, default=1)
     marking_scheme = Column(UnicodeText, nullable=True)
     sub_questions = Column(UnicodeText, nullable=True)
     order_number = Column(Integer)
     created_by = Column(String)
     created_date = Column(DateTime, default=datetime.datetime.utcnow)
     updated_by = Column(String)
     updated_date = Column(DateTime)

    #  exam = relationship("Exam", back_populates="questions")
     options = relationship("Option", back_populates="question")
     answers = relationship("Answer", back_populates="question")
     media = relationship("QuestionMedia", back_populates="question", cascade="all, delete-orphan")

class QuestionMedia(Base):
     __tablename__ = 'QuestionMedia'
     media_id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
     question_id = Column(String, ForeignKey('Questions.question_id'), nullable=False)
     media_type = Column(String(50), nullable=False) # 'image', 'audio'
     file_url = Column(String(1000), nullable=False)
     gcs_path = Column(String(500), nullable=True)
     original_filename = Column(String(255), nullable=True)
     mime_type = Column(String(100), nullable=True)
     file_size = Column(Integer, nullable=True)
     caption = Column(String(500), nullable=True)
     order_number = Column(Integer, default=1)
     play_limit = Column(Integer, default=0)
     active_status = Column(Integer, default=1)
     created_by = Column(String)
     created_date = Column(DateTime, default=datetime.datetime.utcnow)
     updated_by = Column(String)
     updated_date = Column(DateTime)

     question = relationship("Question", back_populates="media")

class QuestionMapping(Base):
     __tablename__ = 'QuestionMapping'
     map_id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
     question_id = Column(String, ForeignKey('Questions.question_id'), nullable=False)
     category_id = Column(String, ForeignKey('Categories.category_id'), nullable=False)
     created_by = Column(String)
     created_date = Column(DateTime, default=datetime.datetime.utcnow)
     updated_by = Column(String)
     updated_date = Column(DateTime)

class Option(Base):
     __tablename__ = 'Options'
     options_id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
     question_id = Column(String, ForeignKey('Questions.question_id'), nullable=False)
     option_text = Column(UnicodeText, nullable=False)
     image_url = Column(String(1000), nullable=True)
     gcs_path = Column(String(500), nullable=True)
     is_correct = Column(Integer, default=0)
     order_number = Column(Integer, nullable=True)
     active_status = Column(Integer, default=1)

     question = relationship("Question", back_populates="options")
     answers = relationship("Answer", back_populates="selected_option")

class Answer(Base):
     __tablename__ = 'Answers'
     __table_args__ = (
         UniqueConstraint('attempt_id', 'question_id', name='uq_answers_attempt_question'),
     )
     answer_id = Column(String(50), primary_key=True, default=generate_uuid)
     user_id = Column(String, ForeignKey('Users.user_id'), nullable=False)
     schedule_id = Column(String, ForeignKey('ExamSchedules.schedule_id'), nullable=False)
     attempt_id = Column(String, ForeignKey('Exam_Attempts.attempt_id'), nullable=False)
     question_id = Column(String, ForeignKey('Questions.question_id'), nullable=False)
     selected_option_id = Column(String, ForeignKey('Options.options_id'))
     written_answer = Column(Text)
     is_correct = Column(Integer)
     marks_awarded = Column(Float, default=0.0)
     is_validated = Column(Integer, default=0)
     feedback = Column(Text)
     ai_marks = Column(Float)
     ai_confidence = Column(Integer)
     manual_review_required = Column(Integer, default=0)
     manual_marks = Column(Float)
     edit_reason = Column(Text)
     is_ignored = Column(Integer, default=0)
     created_by = Column(String, default='cac37fab-4de6-4792-969b-96e57e3c910a')
     created_date = Column(DateTime, default=datetime.datetime.utcnow)

     user = relationship("User", back_populates="answers")
    #  exam = relationship("Exam", back_populates="answers")
     question = relationship("Question", back_populates="answers")
     selected_option = relationship("Option", back_populates="answers")

class Setting(Base):
     __tablename__ = 'Settings'
     setting_id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
     ai_confidence_threshold = Column(Float, nullable=False, default=80.0)
     confidence_category_thresholds = Column(Text, nullable=True)
     updated_by = Column(String, ForeignKey('Users.user_id'))
     updated_at = Column(DateTime, default=datetime.datetime.utcnow)

class MarksHistory(Base):
     __tablename__ = 'MarksHistory'
     history_id = Column(String(50), primary_key=True, default=generate_uuid)
     answer_id = Column(String(50), ForeignKey('Answers.answer_id'), nullable=False)
     question_id = Column(String, nullable=True)
     marks_awarded = Column(Float, nullable=True)
     source = Column(String, nullable=True)
     edit_reason = Column(Text, nullable=True)
     updated_by = Column(String, ForeignKey('Users.user_id'), nullable=True)
     updated_date = Column(DateTime, default=datetime.datetime.utcnow)

class Exam_Attempt(Base):
    __tablename__ = 'Exam_Attempts'
    attempt_id = Column(String(50), primary_key=True, default=generate_uuid)
    schedule_id = Column(String, ForeignKey('ExamSchedules.schedule_id'), nullable=False)
    user_id = Column(String, ForeignKey('Users.user_id'), nullable=False)
    attempt_number = Column(Integer, default=1)
    started_date = Column(DateTime)
    submitted_date = Column(DateTime)
    review_opened_at = Column(DateTime)
    status = Column(String, CheckConstraint("status IN ('not_started', 'in_progress', 'submitted', 'evaluated', 'failed')"), default='not_started')
    score = Column(Float, nullable=True, default=None)
    percentage = Column(Float)
    feedback = Column(Text)
    remaining_seconds = Column(Integer)

class ExamReviewComments(Base):
    __tablename__ = 'ExamReviewComments'
    comment_id = Column(String(50), primary_key=True, default=generate_uuid)
    attempt_id = Column(String, ForeignKey('Exam_Attempts.attempt_id'), nullable=False)
    question_id = Column(String, ForeignKey('Questions.question_id'), nullable=False)
    reviewer_id = Column(String)
    
    # ── YOUR NEW STRUCTURED MODEL FIELDS ──
    topic = Column(String)         # e.g., "Enzyme Classification"
    issue = Column(Text)           # e.g., "Stated that enzymes are classified as carbohydrates"
    label = Column(String)         # e.g., "Correct" / "Needed" / "Complete"
    statement = Column(Text)       # e.g., "Enzymes are typically proteins, not carbohydrates."
    
    comment_text = Column(Text, nullable=False) # kept for backwards compatibility
    category = Column(String)      # "missing" | "incorrect" | "incomplete"
    action = Column(String)
    regions = Column(Text, nullable=True)  # JSON list of {"page": int, "box_2d": [ymin, xmin, ymax, xmax]}
    is_deleted = Column(Integer, default=0)
    created_by = Column(String, ForeignKey('Users.user_id'), default='cac37fab-4de6-4792-969b-96e57e3c910a')
    created_date = Column(DateTime, default=datetime.datetime.utcnow)
    updated_date = Column(DateTime)
    updated_by = Column(String, ForeignKey('Users.user_id'))
    edit_reason = Column(Text)
    edited_by = Column(String, ForeignKey('Users.user_id'))
    edited_at = Column(DateTime)


class ExamReviewCommentsHistory(Base):
     __tablename__ = 'ExamReviewCommentsHistory'
     history_id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
     comment_id = Column(String, ForeignKey('ExamReviewComments.comment_id'), nullable=False)
     attempt_id = Column(String, ForeignKey('Exam_Attempts.attempt_id'))
     question_id = Column(String, ForeignKey('Questions.question_id'))
     comment_text = Column(Text, nullable=False)
     category = Column(String)
     action = Column(String)
     is_deleted = Column(Integer, default=0)
     created_by = Column(String, ForeignKey('Users.user_id'))
     created_date = Column(DateTime, default=datetime.datetime.utcnow)
     updated_by = Column(String, ForeignKey('Users.user_id'))
     updated_date = Column(DateTime)
     edit_reason = Column(Text)
     edited_by = Column(String, ForeignKey('Users.user_id'))
     edited_at = Column(DateTime)

class Categories(Base):
    __tablename__ = 'Categories'
    category_id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
    name = Column(String, nullable=False)
    subject = Column(String)
    description = Column(Text)
    institute_id = Column(String, ForeignKey('Institutes.institute_id'))
    type = Column(String)
    answer_by = Column(String)
    evaluation = Column(String)
    active_status = Column(Integer, default=1)
    mark_each_question = Column(Integer)
    public_access = Column(Integer, default=0)
    created_by = Column(String)
    created_date = Column(DateTime, default=datetime.datetime.utcnow)
    updated_by = Column(String)
    updated_date = Column(DateTime)
    is_deleted = Column(Boolean)

Category = Categories

class CategoriesDepartments(Base):
    __tablename__ = 'CategoriesDepartments'
    id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
    department_id = Column(String)
    category_id = Column(String, ForeignKey('Categories.category_id'), nullable=False)
    name = Column(String)
    active_status = Column(Integer, default=1)
    created_by = Column(String)
    created_date = Column(DateTime, default=datetime.datetime.utcnow)
    updated_by = Column(String)
    updated_date = Column(DateTime)

class CategoriesTeams(Base):
    __tablename__ = 'CategoriesTeams'
    id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
    team_id = Column(String)
    category_id = Column(String, ForeignKey('Categories.category_id'), nullable=False)
    name = Column(String)
    active_status = Column(Integer, default=1)
    created_by = Column(String)
    created_date = Column(DateTime, default=datetime.datetime.utcnow)
    updated_by = Column(String)
    updated_date = Column(DateTime)

class openai_requests(Base):
     __tablename__ = 'openai_requests'
     request_id  = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
     id = Column(String)
     endpoint = Column(String)
     session_id = Column(String)
     model = Column(String)
     prompt = Column(String)
     response = Column(String)
     request_payload = Column(String)
     response_payload = Column(String)
     service_tier = Column(String)
     system_fingerprint = Column(String)
     role = Column(String)
     content = Column(String)
     finish_reason = Column(String)
     status_code = Column(Integer)
     error_message = Column(String)
     prompt_tokens = Column(Integer)
     completion_tokens = Column(Integer)
     total_tokens = Column(Integer)
     cached_input_tokens = Column(Integer, nullable=False, default=0)
     latency_ms = Column(Integer)
     estimated_cost = Column(Float)
     pricing_version_id = Column(UNIQUEIDENTIFIER(as_uuid=False), ForeignKey('AI_Model_Pricing_Versions.pricing_version_id'), nullable=True)
     applied_input_rate = Column(Numeric(18, 8), nullable=True)
     applied_output_rate = Column(Numeric(18, 8), nullable=True)
     applied_cached_input_rate = Column(Numeric(18, 8), nullable=True)
     input_cost_usd = Column(Numeric(28, 12), nullable=True)
     output_cost_usd = Column(Numeric(28, 12), nullable=True)
     cached_input_cost_usd = Column(Numeric(28, 12), nullable=True)
     total_cost_usd = Column(Numeric(28, 12), nullable=True)
     cost_status = Column(String(32), nullable=False, default='PENDING_PRICING')
     cost_unavailable_reason = Column(String(500), nullable=True)
     feature_name = Column(String(100))
     credits_consumed = Column(Integer, default=0)
     institute_id = Column(String)
     exam_id = Column(String(64), nullable=True)
     schedule_id = Column(String(64), nullable=True)
     test_type = Column(String(32), nullable=True)
     student_id = Column(String(64), nullable=True)
     attempt_id = Column(String(64), nullable=True)
     page_count = Column(Integer, nullable=True)
     created_by = Column(String)
     created_date = Column(DateTime, default=datetime.datetime.now)

class AIPageTokenUsage(Base):
     __tablename__ = 'ai_page_token_usage'
     id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
     request_id = Column(String(64), nullable=False)
     institute_id = Column(String(64), nullable=True)
     exam_id = Column(String(64), nullable=True)
     schedule_id = Column(String(64), nullable=True)
     student_id = Column(String(64), nullable=True)
     attempt_id = Column(String(64), nullable=True)
     feature_name = Column(String(100), nullable=True)
     page_number = Column(Integer, nullable=False)
     input_tokens = Column(Integer, default=0)
     output_tokens = Column(Integer, default=0)
     total_tokens = Column(Integer, default=0)
     cached_input_tokens = Column(Integer, nullable=False, default=0)
     pricing_version_id = Column(UNIQUEIDENTIFIER(as_uuid=False), ForeignKey('AI_Model_Pricing_Versions.pricing_version_id'), nullable=True)
     input_cost_usd = Column(Numeric(28, 12), nullable=True)
     output_cost_usd = Column(Numeric(28, 12), nullable=True)
     cached_input_cost_usd = Column(Numeric(28, 12), nullable=True)
     total_cost_usd = Column(Numeric(28, 12), nullable=True)
     cost_status = Column(String(32), nullable=False, default='PENDING_PRICING')
     created_date = Column(DateTime, default=datetime.datetime.utcnow)

class DemoRequest(Base):
     """
     Table to store demo request form submissions from potential customers.
     Fields map to the "Request a Demo" form in the frontend.
     """
     __tablename__ = 'DemoRequests'
     request_id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
     
     # Personal Information
     first_name = Column(String, nullable=False)
     last_name = Column(String, nullable=False)
     email = Column(String, nullable=False)
     phone = Column(String)
     
     # Organization Details
     organization_name = Column(String, nullable=False)
     role = Column(String)  # admin, it-head, dean, instructor, hr, other
     team_size = Column(String)  # 1-50, 51-200, 201-1000, 1001-5000, 5000+
     source = Column(String)  # search, social, referral, event, other
     
     # Additional Information
     requirements = Column(Text)
     
     # Status tracking
     status = Column(String, default='pending')  # pending, contacted, demo_scheduled, converted, rejected
     assigned_to = Column(String, ForeignKey('Users.user_id'))
     notes = Column(Text)
     
     # Terms agreement
     agreed_to_terms = Column(Boolean, default=False)
     
     # Audit fields
     created_date = Column(DateTime, default=datetime.datetime.utcnow)
     updated_by = Column(String)
     updated_date = Column(DateTime)

class ExamsDepartments(Base):
    __tablename__ = 'ExamsDepartments'
    id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
    exam_id = Column(String, ForeignKey('Exams.exam_id'), nullable=False)
    department_id = Column(String)
    created_by = Column(String)
    created_date = Column(DateTime, default=datetime.datetime.utcnow)

class ExamsTeams(Base):
    __tablename__ = 'ExamsTeams'
    id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
    exam_id = Column(String, ForeignKey('Exams.exam_id'), nullable=False)
    team_id = Column(String)
    created_by = Column(String)
    created_date = Column(DateTime, default=datetime.datetime.utcnow)

class QuestionPaperUserAssignment(Base):
    __tablename__ = 'QuestionPaperUserAssignments'
    assignment_id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
    exam_id = Column(String, ForeignKey('Exams.exam_id'), nullable=False)
    user_id = Column(String, ForeignKey('Users.user_id'), nullable=False)
    created_by = Column(String)
    created_date = Column(DateTime, default=datetime.datetime.utcnow)

    __table_args__ = (
        UniqueConstraint('exam_id', 'user_id', name='uq_question_paper_user_assignment'),
    )

class AnswerSheetPage(Base):
    __tablename__ = 'AnswerSheetPages'
    page_id = Column(String(50), primary_key=True, default=generate_uuid)
    attempt_id = Column(String, ForeignKey('Exam_Attempts.attempt_id'), nullable=False)
    page_number = Column(Integer, nullable=False)
    image_path = Column(String(500), nullable=False)
    created_date = Column(DateTime, default=datetime.datetime.utcnow)

class Subject(Base):
    __tablename__ = 'Subjects'
    subject_id = Column(String, primary_key=True, default=generate_uuid)
    institute_id = Column(String, ForeignKey('Institutes.institute_id'), nullable=False)
    subject_name = Column(String(255), nullable=False)
    created_by = Column(String)
    created_date = Column(DateTime, default=datetime.datetime.utcnow)
    updated_by = Column(String)
    updated_date = Column(DateTime)
    active_status = Column(Integer, default=1)
    is_deleted = Column(Boolean, default=0)

class InstituteCreditTransaction(Base):
    __tablename__ = 'Institute_Credit_Transactions'
    transaction_id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
    institute_id = Column(String(64), nullable=False, index=True)
    transaction_type = Column(String(32), nullable=False)  # 'ADDITION', 'DEDUCTION'
    credits = Column(BigInteger, nullable=False)           # +credits for ADD, -credits for DEDUCT
    previous_balance = Column(BigInteger, default=0)
    new_balance = Column(BigInteger, default=0)
    reason = Column(String(500), nullable=True)
    performed_by = Column(String(100), default='Super Admin')
    created_date = Column(DateTime, default=datetime.datetime.utcnow)

class AICreditNotification(Base):
    __tablename__ = 'AI_Credit_Notifications'
    notification_id = Column(String(36), primary_key=True, default=generate_uuid)
    institute_id = Column(String(64), nullable=False, index=True)
    event_type = Column(String(64), nullable=False)          # 'LOW_BALANCE', 'CRITICAL_BALANCE', 'EXHAUSTED', 'ALLOCATION', 'RENEWAL', 'ADJUSTMENT'
    severity = Column(String(32), nullable=False)            # 'INFO', 'WARNING', 'CRITICAL', 'EXHAUSTED'
    title = Column(String(255), nullable=False)
    message = Column(String(1000), nullable=False)
    credits_amount = Column(BigInteger, nullable=True)
    remaining_credits = Column(BigInteger, nullable=True)
    allocated_credits = Column(BigInteger, nullable=True)
    is_read = Column(Boolean, default=False, nullable=False)
    read_at = Column(DateTime, nullable=True)
    read_by = Column(String(64), nullable=True)
    created_by = Column(String(100), default='System')
    created_date = Column(DateTime, default=datetime.datetime.utcnow)


class AIPricingSyncLog(Base):
    __tablename__ = 'AI_Pricing_Sync_Logs'
    sync_id = Column(UNIQUEIDENTIFIER(as_uuid=False), primary_key=True, default=generate_uuid)
    provider = Column(String(64), nullable=False, default='openai')
    source_url = Column(String(500), nullable=True)
    started_at = Column(DateTime, nullable=False, default=datetime.datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    status = Column(String(32), nullable=False)
    is_verified_update = Column(Boolean, nullable=False, default=False)
    models_discovered = Column(Integer, nullable=False, default=0)
    new_models_count = Column(Integer, nullable=False, default=0)
    price_changes_count = Column(Integer, nullable=False, default=0)
    discontinued_count = Column(Integer, nullable=False, default=0)
    pending_approvals_count = Column(Integer, nullable=False, default=0)
    rejected_count = Column(Integer, nullable=False, default=0)
    error_message = Column(Text, nullable=True)
    triggered_by = Column(String(64), nullable=False, default='scheduler')


class AIModelPricingVersion(Base):
    __tablename__ = 'AI_Model_Pricing_Versions'
    pricing_version_id = Column(UNIQUEIDENTIFIER(as_uuid=False), primary_key=True, default=generate_uuid)
    provider = Column(String(64), nullable=False, default='openai')
    model_id = Column(String(128), nullable=False)
    model_display_name = Column(String(200), nullable=True)
    processing_tier = Column(String(32), nullable=False, default='standard')
    context_tier = Column(String(64), nullable=False, default='default')
    context_min_tokens = Column(Integer, nullable=True)
    context_max_tokens = Column(Integer, nullable=True)
    input_price_per_m = Column(Numeric(18, 8), nullable=False)
    output_price_per_m = Column(Numeric(18, 8), nullable=False)
    cached_input_price_per_m = Column(Numeric(18, 8), nullable=True)
    extra_rates_json = Column(Text, nullable=True)
    currency = Column(String(10), nullable=False, default='USD')
    effective_start = Column(DateTime, nullable=False, default=datetime.datetime.utcnow)
    effective_end = Column(DateTime, nullable=True)
    is_active = Column(Boolean, nullable=False, default=True)
    verification_status = Column(String(32), nullable=False, default='VERIFIED')
    source_url = Column(String(500), nullable=False)
    sync_id = Column(UNIQUEIDENTIFIER(as_uuid=False), ForeignKey('AI_Pricing_Sync_Logs.sync_id'), nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.datetime.utcnow)
    approved_by = Column(String(64), nullable=True)
    approved_at = Column(DateTime, nullable=True)
    notes = Column(String(500), nullable=True)

    __table_args__ = (
        CheckConstraint('effective_end IS NULL OR effective_end >= effective_start', name='CK_AIMPV_EffectiveRange'),
        CheckConstraint(
            'input_price_per_m >= 0 AND output_price_per_m >= 0 AND (cached_input_price_per_m IS NULL OR cached_input_price_per_m >= 0)',
            name='CK_AIMPV_RatesNonNegative',
        ),
        Index(
            'UX_AIMPV_Active_Current',
            'provider', 'model_id', 'processing_tier', 'context_tier',
            unique=True,
            mssql_where=text("effective_end IS NULL AND verification_status = 'VERIFIED' AND is_active = 1"),
            sqlite_where=text("effective_end IS NULL AND verification_status = 'VERIFIED' AND is_active = 1"),
        ),
    )


_UNICODE_SCHEMA_VERIFIED = False


def ensure_unicode_schema(session):
    """Ensure SQL Server text/varchar columns for exams, sections, questions, and options are NVARCHAR."""
    global _UNICODE_SCHEMA_VERIFIED
    if _UNICODE_SCHEMA_VERIFIED or not session:
        return

    from sqlalchemy import text

    targets = [
        ("Exams", "title", "NVARCHAR(500)", "NOT NULL"),
        ("Exams", "description", "NVARCHAR(MAX)", "NULL"),
        ("ExamSections", "name", "NVARCHAR(500)", "NOT NULL"),
        ("ExamSections", "sub_heading", "NVARCHAR(500)", "NULL"),
        ("ExamSections", "instructions", "NVARCHAR(MAX)", "NULL"),
        ("Questions", "question_text", "NVARCHAR(MAX)", "NOT NULL"),
        ("Options", "option_text", "NVARCHAR(MAX)", "NOT NULL"),
    ]

    all_ok = True
    for table, col, target_type, nullable in targets:
        try:
            row = session.execute(
                text(
                    "SELECT DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS "
                    "WHERE TABLE_NAME = :t AND COLUMN_NAME = :c"
                ),
                {"t": table, "c": col},
            ).fetchone()
            if not row:
                continue
            dtype = str(row[0] or "").lower()
            if dtype == "text":
                # SQL Server cannot alter TEXT directly to NVARCHAR(MAX); convert TEXT -> VARCHAR(MAX) -> NVARCHAR(MAX)
                session.execute(text(f"ALTER TABLE [{table}] ALTER COLUMN [{col}] VARCHAR(MAX) {nullable}"))
                session.execute(text(f"ALTER TABLE [{table}] ALTER COLUMN [{col}] {target_type} {nullable}"))
                session.commit()
                print(f"[ensure_unicode_schema] Upgraded {table}.{col} (text -> {target_type})", flush=True)
            elif dtype == "varchar":
                session.execute(text(f"ALTER TABLE [{table}] ALTER COLUMN [{col}] {target_type} {nullable}"))
                session.commit()
                print(f"[ensure_unicode_schema] Upgraded {table}.{col} (varchar -> {target_type})", flush=True)
        except Exception as err:
            all_ok = False
            session.rollback()
            print(f"[ensure_unicode_schema] Failed upgrading {table}.{col}: {err}", flush=True)

    if all_ok:
        _UNICODE_SCHEMA_VERIFIED = True



