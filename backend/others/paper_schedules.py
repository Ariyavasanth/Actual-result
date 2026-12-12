from db.models import (
    Base,
    Exam,
    PaperSchedule,
    PaperScheduleMapping,
    Institute,
    User,
    InstituteDepartment,
    InstituteTeam,
    ExamSection,
    Exam_Attempt,
    ExamQuestionMapping,
    Question,
    Option,
    AnswerSheetPage,
    Answer,
    MarksHistory,
    Setting,
    ExamReviewComments,
    Subject,
    ExamsDepartments,
    ExamsTeams,
)
from db.db import SQLiteDB
import sys
import uuid
import datetime
from others.examschedule import (
    _as_bool,
    _format_utc_iso,
    _review_settings,
)
from sqlalchemy import func, or_, String, text
from others.exams import _batch_exam_question_and_mark_stats


def _extract_paper_review_payload(data, defaults=None):
    """Reuse ExamSchedule review normalization for PaperSchedule."""
    defaults = defaults or {}
    settings = _review_settings(data, defaults)
    multiple_review = _as_bool(
        data.get("multiple_review", data.get("multiplereview", data.get("multipleReview"))),
        defaults.get("multiple_review", False),
    )
    manual_review_enabled = _as_bool(
        data.get("manual_review_enabled", data.get("manualReviewEnabled")),
        defaults.get("manual_review_enabled", False),
    )
    return {
        "user_review": 1 if settings["instant_review"] else 0,
        "instant_review": settings["instant_review"],
        "multiple_review": multiple_review,
        "review_mode": settings["review_mode"],
        "manual_review_enabled": manual_review_enabled if settings["review_mode"] in ("manual", "no_review") else False,
        "review_at": settings["review_at"],
        "review_end_at": settings["review_end_at"],
    }


def _ensure_paper_schedule_tables(session):
    """Ensure PaperSchedules and PaperScheduleMapping tables exist in the database."""
    try:
        session.execute(text("""
            IF OBJECT_ID('PaperSchedules', 'U') IS NULL
            BEGIN
                CREATE TABLE PaperSchedules (
                    schedule_id NVARCHAR(64) NOT NULL PRIMARY KEY,
                    exam_id NVARCHAR(64) NOT NULL,
                    title NVARCHAR(255) NOT NULL,
                    institute_id NVARCHAR(64) NULL,
                    start_time DATETIME NULL,
                    end_time DATETIME NULL,
                    duration_mins INT NULL,
                    total_marks INT NULL,
                    pass_mark INT NULL,
                    total_questions INT NULL,
                    number_of_attempts INT NULL,
                    published INT DEFAULT 1,
                    status NVARCHAR(32) DEFAULT 'published',
                    user_review INT DEFAULT 0,
                    multiple_review BIT NOT NULL DEFAULT 0,
                    review_mode NVARCHAR(32) DEFAULT 'no_review',
                    manual_review_enabled BIT NOT NULL DEFAULT 0,
                    review_at DATETIME NULL,
                    review_end_at DATETIME NULL,
                    created_by NVARCHAR(255) NULL,
                    created_date DATETIME DEFAULT GETUTCDATE(),
                    updated_by NVARCHAR(255) NULL,
                    updated_date DATETIME NULL,
                    is_deleted BIT DEFAULT 0
                );
            END;
            IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('PaperSchedules') AND name = 'user_review')
                ALTER TABLE PaperSchedules ADD user_review INT DEFAULT 0;
            IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('PaperSchedules') AND name = 'multiple_review')
                ALTER TABLE PaperSchedules ADD multiple_review BIT NOT NULL CONSTRAINT DF_PaperSchedules_multiple_review DEFAULT (0) WITH VALUES;
            IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('PaperSchedules') AND name = 'review_mode')
                ALTER TABLE PaperSchedules ADD review_mode NVARCHAR(32) DEFAULT 'no_review';
            IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('PaperSchedules') AND name = 'manual_review_enabled')
                ALTER TABLE PaperSchedules ADD manual_review_enabled BIT NOT NULL CONSTRAINT DF_PaperSchedules_manual_review_enabled DEFAULT (0) WITH VALUES;
            IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('PaperSchedules') AND name = 'review_at')
                ALTER TABLE PaperSchedules ADD review_at DATETIME NULL;
            IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('PaperSchedules') AND name = 'review_end_at')
                ALTER TABLE PaperSchedules ADD review_end_at DATETIME NULL;
        """))
        session.commit()
    except Exception as e1:
        session.rollback()
        print(f"[_ensure_paper_schedule_tables] DDL PaperSchedules warning: {e1}", flush=True)

    try:
        session.execute(text("""
            IF OBJECT_ID('PaperScheduleMapping', 'U') IS NULL
            BEGIN
                CREATE TABLE PaperScheduleMapping (
                    mapping_id NVARCHAR(64) NOT NULL PRIMARY KEY,
                    schedule_id NVARCHAR(64) NOT NULL,
                    user_id NVARCHAR(64) NULL,
                    department_id NVARCHAR(64) NULL,
                    team_id NVARCHAR(64) NULL,
                    campus_id NVARCHAR(64) NULL,
                    created_by NVARCHAR(255) NULL,
                    created_date DATETIME DEFAULT GETUTCDATE()
                );
            END;
        """))
        session.commit()
    except Exception as e2:
        session.rollback()
        print(f"[_ensure_paper_schedule_tables] DDL PaperScheduleMapping warning: {e2}", flush=True)

    try:
        bind = session.bind
        PaperSchedule.__table__.create(bind, checkfirst=True)
        PaperScheduleMapping.__table__.create(bind, checkfirst=True)
    except Exception:
        pass


def publish_paper_schedule(request, current_user=None):
    """
    Publishes a question paper by creating a row in PaperSchedules (separate table)
    and mapping assigned candidates in PaperScheduleMapping.
    Online Test is completely untouched.
    """
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    _ensure_paper_schedule_tables(session)

    try:
        data = request.get_json(silent=True) or {}
        master_exam_id = data.get("template_id") or data.get("exam_id")
        if not master_exam_id:
            session.close()
            return {"statusMessage": "Master question paper (template_id) is required", "status": False}, 400

        # Verify master question paper exists
        master_exam = session.query(Exam).filter(Exam.exam_id == str(master_exam_id).strip()).first()
        if not master_exam:
            session.close()
            return {"statusMessage": "Selected master question paper does not exist", "status": False}, 404

        title = (data.get("scheduler_name") or data.get("title") or master_exam.title or "").strip()
        institute_id = data.get("institute_id") or master_exam.institute_id
        duration_mins = int(data.get("duration_minutes") or data.get("duration_mins") or master_exam.duration_mins or 10)
        total_marks = data.get("total_marks")
        if total_marks is not None:
            try:
                total_marks = int(total_marks)
            except Exception:
                total_marks = master_exam.total_marks
        else:
            total_marks = master_exam.total_marks

        pass_mark = data.get("pass_mark")
        if pass_mark is not None:
            try:
                pass_mark = int(pass_mark)
            except Exception:
                pass_mark = master_exam.pass_mark
        else:
            pass_mark = master_exam.pass_mark

        total_questions = int(data.get("total_questions") or master_exam.total_questions or 0)
        number_of_attempts = int(data.get("number_of_attempts") or master_exam.number_of_attempts or 1)

        start_time = None
        raw_start = data.get("start_time") or data.get("start_date")
        if raw_start:
            try:
                start_time = datetime.datetime.fromisoformat(str(raw_start).replace("Z", "+00:00"))
            except Exception:
                start_time = datetime.datetime.utcnow()
        else:
            start_time = datetime.datetime.utcnow()

        end_time = None
        raw_end = data.get("end_time") or data.get("end_date")
        if raw_end:
            try:
                end_time = datetime.datetime.fromisoformat(str(raw_end).replace("Z", "+00:00"))
            except Exception:
                end_time = start_time + datetime.timedelta(minutes=duration_mins)
        else:
            end_time = start_time + datetime.timedelta(minutes=duration_mins)

        created_by_user = None
        if current_user and getattr(current_user, "user_id", None):
            created_by_user = str(current_user.user_id)
        elif data.get("created_by"):
            created_by_user = str(data.get("created_by"))

        try:
            review_cfg = _extract_paper_review_payload(data)
        except ValueError as rv_err:
            session.close()
            return {"statusMessage": str(rv_err), "status": False}, 400

        new_schedule_id = str(uuid.uuid4())
        new_schedule = PaperSchedule(
            schedule_id=new_schedule_id,
            exam_id=str(master_exam.exam_id),
            title=title,
            institute_id=str(institute_id) if institute_id else None,
            start_time=start_time,
            end_time=end_time,
            duration_mins=duration_mins,
            total_marks=total_marks,
            pass_mark=pass_mark,
            total_questions=total_questions,
            number_of_attempts=number_of_attempts,
            published=1,
            status="published",
            user_review=review_cfg["user_review"],
            multiple_review=review_cfg["multiple_review"],
            review_mode=review_cfg["review_mode"],
            manual_review_enabled=review_cfg["manual_review_enabled"],
            review_at=review_cfg["review_at"],
            review_end_at=review_cfg["review_end_at"],
            created_by=created_by_user,
            created_date=datetime.datetime.utcnow(),
            is_deleted=False,
        )
        session.add(new_schedule)
        session.flush()

        # Map assigned users
        assigned_user_ids = data.get("assigned_user_ids") or []
        for uid in assigned_user_ids:
            if uid:
                session.add(
                    PaperScheduleMapping(
                        mapping_id=str(uuid.uuid4()),
                        schedule_id=new_schedule_id,
                        user_id=str(uid),
                        created_by=created_by_user,
                    )
                )

        # Map departments
        departments = data.get("departments") or []
        for did in departments:
            if did and did != "ALL":
                session.add(
                    PaperScheduleMapping(
                        mapping_id=str(uuid.uuid4()),
                        schedule_id=new_schedule_id,
                        department_id=str(did),
                        created_by=created_by_user,
                    )
                )

        # Map teams
        teams = data.get("teams") or []
        for tid in teams:
            if tid and tid != "ALL":
                session.add(
                    PaperScheduleMapping(
                        mapping_id=str(uuid.uuid4()),
                        schedule_id=new_schedule_id,
                        team_id=str(tid),
                        created_by=created_by_user,
                    )
                )

        saved_exam_id = str(master_exam.exam_id)
        session.commit()
        session.close()

        return {
            "status": True,
            "statusMessage": "Question paper published successfully",
            "schedule_id": new_schedule_id,
            "data": {
                "schedule_id": new_schedule_id,
                "exam_id": saved_exam_id,
                "title": title,
            },
        }, 200

    except Exception as e:
        session.rollback()
        session.close()
        print(f"Error in publish_paper_schedule: {e}", flush=True)
        return {"status": False, "statusMessage": f"Failed to publish paper schedule: {str(e)}"}, 500


def get_paper_schedules(request, current_user=None):
    """
    Fetches published question paper schedules from PaperSchedules table.
    Enriches with master question paper details (sections, questions, subject, institute).
    """
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    _ensure_paper_schedule_tables(session)

    try:
        args = getattr(request, "args", {}) or {}
        filter_conds = [
            or_(
                PaperSchedule.is_deleted == False,
                PaperSchedule.is_deleted == None,
                PaperSchedule.is_deleted == 0,
            )
        ]

        if args.get("schedule_id"):
            filter_conds.append(func.cast(PaperSchedule.schedule_id, String) == str(args.get("schedule_id")).strip())

        if args.get("exam_id"):
            filter_conds.append(func.cast(PaperSchedule.exam_id, String) == str(args.get("exam_id")).strip())

        inst_arg = args.get("institute_id")
        if inst_arg:
            inst_ids = [i.strip() for i in str(inst_arg).split(",") if i.strip()]
            if inst_ids:
                filter_conds.append(
                    or_(
                        func.cast(PaperSchedule.institute_id, String).in_(inst_ids),
                        PaperSchedule.institute_id == None,
                        PaperSchedule.institute_id == "",
                    )
                )

        subj_arg = args.get("subject_id")
        if subj_arg:
            subj_ids = [s.strip() for s in str(subj_arg).split(",") if s.strip()]
            if subj_ids:
                matching_exam_ids = [
                    str(eid)
                    for (eid,) in session.query(Exam.exam_id)
                    .filter(func.cast(Exam.subject_id, String).in_(subj_ids))
                    .all()
                ]
                if not matching_exam_ids:
                    return {"status": True, "data": []}, 200
                filter_conds.append(func.cast(PaperSchedule.exam_id, String).in_(matching_exam_ids))

        schedules = session.query(PaperSchedule).filter(*filter_conds).order_by(PaperSchedule.created_date.desc()).all()

        # Fast summary path for listing Published Question Papers table
        if args.get("summary_only", "").lower() in ("1", "true"):
            try:
                sched_ids = [str(s.schedule_id) for s in schedules if s.schedule_id]
                exam_ids = list(set([str(s.exam_id) for s in schedules if s.exam_id]))

                masters_by_id = {}
                sec_counts_by_exam = {}
                q_counts_by_exam = {}
                marks_by_exam = {}
                eval_counts = {}
                sched_dept_map = {}
                sched_team_map = {}
                sched_user_map = {}

                if exam_ids:
                    # 1. Batch master exams
                    m_rows = session.query(Exam).filter(Exam.exam_id.in_(exam_ids)).all()
                    masters_by_id = {str(m.exam_id): m for m in m_rows}

                    # 2. Batch section counts
                    sec_rows = (
                        session.query(ExamSection.exam_id, func.count(ExamSection.section_id))
                        .filter(ExamSection.exam_id.in_(exam_ids))
                        .group_by(ExamSection.exam_id)
                        .all()
                    )
                    sec_counts_by_exam = {str(eid): (cnt or 0) for eid, cnt in sec_rows}

                    # 3. Batch question counts and marks (respecting section max_questions_to_answer)
                    q_counts_by_exam, marks_by_exam = _batch_exam_question_and_mark_stats(session, exam_ids)

                if sched_ids:
                    # 4. Batch evaluation counts (Exam_Attempt.status == 'evaluated')
                    ev_rows = (
                        session.query(
                            Exam_Attempt.schedule_id,
                            func.count(Exam_Attempt.attempt_id)
                        )
                        .filter(
                            Exam_Attempt.schedule_id.in_(sched_ids),
                            Exam_Attempt.status == "evaluated"
                        )
                        .group_by(Exam_Attempt.schedule_id)
                        .all()
                    )
                    eval_counts = {str(sid): (cnt or 0) for sid, cnt in ev_rows}

                    # 5. Batch PaperScheduleMappings (departments, teams, users)
                    map_rows = (
                        session.query(PaperScheduleMapping)
                        .filter(PaperScheduleMapping.schedule_id.in_(sched_ids))
                        .all()
                    )
                    for m in map_rows:
                        sid = str(m.schedule_id)
                        if m.department_id:
                            sched_dept_map.setdefault(sid, []).append(str(m.department_id))
                        if m.team_id:
                            sched_team_map.setdefault(sid, []).append(str(m.team_id))
                        if m.user_id:
                            sched_user_map.setdefault(sid, []).append(str(m.user_id))

                    all_assigned_uids = list(set([uid for u_list in sched_user_map.values() for uid in u_list if uid]))
                    users_by_id = {}
                    if all_assigned_uids:
                        all_users = session.query(User).filter(func.cast(User.user_id, String).in_(all_assigned_uids)).all()
                        all_u_dept_ids = list(set([str(u.department_id) for u in all_users if getattr(u, 'department_id', None)]))
                        all_u_team_ids = list(set([str(u.team_id) for u in all_users if getattr(u, 'team_id', None)]))
                        d_map = {}
                        if all_u_dept_ids:
                            try:
                                for d in session.query(InstituteDepartment).filter(InstituteDepartment.department_id.in_(all_u_dept_ids)).all():
                                    d_map[str(d.department_id)] = d.name
                            except Exception:
                                pass
                        t_map = {}
                        if all_u_team_ids:
                            try:
                                for t in session.query(InstituteTeam).filter(InstituteTeam.team_id.in_(all_u_team_ids)).all():
                                    t_map[str(t.team_id)] = t.name
                            except Exception:
                                pass

                        for u in all_users:
                            users_by_id[str(u.user_id)] = {
                                "user_id": str(u.user_id),
                                "id": str(u.user_id),
                                "name": u.full_name or getattr(u, "user_name", "") or u.email,
                                "full_name": u.full_name or getattr(u, "user_name", "") or u.email,
                                "email": u.email or "",
                                "user_name": getattr(u, "user_name", "") or "",
                                "roll_no": getattr(u, "user_name", "") or "",
                                "department_id": getattr(u, "department_id", "") or "",
                                "department_name": d_map.get(str(getattr(u, "department_id", "")), ""),
                                "team_id": getattr(u, "team_id", "") or "",
                                "team_name": t_map.get(str(getattr(u, "team_id", "")), ""),
                            }

                    # 5b. Fallback master Exam departments & teams when schedule mappings omit them
                    exam_dept_map = {}
                    exam_team_map = {}
                    if exam_ids:
                        for ed in session.query(ExamsDepartments).filter(ExamsDepartments.exam_id.in_(exam_ids)).all():
                            if ed.department_id:
                                exam_dept_map.setdefault(str(ed.exam_id), []).append(str(ed.department_id))
                        for et in session.query(ExamsTeams).filter(ExamsTeams.exam_id.in_(exam_ids)).all():
                            if et.team_id:
                                exam_team_map.setdefault(str(et.exam_id), []).append(str(et.team_id))

                # 6. Batch Institute names
                inst_ids = list(set([str(s.institute_id) for s in schedules if s.institute_id]))
                inst_map = {}
                if inst_ids:
                    for inst in session.query(Institute).filter(Institute.institute_id.in_(inst_ids)).all():
                        inst_map[str(inst.institute_id)] = {
                            "institute_id": str(inst.institute_id),
                            "name": inst.name,
                            "short_name": inst.short_name
                        }

                summary_results = []
                for s in schedules:
                    eid_str = str(s.exam_id) if s.exam_id else ""
                    sid_str = str(s.schedule_id) if s.schedule_id else ""
                    m_obj = masters_by_id.get(eid_str)

                    e_cnt = eval_counts.get(sid_str, 0)
                    tot_q = s.total_questions if s.total_questions is not None else (m_obj.total_questions if m_obj else 0)
                    tot_m = s.total_marks if s.total_marks is not None else (m_obj.total_marks if m_obj else 0)

                    actual_q_added = q_counts_by_exam.get(eid_str, 0)
                    actual_m_added = marks_by_exam.get(eid_str, 0.0)

                    summary_results.append({
                        "test_id": sid_str,
                        "schedule_id": sid_str,
                        "exam_id": eid_str,
                        "master_exam_id": eid_str,
                        "title": s.title or (m_obj.title if m_obj else ""),
                        "paper_title": m_obj.title if m_obj else (s.title or ""),
                        "scheduler_name": s.title or (m_obj.title if m_obj else ""),
                        "schedule_name": s.title or (m_obj.title if m_obj else ""),
                        "description": m_obj.description if m_obj else "",
                        "subject_id": str(m_obj.subject_id) if (m_obj and m_obj.subject_id) else None,
                        "subject_name": m_obj.subject_name if m_obj else None,
                        "institute_id": str(s.institute_id) if s.institute_id else None,
                        "institute": inst_map.get(str(s.institute_id)),
                        "duration_mins": s.duration_mins if s.duration_mins is not None else 60,
                        "total_marks": tot_m,
                        "marks_added": actual_m_added,
                        "total_questions": tot_q,
                        "questions_added": actual_q_added,
                        "sections_count": sec_counts_by_exam.get(eid_str, 0),
                        "departments": sched_dept_map.get(sid_str) or list(dict.fromkeys(
                            (exam_dept_map.get(eid_str) or []) +
                            [users_by_id[uid]["department_id"] for uid in sched_user_map.get(sid_str, []) if uid in users_by_id and users_by_id[uid].get("department_id")]
                        )),
                        "teams": sched_team_map.get(sid_str) or list(dict.fromkeys(
                            (exam_team_map.get(eid_str) or []) +
                            [users_by_id[uid]["team_id"] for uid in sched_user_map.get(sid_str, []) if uid in users_by_id and users_by_id[uid].get("team_id")]
                        )),
                        "assigned_users": [users_by_id[uid] for uid in sched_user_map.get(sid_str, []) if uid in users_by_id],
                        "assigned_user_ids": sched_user_map.get(sid_str, []),
                        "start_time": s.start_time.isoformat() if s.start_time else None,
                        "end_time": s.end_time.isoformat() if s.end_time else None,
                        "exam_date": s.start_time.isoformat() if s.start_time else None,
                        "published": 1,
                        "is_published": True,
                        "status": "published",
                        "instant_review": True if getattr(s, "user_review", 0) == 1 else False,
                        "user_review": 1 if getattr(s, "user_review", 0) == 1 else 0,
                        "multiple_review": bool(getattr(s, "multiple_review", False)),
                        "review_mode": getattr(s, "review_mode", None) or ("instant" if getattr(s, "user_review", 0) == 1 else "no_review"),
                        "manual_review_enabled": bool(getattr(s, "manual_review_enabled", False)),
                        "review_at": _format_utc_iso(getattr(s, "review_at", None)),
                        "review_end_at": _format_utc_iso(getattr(s, "review_end_at", None)),
                        "test_mode": "paper",
                        "evaluated_count": e_cnt,
                        "evaluation_status": "Evaluated" if e_cnt > 0 else "Pending",
                        "created_by": str(s.created_by) if getattr(s, "created_by", None) is not None else None,
                        "paper_created_by": str(m_obj.created_by) if (m_obj and getattr(m_obj, "created_by", None) is not None) else None,
                        "created_date": (s.created_date.isoformat() + "Z") if s.created_date else None,
                    })

                session.close()
                return {
                    "status": True,
                    "statusMessage": "Paper schedules summary retrieved successfully",
                    "data": summary_results
                }, 200

            except Exception as e:
                session.rollback()
                session.close()
                print(f"[get_paper_schedules summary] Database error during summary extraction: {e}", flush=True)
                return {
                    "status": False,
                    "statusMessage": f"Failed to retrieve paper schedules summary: {str(e)}"
                }, 500

        results = []
        for s in schedules:
            master = None
            try:
                master = session.query(Exam).filter(func.cast(Exam.exam_id, String) == str(s.exam_id)).first()
            except Exception:
                try:
                    master = session.query(Exam).filter(Exam.exam_id == s.exam_id).first()
                except Exception:
                    master = None

            sections_list = []
            if master:
                try:
                    sec_rows = (
                        session.query(ExamSection)
                        .filter(func.cast(ExamSection.exam_id, String) == str(master.exam_id))
                        .order_by(ExamSection.order_number.asc())
                        .all()
                    )
                    for sec in sec_rows:
                        sec_id_str = str(sec.section_id)
                        eq_mappings = (
                            session.query(ExamQuestionMapping)
                            .filter(
                                ExamQuestionMapping.exam_id == master.exam_id,
                                or_(
                                    ExamQuestionMapping.section_id == sec_id_str,
                                    ExamQuestionMapping.section_id == sec.section_id,
                                    func.cast(ExamQuestionMapping.section_id, String) == sec_id_str,
                                ),
                            )
                            .order_by(ExamQuestionMapping.order_number.asc())
                            .all()
                        )
                        sec_questions = []
                        for eqm in eq_mappings:
                            q_obj = (
                                session.query(Question)
                                .filter(
                                    or_(
                                        Question.question_id == eqm.question_id,
                                        func.cast(Question.question_id, String) == str(eqm.question_id),
                                    )
                                )
                                .first()
                            )
                            if not q_obj:
                                continue
                            sec_questions.append({
                                "question_id": str(q_obj.question_id),
                                "id": str(q_obj.question_id),
                                "question_text": q_obj.question_text,
                                "question": q_obj.question_text,
                                "question_type": q_obj.question_type,
                                "marks": q_obj.marks or 1,
                                "order_number": eqm.order_number,
                            })

                        sections_list.append(
                            {
                                "section_id": str(sec.section_id),
                                "name": sec.name,
                                "sub_heading": sec.sub_heading,
                                "instructions": sec.instructions,
                                "questions": sec_questions,
                                "question_type": sec.question_type,
                                "target_count": sec.target_count,
                                "max_questions_to_answer": getattr(sec, "max_questions_to_answer", None),
                                "order_number": sec.order_number,
                            }
                        )
                except Exception:
                    pass

            # Assigned users, departments & teams
            assigned_uids = []
            assigned_departments = []
            assigned_teams = []
            try:
                mappings = session.query(PaperScheduleMapping).filter(PaperScheduleMapping.schedule_id == s.schedule_id).all()
                assigned_uids = [str(m.user_id) for m in mappings if m.user_id]
                assigned_departments = [str(m.department_id) for m in mappings if m.department_id]
                assigned_teams = [str(m.team_id) for m in mappings if m.team_id]
            except Exception:
                pass
            if not assigned_departments and master:
                try:
                    assigned_departments = [
                        str(ed.department_id)
                        for ed in session.query(ExamsDepartments).filter(ExamsDepartments.exam_id == master.exam_id).all()
                        if ed.department_id
                    ]
                except Exception:
                    pass
            if not assigned_teams and master:
                try:
                    assigned_teams = [
                        str(et.team_id)
                        for et in session.query(ExamsTeams).filter(ExamsTeams.exam_id == master.exam_id).all()
                        if et.team_id
                    ]
                except Exception:
                    pass

            assigned_users = []
            if assigned_uids:
                try:
                    u_objs = session.query(User).filter(User.user_id.in_(assigned_uids)).all()
                    all_u_dept_ids = list(set([str(u.department_id) for u in u_objs if getattr(u, 'department_id', None)]))
                    all_u_team_ids = list(set([str(u.team_id) for u in u_objs if getattr(u, 'team_id', None)]))
                    d_map = {}
                    if all_u_dept_ids:
                        try:
                            for d in session.query(InstituteDepartment).filter(InstituteDepartment.department_id.in_(all_u_dept_ids)).all():
                                d_map[str(d.department_id)] = d.name
                        except Exception:
                            pass
                    t_map = {}
                    if all_u_team_ids:
                        try:
                            for t in session.query(InstituteTeam).filter(InstituteTeam.team_id.in_(all_u_team_ids)).all():
                                t_map[str(t.team_id)] = t.name
                        except Exception:
                            pass

                    # Query all attempts for this schedule and assigned users
                    sched_id_candidates = [str(s.schedule_id)]
                    if s.exam_id:
                        sched_id_candidates.append(str(s.exam_id))

                    all_attempts = (
                        session.query(Exam_Attempt)
                        .filter(
                            func.cast(Exam_Attempt.schedule_id, String).in_(sched_id_candidates),
                            func.cast(Exam_Attempt.user_id, String).in_(assigned_uids)
                        )
                        .order_by(Exam_Attempt.started_date.desc(), Exam_Attempt.submitted_date.desc())
                        .all()
                    )

                    user_attempts_map = {}
                    all_attempt_ids = []
                    for att in all_attempts:
                        uid_key = str(att.user_id)
                        if uid_key not in user_attempts_map:
                            user_attempts_map[uid_key] = []
                        user_attempts_map[uid_key].append(att)
                        all_attempt_ids.append(str(att.attempt_id))

                    # Batch query answer sheet pages count per attempt
                    pages_count_map = {}
                    if all_attempt_ids:
                        try:
                            p_rows = (
                                session.query(
                                    AnswerSheetPage.attempt_id,
                                    func.count(AnswerSheetPage.page_id)
                                )
                                .filter(func.cast(AnswerSheetPage.attempt_id, String).in_(all_attempt_ids))
                                .group_by(AnswerSheetPage.attempt_id)
                                .all()
                            )
                            pages_count_map = {str(r[0]): int(r[1] or 0) for r in p_rows}
                        except Exception:
                            pages_count_map = {}

                    # Batch query scores from Answers table
                    ans_scores_map = {}
                    manual_attempts = set()
                    need_check_attempts = set()
                    if all_attempt_ids:
                        try:
                            ans_rows = (
                                session.query(
                                    Answer.attempt_id,
                                    func.sum(Answer.marks_awarded)
                                )
                                .filter(func.cast(Answer.attempt_id, String).in_(all_attempt_ids))
                                .group_by(Answer.attempt_id)
                                .all()
                            )
                            ans_scores_map = {str(r[0]): float(r[1]) for r in ans_rows if r[1] is not None}
                        except Exception:
                            ans_scores_map = {}

                        try:
                            # 1. Attempts with MarksHistory (teacher updated descriptive marks)
                            mh_attempts = (
                                session.query(Answer.attempt_id)
                                .join(MarksHistory, MarksHistory.answer_id == Answer.answer_id)
                                .filter(func.cast(Answer.attempt_id, String).in_(all_attempt_ids))
                                .distinct()
                                .all()
                            )
                            for r in mh_attempts:
                                if r[0]:
                                    manual_attempts.add(str(r[0]))

                            # 2. Answers with manual edits (edit_reason or manual_marks)
                            manual_ans_attempts = (
                                session.query(Answer.attempt_id)
                                .filter(
                                    func.cast(Answer.attempt_id, String).in_(all_attempt_ids),
                                    or_(
                                        (Answer.edit_reason.isnot(None) & (Answer.edit_reason != "")),
                                        (Answer.manual_marks.isnot(None)),
                                    ),
                                )
                                .distinct()
                                .all()
                            )
                            for r in manual_ans_attempts:
                                if r[0]:
                                    manual_attempts.add(str(r[0]))

                            # 3. ExamReviewComments (rubric feedback edits/additions by human teacher)
                            try:
                                from db.models import ExamReviewCommentsHistory
                                erc_attempts = (
                                    session.query(ExamReviewComments.attempt_id)
                                    .filter(
                                        func.cast(ExamReviewComments.attempt_id, String).in_(all_attempt_ids),
                                        ExamReviewComments.reviewer_id.isnot(None),
                                    )
                                    .distinct()
                                    .all()
                                )
                                for r in erc_attempts:
                                    if r[0]:
                                        manual_attempts.add(str(r[0]))

                                erch_attempts = (
                                    session.query(ExamReviewCommentsHistory.attempt_id)
                                    .filter(func.cast(ExamReviewCommentsHistory.attempt_id, String).in_(all_attempt_ids))
                                    .distinct()
                                    .all()
                                )
                                for r in erch_attempts:
                                    if r[0]:
                                        manual_attempts.add(str(r[0]))
                            except Exception:
                                pass

                            # 4. Answers needing check
                            setting_row = session.query(Setting).first()
                            conf_thresh = (
                                float(setting_row.ai_confidence_threshold)
                                if setting_row and setting_row.ai_confidence_threshold is not None
                                else 70.0
                            )
                            nc_attempts = (
                                session.query(Answer.attempt_id)
                                .filter(
                                    func.cast(Answer.attempt_id, String).in_(all_attempt_ids),
                                    or_(
                                        Answer.manual_review_required == 1,
                                        (
                                            Answer.ai_confidence.isnot(None)
                                            & (Answer.ai_confidence > 0)
                                            & (Answer.ai_confidence <= conf_thresh)
                                        ),
                                    ),
                                )
                                .distinct()
                                .all()
                            )
                            for r in nc_attempts:
                                if r[0]:
                                    need_check_attempts.add(str(r[0]))
                        except Exception as ex:
                            print(f"[get_paper_schedules] Error checking manual/need_to_check status: {ex}")

                    for u in u_objs:
                        u_uid_str = str(u.user_id)
                        u_att_list = user_attempts_map.get(u_uid_str, [])
                        u_pages_count = 0
                        u_status = "Not Evaluated"
                        u_score = None
                        u_pct = None
                        tgt_attempt_id = None

                        if u_att_list:
                            target_att = u_att_list[0]
                            tgt_attempt_id = str(target_att.attempt_id)
                            u_pages_count = sum(pages_count_map.get(str(a.attempt_id), 0) for a in u_att_list)

                            if tgt_attempt_id in ans_scores_map:
                                u_score = round(ans_scores_map[tgt_attempt_id], 1)
                            elif target_att.score is not None:
                                u_score = round(float(target_att.score), 1)

                            has_manual_edits = any(str(a.attempt_id) in manual_attempts for a in u_att_list)
                            has_need_to_check = any(str(a.attempt_id) in need_check_attempts for a in u_att_list)

                            att_status = (target_att.status or "").lower()
                            if has_manual_edits:
                                u_status = "Manual Reviewed"
                            elif has_need_to_check:
                                u_status = "Need to Check"
                            elif att_status == "evaluated":
                                u_status = "AI Evaluated"
                            elif att_status == "failed":
                                # Evaluation failed — do not expose provisional score
                                u_status = "Failed"
                                u_score = None
                                u_pct = None
                            elif att_status in ("in_progress", "submitted"):
                                # AI evaluation is running — never show provisional 0.0 as real marks
                                u_status = "Evaluating..."
                                u_score = None
                                u_pct = None
                            elif u_pages_count > 0:
                                u_status = "Need to Check"
                            else:
                                u_status = "Not Evaluated"

                            if u_score is not None:
                                tot_marks = s.total_marks or (master.total_marks if master else 0)
                                if tot_marks and float(tot_marks) > 0:
                                    u_pct = round((u_score / float(tot_marks)) * 100, 1)

                        assigned_users.append({
                            "user_id": u_uid_str,
                            "id": u_uid_str,
                            "name": u.full_name or getattr(u, "user_name", "") or u.email or "Student",
                            "full_name": u.full_name or getattr(u, "user_name", "") or u.email or "Student",
                            "roll_no": getattr(u, "roll_no", None) or getattr(u, "user_name", "") or "",
                            "email": u.email or "",
                            "department_id": getattr(u, "department_id", "") or "",
                            "department_name": d_map.get(str(getattr(u, "department_id", "")), ""),
                            "team_id": getattr(u, "team_id", "") or "",
                            "team_name": t_map.get(str(getattr(u, "team_id", "")), ""),
                            "pages_count": u_pages_count,
                            "evaluation_status": u_status,
                            "status": u_status,
                            "score": u_score,
                            "marks_awarded": u_score,
                            "percentage": u_pct,
                            "attempt_id": tgt_attempt_id,
                        })
                except Exception:
                    pass

            # Institute details
            inst_obj = None
            if s.institute_id:
                try:
                    inst = session.query(Institute).filter(func.cast(Institute.institute_id, String) == str(s.institute_id)).first()
                    if inst:
                        inst_obj = {
                            "institute_id": str(inst.institute_id),
                            "name": inst.name,
                            "short_name": inst.short_name,
                        }
                except Exception:
                    pass

            # Evaluation status computation
            eval_count = 0
            try:
                eval_count = (
                    session.query(func.count(Exam_Attempt.attempt_id))
                    .filter(
                        func.cast(Exam_Attempt.schedule_id, String) == str(s.schedule_id),
                        Exam_Attempt.status == "evaluated",
                    )
                    .scalar()
                    or 0
                )
            except Exception:
                eval_count = 0

            results.append({
                "test_id": str(s.schedule_id),
                "schedule_id": str(s.schedule_id),
                "exam_id": str(s.exam_id),
                "master_exam_id": str(s.exam_id),
                "title": s.title,
                "scheduler_name": s.title,
                "schedule_name": s.title,
                "description": master.description if master else "",
                "subject_id": master.subject_id if master else None,
                "subject_name": master.subject_name if master else None,
                "institute_id": str(s.institute_id) if s.institute_id else None,
                "institute": inst_obj,
                "duration_mins": s.duration_mins,
                "total_marks": s.total_marks if s.total_marks is not None else (master.total_marks if master else 0),
                "pass_mark": s.pass_mark if s.pass_mark is not None else (master.pass_mark if master else 0),
                "total_questions": s.total_questions or (master.total_questions if master else 0),
                "number_of_attempts": s.number_of_attempts,
                "start_time": s.start_time.isoformat() if s.start_time else None,
                "end_time": s.end_time.isoformat() if s.end_time else None,
                "published": 1,
                "is_published": True,
                "status": "published",
                "instant_review": True if getattr(s, "user_review", 0) == 1 else False,
                "user_review": 1 if getattr(s, "user_review", 0) == 1 else 0,
                "multiple_review": bool(getattr(s, "multiple_review", False)),
                "review_mode": getattr(s, "review_mode", None) or ("instant" if getattr(s, "user_review", 0) == 1 else "no_review"),
                "manual_review_enabled": bool(getattr(s, "manual_review_enabled", False)),
                "review_at": _format_utc_iso(getattr(s, "review_at", None)),
                "review_end_at": _format_utc_iso(getattr(s, "review_end_at", None)),
                "test_mode": "paper",
                "sections": sections_list,
                "sections_count": len(sections_list),
                "departments": assigned_departments or list(dict.fromkeys([u["department_id"] for u in assigned_users if u.get("department_id")])),
                "teams": assigned_teams or list(dict.fromkeys([u["team_id"] for u in assigned_users if u.get("team_id")])),
                "assigned_users": assigned_users,
                "assigned_users_count": len(assigned_users),
                "evaluated_count": eval_count,
                "evaluation_status": "Evaluated" if eval_count > 0 else "Pending",
                "created_by": str(s.created_by) if getattr(s, "created_by", None) is not None else None,
                "paper_created_by": str(master.created_by) if (master and getattr(master, "created_by", None) is not None) else None,
                "created_date": (s.created_date.isoformat() + "Z") if s.created_date else None,
            })

        session.close()
        return {"status": True, "statusMessage": "Paper schedules retrieved successfully", "data": results}, 200

    except Exception as e:
        session.close()
        print(f"Error in get_paper_schedules: {e}", flush=True)
        return {"status": False, "statusMessage": f"Failed to retrieve paper schedules: {str(e)}"}, 500


def delete_paper_schedule(request, current_user=None):
    """Soft deletes a paper schedule."""
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    _ensure_paper_schedule_tables(session)

    try:
        data = request.get_json(silent=True) or {}
        schedule_id = data.get("schedule_id") or data.get("test_id") or request.args.get("schedule_id")
        if not schedule_id:
            session.close()
            return {"statusMessage": "schedule_id is required", "status": False}, 400

        sched = session.query(PaperSchedule).filter(PaperSchedule.schedule_id == str(schedule_id).strip()).first()
        if not sched:
            session.close()
            return {"statusMessage": "Schedule not found", "status": False}, 404

        # Check if any user has already been evaluated
        from db.models import Exam_Attempt
        eval_count = session.query(func.count(func.distinct(Exam_Attempt.user_id))).filter(
            func.cast(Exam_Attempt.schedule_id, String) == str(schedule_id).strip(),
            Exam_Attempt.status.in_(["evaluated", "completed"])
        ).scalar() or 0

        if eval_count > 0:
            session.close()
            user_text = "1 user has" if eval_count == 1 else f"{eval_count} users have"
            return {
                "status": False,
                "statusMessage": f"Cannot delete scheduled test because {user_text} already been evaluated."
            }, 400

        sched.is_deleted = True
        sched.updated_date = datetime.datetime.utcnow()
        session.commit()
        session.close()
        return {"status": True, "statusMessage": "Question paper schedule deleted successfully"}, 200

    except Exception as e:
        session.rollback()
        session.close()
        return {"status": False, "statusMessage": f"Failed to delete schedule: {str(e)}"}, 500


def update_paper_schedule(request, current_user=None):
    """
    Updates a PaperSchedule.
    - Review access settings (instant/scheduled/manual, multiple_review, manual_review_enabled)
      can be updated at any time, including after evaluation is completed.
    - Assigned students, title, and schedule date can only be edited before evaluation starts.
    """
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    _ensure_paper_schedule_tables(session)

    try:
        data = request.get_json(silent=True) or {}
        schedule_id = str(data.get("schedule_id") or data.get("id") or "").strip()
        if not schedule_id:
            session.close()
            return {"statusMessage": "schedule_id is required", "status": False}, 400

        schedule = session.query(PaperSchedule).filter(
            func.cast(PaperSchedule.schedule_id, String) == schedule_id,
            or_(PaperSchedule.is_deleted == False, PaperSchedule.is_deleted.is_(None), PaperSchedule.is_deleted == 0),
        ).first()

        if not schedule:
            session.close()
            return {"statusMessage": "Schedule not found", "status": False}, 404

        review_fields = {
            "instant_review", "userreview", "user_review",
            "multiple_review", "multiplereview", "multipleReview",
            "review_mode", "reviewMode",
            "manual_review_enabled", "manualReviewEnabled",
            "review_at", "review_end_at",
        }
        has_review_update = any(k in data for k in review_fields)
        has_assignment_or_meta_update = any(
            k in data for k in (
                "assigned_user_ids",
                "departments",
                "teams",
                "title",
                "scheduler_name",
                "start_time",
                "start_date",
                "exam_date",
                "duration_minutes",
                "duration_mins",
            )
        ) and not bool(data.get("review_only"))

        eval_count = session.query(Exam_Attempt).filter(
            func.cast(Exam_Attempt.schedule_id, String) == schedule_id,
            Exam_Attempt.status.in_(["evaluated", "completed", "submitted"]),
        ).count()

        if has_assignment_or_meta_update:
            if eval_count > 0:
                if not has_review_update:
                    session.close()
                    return {"statusMessage": "Cannot edit assigned students because evaluation has already started.", "status": False}, 400
            else:
                if "assigned_user_ids" in data:
                    assigned_user_ids = data.get("assigned_user_ids") or []
                    session.query(PaperScheduleMapping).filter(
                        func.cast(PaperScheduleMapping.schedule_id, String) == schedule_id,
                        PaperScheduleMapping.user_id.isnot(None)
                    ).delete(synchronize_session=False)

                    created_by_user = str(current_user.user_id) if current_user and getattr(current_user, "user_id", None) else None
                    for uid in assigned_user_ids:
                        if uid:
                            session.add(
                                PaperScheduleMapping(
                                    mapping_id=str(uuid.uuid4()),
                                    schedule_id=schedule_id,
                                    user_id=str(uid),
                                    created_by=created_by_user,
                                )
                            )

                if "departments" in data:
                    departments = data.get("departments") or []
                    session.query(PaperScheduleMapping).filter(
                        func.cast(PaperScheduleMapping.schedule_id, String) == schedule_id,
                        PaperScheduleMapping.department_id.isnot(None)
                    ).delete(synchronize_session=False)

                    created_by_user = str(current_user.user_id) if current_user and getattr(current_user, "user_id", None) else None
                    for did in departments:
                        if did and str(did) != "ALL":
                            session.add(
                                PaperScheduleMapping(
                                    mapping_id=str(uuid.uuid4()),
                                    schedule_id=schedule_id,
                                    department_id=str(did),
                                    created_by=created_by_user,
                                )
                            )

                if "teams" in data:
                    teams = data.get("teams") or []
                    session.query(PaperScheduleMapping).filter(
                        func.cast(PaperScheduleMapping.schedule_id, String) == schedule_id,
                        PaperScheduleMapping.team_id.isnot(None)
                    ).delete(synchronize_session=False)

                    created_by_user = str(current_user.user_id) if current_user and getattr(current_user, "user_id", None) else None
                    for tid in teams:
                        if tid and str(tid) != "ALL":
                            session.add(
                                PaperScheduleMapping(
                                    mapping_id=str(uuid.uuid4()),
                                    schedule_id=schedule_id,
                                    team_id=str(tid),
                                    created_by=created_by_user,
                                )
                            )

                if data.get("title") or data.get("scheduler_name"):
                    new_title = (data.get("scheduler_name") or data.get("title") or "").strip()
                    if new_title:
                        schedule.title = new_title
                raw_duration = data.get("duration_minutes")
                if raw_duration is None:
                    raw_duration = data.get("duration_mins")
                if raw_duration is not None and str(raw_duration).strip() != "":
                    try:
                        parsed_duration = int(raw_duration)
                        if parsed_duration <= 0:
                            session.close()
                            return {"statusMessage": "Duration must be greater than 0 minutes", "status": False}, 400
                        schedule.duration_mins = parsed_duration
                        if schedule.start_time:
                            schedule.end_time = schedule.start_time + datetime.timedelta(minutes=parsed_duration)
                    except Exception:
                        session.close()
                        return {"statusMessage": "Invalid duration_minutes value", "status": False}, 400
                raw_start = data.get("start_time") or data.get("start_date") or data.get("exam_date")
                if raw_start:
                    try:
                        s_str = str(raw_start).strip().replace("Z", "+00:00")
                        if len(s_str) == 10 and "-" in s_str:
                            s_str += "T09:00:00"
                        schedule.start_time = datetime.datetime.fromisoformat(s_str)
                        if schedule.duration_mins:
                            schedule.end_time = schedule.start_time + datetime.timedelta(minutes=int(schedule.duration_mins))
                    except Exception:
                        pass

        if has_review_update:
            previous_manual = bool(getattr(schedule, "manual_review_enabled", False))
            previous_mode = getattr(schedule, "review_mode", None) or ("instant" if getattr(schedule, "user_review", 0) == 1 else "no_review")
            previous_review_at = getattr(schedule, "review_at", None)
            previous_review_end_at = getattr(schedule, "review_end_at", None)

            defaults = {
                "instant_review": getattr(schedule, "user_review", 0) == 1,
                "review_mode": previous_mode,
                "review_at": previous_review_at,
                "review_end_at": previous_review_end_at,
                "multiple_review": bool(getattr(schedule, "multiple_review", False)),
                "manual_review_enabled": previous_manual,
            }
            try:
                review_cfg = _extract_paper_review_payload(data, defaults)
            except ValueError as rv_err:
                session.rollback()
                session.close()
                return {"statusMessage": str(rv_err), "status": False}, 400

            schedule.user_review = review_cfg["user_review"]
            schedule.multiple_review = review_cfg["multiple_review"]
            schedule.review_mode = review_cfg["review_mode"]
            schedule.manual_review_enabled = review_cfg["manual_review_enabled"]
            schedule.review_at = review_cfg["review_at"]
            schedule.review_end_at = review_cfg["review_end_at"]

            # Mirror Online Test: fresh single-time opening when admin turns manual review ON
            # or configures/updates a scheduled review window.
            access_just_enabled = (
                schedule.review_mode in ("manual", "no_review")
                and bool(schedule.manual_review_enabled)
                and not previous_manual
                and not bool(schedule.multiple_review)
            )
            scheduled_review_changed = (
                schedule.review_mode == "scheduled"
                and not bool(schedule.multiple_review)
                and (
                    previous_mode != "scheduled"
                    or previous_review_at != schedule.review_at
                    or previous_review_end_at != schedule.review_end_at
                )
            )
            if access_just_enabled or scheduled_review_changed:
                session.query(Exam_Attempt).filter(
                    func.cast(Exam_Attempt.schedule_id, String) == schedule_id,
                    Exam_Attempt.status == "evaluated",
                ).update({Exam_Attempt.review_opened_at: None}, synchronize_session=False)

        if current_user and getattr(current_user, "user_id", None):
            schedule.updated_by = str(current_user.user_id)
        schedule.updated_date = datetime.datetime.utcnow()
        session.commit()
        session.close()
        return {"status": True, "statusMessage": "Schedule updated successfully"}, 200

    except Exception as e:
        session.rollback()
        session.close()
        return {"status": False, "statusMessage": f"Failed to update paper schedule: {str(e)}"}, 500


def get_user_paper_results(request, current_user=None):
    """
    Returns the list of attended & evaluated PaperSchedule tests for a student,
    computing review availability using the exact same rules as Online Test (ExamSchedule).
    """
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    _ensure_paper_schedule_tables(session)

    try:
        args = getattr(request, "args", {}) or {}
        req_user_id = args.get("user_id")
        current_role = str(getattr(current_user, "user_role", "") or "").lower() if current_user else ""
        is_student = current_role in ("user", "student", "learner", "candidate")
        if is_student and current_user and getattr(current_user, "user_id", None):
            user_id = str(current_user.user_id)
        else:
            user_id = str(req_user_id or (getattr(current_user, "user_id", "") if current_user else "")).strip()

        if not user_id:
            session.close()
            return {"statusMessage": "user_id is required", "status": False}, 400

        # Find attempts belonging to this user on PaperSchedules
        user_attempts = (
            session.query(Exam_Attempt)
            .filter(func.cast(Exam_Attempt.user_id, String) == user_id)
            .order_by(Exam_Attempt.submitted_date.desc(), Exam_Attempt.started_date.desc())
            .all()
        )
        attempts_by_sched = {}
        for att in user_attempts:
            if att.schedule_id:
                attempts_by_sched.setdefault(str(att.schedule_id), []).append(att)

        if not attempts_by_sched:
            session.close()
            return {"status": True, "statusMessage": "No attended paper tests found", "data": []}, 200

        candidate_sched_ids = list(attempts_by_sched.keys())
        paper_schedules = (
            session.query(PaperSchedule)
            .filter(
                func.cast(PaperSchedule.schedule_id, String).in_(candidate_sched_ids),
                PaperSchedule.published == 1,
                or_(PaperSchedule.is_deleted == False, PaperSchedule.is_deleted.is_(None), PaperSchedule.is_deleted == 0),
            )
            .order_by(PaperSchedule.created_date.desc())
            .all()
        )

        # Batch lookup master exams to get subject details
        exam_ids = list(set([str(ps.exam_id) for ps in paper_schedules if ps.exam_id]))
        exam_map = {}
        subject_map = {}
        if exam_ids:
            exam_records = session.query(Exam).filter(Exam.exam_id.in_(exam_ids)).all()
            exam_map = {str(e.exam_id): e for e in exam_records}
            subj_ids = list(set([str(e.subject_id) for e in exam_records if getattr(e, "subject_id", None)]))
            if subj_ids:
                subj_records = session.query(Subject).filter(Subject.subject_id.in_(subj_ids)).all()
                subject_map = {str(s.subject_id): s.subject_name for s in subj_records if s.subject_name}

        now = datetime.datetime.utcnow()
        results = []
        for ps in paper_schedules:
            sid_str = str(ps.schedule_id)
            att_list = attempts_by_sched.get(sid_str, [])
            evaluated_attempts = [a for a in att_list if str(getattr(a, "status", "")).lower() == "evaluated"]
            # Only list tests the student has attended & evaluated (or submitted)
            if not evaluated_attempts:
                continue

            evaluated_attempts.sort(key=lambda a: getattr(a, "attempt_number", 0) or 0)
            target_attempt = evaluated_attempts[-1]

            m_obj = exam_map.get(str(ps.exam_id))
            subject_name = ""
            subject_id = ""
            if m_obj:
                subject_id = str(m_obj.subject_id or "")
                subject_name = (m_obj.subject_name or subject_map.get(subject_id) or "").strip()

            review_mode = getattr(ps, "review_mode", None) or ("instant" if getattr(ps, "user_review", 0) == 1 else "no_review")
            multiple_review = bool(getattr(ps, "multiple_review", False))
            manual_review_enabled = bool(getattr(ps, "manual_review_enabled", False))
            review_at = getattr(ps, "review_at", None)
            review_end_at = getattr(ps, "review_end_at", None)

            review_allowed = False
            if review_mode == "instant":
                review_allowed = True
            elif review_mode == "scheduled":
                review_allowed = bool(
                    review_at and now >= review_at and (not review_end_at or now <= review_end_at)
                )
            elif review_mode in ("manual", "no_review"):
                review_allowed = manual_review_enabled

            unreviewed = [a for a in evaluated_attempts if not getattr(a, "review_opened_at", None)]
            already_consumed = (not multiple_review) and len(unreviewed) == 0
            review_available = bool(review_allowed and not already_consumed)

            results.append({
                "schedule_id": sid_str,
                "test_id": sid_str,
                "exam_id": str(ps.exam_id),
                "title": ps.title,
                "subject_id": subject_id,
                "subject_name": subject_name or "General",
                "start_time": _format_utc_iso(getattr(ps, "start_time", None)),
                "end_time": _format_utc_iso(getattr(ps, "end_time", None)),
                "attempt_id": str(target_attempt.attempt_id),
                "review_attempt_id": str(unreviewed[-1].attempt_id if (not multiple_review and unreviewed) else target_attempt.attempt_id),
                "review_mode": review_mode,
                "multiple_review": multiple_review,
                "manual_review_enabled": manual_review_enabled,
                "review_at": _format_utc_iso(review_at),
                "review_end_at": _format_utc_iso(review_end_at),
                "user_review": review_available,
                "review_available": review_available,
                "review_consumed": already_consumed,
                "submitted_date": _format_utc_iso(getattr(target_attempt, "submitted_date", None)),
                "created_date": _format_utc_iso(getattr(ps, "created_date", None)),
            })

        session.close()
        return {"status": True, "statusMessage": "Paper test results retrieved successfully", "data": results}, 200

    except Exception as e:
        session.close()
        print(f"Error in get_user_paper_results: {e}", flush=True)
        return {"status": False, "statusMessage": f"Failed to retrieve paper test results: {str(e)}"}, 500


