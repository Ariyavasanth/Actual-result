import json
import re
from db.db import SQLiteDB
from db.models import User, ExamSchedule, Exam_Attempt, Answer, Categories, Exam, ExamMapping, ExamQuestionMapping, Question, Option, QuestionMapping, QuestionMedia, ExamScheduleMapping, MarksHistory, ExamReviewComments, ExamReviewCommentsHistory, InstituteDepartment, InstituteTeam, InstituteCampus, Country, State, City, PaperSchedule, PaperScheduleMapping
from sqlalchemy import func, or_, and_, String
from datetime import datetime
from others.llm import openai_client, analyze_wrong_answers_ai, format_diagnostic_summary, generate_ai_subtopics




def _get_paper_schedule_assigned_users(session, ps, institute_id=None):
    found_sid = str(ps.schedule_id)
    assigned_user_ids = set()
    try:
        mappings = session.query(PaperScheduleMapping).filter(
            (PaperScheduleMapping.schedule_id == found_sid) |
            (func.cast(PaperScheduleMapping.schedule_id, String) == found_sid)
        ).all()

        direct_uids = [str(m.user_id) for m in mappings if m.user_id]
        mapped_depts = [str(m.department_id) for m in mappings if m.department_id]
        mapped_teams = [str(m.team_id) for m in mappings if m.team_id]

        for uid in direct_uids:
            assigned_user_ids.add(uid)

        dept_keys = set(mapped_depts)
        if mapped_depts:
            try:
                dept_rows = session.query(InstituteDepartment).filter(
                    or_(
                        func.cast(InstituteDepartment.department_id, String).in_(mapped_depts),
                        InstituteDepartment.name.in_(mapped_depts)
                    )
                ).all()
                for dr in dept_rows:
                    dept_keys.add(str(dr.department_id))
                    dept_keys.add(str(dr.name))
            except Exception:
                pass

        team_keys = set(mapped_teams)
        if mapped_teams:
            try:
                team_rows = session.query(InstituteTeam).filter(
                    or_(
                        func.cast(InstituteTeam.team_id, String).in_(mapped_teams),
                        InstituteTeam.name.in_(mapped_teams)
                    )
                ).all()
                for tr in team_rows:
                    team_keys.add(str(tr.team_id))
                    team_keys.add(str(tr.name))
            except Exception:
                pass

        q_inst = []
        if institute_id:
            q_inst.append((User.institute_id == institute_id) | (func.cast(User.institute_id, String) == str(institute_id)))
        elif getattr(ps, 'institute_id', None):
            q_inst.append((User.institute_id == ps.institute_id) | (func.cast(User.institute_id, String) == str(ps.institute_id)))

        if dept_keys and team_keys:
            group_users = session.query(User.user_id).filter(
                or_(User.department_id.in_(list(dept_keys)), func.cast(User.department_id, String).in_(list(dept_keys))),
                or_(User.team_id.in_(list(team_keys)), func.cast(User.team_id, String).in_(list(team_keys))),
                or_(User.is_deleted == False, User.is_deleted == None, User.is_deleted == 0),
                *q_inst
            ).all()
            for gu in group_users:
                if gu[0]:
                    assigned_user_ids.add(str(gu[0]))
        elif dept_keys:
            group_users = session.query(User.user_id).filter(
                or_(User.department_id.in_(list(dept_keys)), func.cast(User.department_id, String).in_(list(dept_keys))),
                or_(User.is_deleted == False, User.is_deleted == None, User.is_deleted == 0),
                *q_inst
            ).all()
            for gu in group_users:
                if gu[0]:
                    assigned_user_ids.add(str(gu[0]))
        elif team_keys:
            group_users = session.query(User.user_id).filter(
                or_(User.team_id.in_(list(team_keys)), func.cast(User.team_id, String).in_(list(team_keys))),
                or_(User.is_deleted == False, User.is_deleted == None, User.is_deleted == 0),
                *q_inst
            ).all()
            for gu in group_users:
                if gu[0]:
                    assigned_user_ids.add(str(gu[0]))
    except Exception as ex:
        print(f"[_get_paper_schedule_assigned_users] Error loading PaperScheduleMapping: {ex}")
    return assigned_user_ids


def _resolve_paper_schedule_context(session, ps, institute_id=None):
    found_sid = str(ps.schedule_id)
    schedule_ids = [found_sid]

    assigned_user_ids = _get_paper_schedule_assigned_users(session, ps, institute_id=institute_id)

    q_attempts = session.query(Exam_Attempt).filter(
        func.cast(Exam_Attempt.schedule_id, String) == found_sid
    )
    all_eval_attempts = q_attempts.all()
    if not all_eval_attempts and ps.exam_id:
        all_eval_attempts = session.query(Exam_Attempt).filter(
            func.cast(Exam_Attempt.schedule_id, String) == str(ps.exam_id)
        ).all()
    for a in all_eval_attempts:
        if a.user_id:
            assigned_user_ids.add(str(a.user_id))

    matching_attempts = all_eval_attempts
    matching_attempt_ids = [a.attempt_id for a in matching_attempts]
    all_user_ids = list(assigned_user_ids)

    master_ex = session.query(Exam).filter(Exam.exam_id == ps.exam_id).first()
    pass_mark = ps.pass_mark if ps.pass_mark is not None else (master_ex.pass_mark if master_ex else None)

    return {
        'status': True,
        'mode': 'schedule',
        'schedules': [ps],
        'schedule_ids': schedule_ids,
        'attempt_ids': matching_attempt_ids,
        'attempts': matching_attempts,
        'user_ids': all_user_ids,
        'assigned_user_ids': all_user_ids,
        'exam_id': ps.exam_id,
        'pass_mark': pass_mark,
        'test_mode': 'paper'
    }


def resolve_report_context(session, args):
    start_date_str = args.get('start_date')
    end_date_str = args.get('end_date')
    schedule_id = args.get('schedule_id')
    test_title = args.get('test_title') or args.get('exam_title')
    exam_id = args.get('exam_id')
    institute_id = args.get('institute_id')
    test_mode = str(args.get('test_mode') or '').strip().lower()

    # Dedicated Paper Test handling
    if test_mode == 'paper':
        is_date_range = bool(start_date_str and end_date_str)
        if is_date_range:
            try:
                start_date = datetime.strptime(start_date_str[:10] + ' 00:00:00', '%Y-%m-%d %H:%M:%S')
                end_date = datetime.strptime(end_date_str[:10] + ' 23:59:59', '%Y-%m-%d %H:%M:%S')
            except Exception:
                start_date = None
                end_date = None
            if not start_date or not end_date:
                return {'status': False, 'message': 'Invalid date range format'}

            q_sched = session.query(PaperSchedule).filter(
                or_(PaperSchedule.is_deleted == False, PaperSchedule.is_deleted == None, PaperSchedule.is_deleted == 0)
            )
            if institute_id:
                q_sched = q_sched.filter(
                    (PaperSchedule.institute_id == institute_id) |
                    (func.cast(PaperSchedule.institute_id, String) == str(institute_id))
                )
            target_exam_ids = []
            if test_title:
                clean_title = test_title.strip().lower()
                exams = session.query(Exam).filter(
                    (func.lower(Exam.title) == clean_title) |
                    (func.lower(Exam.title).contains(clean_title)),
                    Exam.test_mode == 'paper'
                ).all()
                target_exam_ids = [e.exam_id for e in exams if e and e.exam_id]

                conds = [
                    func.lower(PaperSchedule.title) == clean_title,
                    func.lower(PaperSchedule.title).contains(clean_title)
                ]
                if target_exam_ids:
                    conds.append(PaperSchedule.exam_id.in_(target_exam_ids))
                q_sched = q_sched.filter(or_(*conds))
            if exam_id and exam_id not in target_exam_ids:
                target_exam_ids.append(exam_id)
            if not test_title and exam_id:
                q_sched = q_sched.filter(
                    (PaperSchedule.exam_id == exam_id) |
                    (func.cast(PaperSchedule.exam_id, String) == str(exam_id))
                )

            sched_date_expr = func.coalesce(PaperSchedule.start_time, PaperSchedule.created_date)
            all_test_schedules = q_sched.filter(
                sched_date_expr >= start_date,
                sched_date_expr <= end_date
            ).all()

            if not all_test_schedules:
                attempt_date_expr = func.coalesce(Exam_Attempt.submitted_date, Exam_Attempt.started_date)
                range_att_sids = [
                    str(r[0]) for r in session.query(Exam_Attempt.schedule_id).filter(
                        attempt_date_expr >= start_date,
                        attempt_date_expr <= end_date
                    ).distinct().all() if r[0]
                ]
                if range_att_sids:
                    all_test_schedules = q_sched.filter(
                        func.cast(PaperSchedule.schedule_id, String).in_(range_att_sids)
                    ).all()
                if not all_test_schedules:
                    all_test_schedules = q_sched.all()

            all_schedule_ids = [str(s.schedule_id) for s in all_test_schedules if s and s.schedule_id]

            valid_ids = list(set([str(sid) for sid in all_schedule_ids] + [str(eid) for eid in target_exam_ids if eid]))
            if valid_ids:
                matching_attempts = session.query(Exam_Attempt).filter(
                    or_(
                        Exam_Attempt.schedule_id.in_(valid_ids),
                        func.cast(Exam_Attempt.schedule_id, String).in_(valid_ids)
                    )
                ).all()
            else:
                matching_attempts = []

            matching_attempt_ids = [a.attempt_id for a in matching_attempts]
            user_ids_set = {str(a.user_id) for a in matching_attempts if a.user_id}

            schedule_assigned_map = {}
            all_assigned_uids = set(user_ids_set)
            for s in all_test_schedules:
                sid_str = str(s.schedule_id)
                s_uids = _get_paper_schedule_assigned_users(session, s, institute_id=institute_id)
                for a in matching_attempts:
                    if str(a.schedule_id) == sid_str and a.user_id:
                        s_uids.add(str(a.user_id))
                schedule_assigned_map[sid_str] = s_uids
                all_assigned_uids.update(s_uids)

            resolved_exam_id = target_exam_ids[0] if target_exam_ids else (all_test_schedules[0].exam_id if all_test_schedules else None)
            pass_mark = None
            if all_test_schedules and all_test_schedules[0].pass_mark is not None:
                pass_mark = all_test_schedules[0].pass_mark
            elif resolved_exam_id:
                ex = session.query(Exam).filter(Exam.exam_id == resolved_exam_id).first()
                if ex:
                    pass_mark = ex.pass_mark

            return {
                'status': True,
                'mode': 'daterange',
                'schedules': all_test_schedules,
                'schedule_ids': all_schedule_ids,
                'schedule_assigned_map': schedule_assigned_map,
                'attempt_ids': matching_attempt_ids,
                'attempts': matching_attempts,
                'user_ids': list(all_assigned_uids),
                'assigned_user_ids': list(all_assigned_uids),
                'exam_id': resolved_exam_id,
                'pass_mark': pass_mark,
                'start_date': start_date,
                'end_date': end_date,
                'test_mode': 'paper'
            }
        else:
            if not schedule_id:
                return {'status': False, 'message': 'Missing schedule_id for paper test'}

            str_sid = str(schedule_id).strip()
            ps = session.query(PaperSchedule).filter(
                (PaperSchedule.schedule_id == schedule_id) |
                (func.cast(PaperSchedule.schedule_id, String) == str_sid)
            ).first()

            if not ps:
                ps = session.query(PaperSchedule).filter(
                    (func.lower(PaperSchedule.title) == str_sid.lower()) |
                    (func.cast(PaperSchedule.exam_id, String) == str_sid)
                ).first()

            if not ps:
                ex = session.query(Exam).filter(
                    (Exam.exam_id == schedule_id) |
                    (func.cast(Exam.exam_id, String) == str_sid) |
                    (func.lower(Exam.title) == str_sid.lower()),
                    Exam.test_mode == 'paper'
                ).first()
                if ex:
                    ps = session.query(PaperSchedule).filter(PaperSchedule.exam_id == ex.exam_id).first()
                    if not ps:
                        found_sid = str(ex.exam_id)
                        q_attempts = session.query(Exam_Attempt).filter(
                            (func.cast(Exam_Attempt.schedule_id, String) == found_sid) |
                            (func.cast(Exam_Attempt.exam_id, String) == found_sid),
                            Exam_Attempt.status == 'evaluated'
                        )
                        matching_attempts = q_attempts.all()
                        matching_attempt_ids = [a.attempt_id for a in matching_attempts]
                        user_ids_set = {a.user_id for a in matching_attempts if a.user_id}
                        return {
                            'status': True,
                            'mode': 'schedule',
                            'schedules': [ex],
                            'schedule_ids': [found_sid],
                            'attempt_ids': matching_attempt_ids,
                            'attempts': matching_attempts,
                            'user_ids': list(user_ids_set),
                            'exam_id': ex.exam_id,
                            'pass_mark': ex.pass_mark,
                            'test_mode': 'paper'
                        }

            if not ps:
                return {'status': False, 'message': 'Paper schedule not found'}

            return _resolve_paper_schedule_context(session, ps, institute_id=institute_id)

    # Date Range Mode is active if start_date and end_date are provided
    is_date_range = bool(start_date_str and end_date_str)

    if is_date_range:
        try:
            start_date = datetime.strptime(start_date_str[:10] + ' 00:00:00', '%Y-%m-%d %H:%M:%S')
            end_date = datetime.strptime(end_date_str[:10] + ' 23:59:59', '%Y-%m-%d %H:%M:%S')
        except Exception:
            start_date = None
            end_date = None

        if not start_date or not end_date:
            return {'status': False, 'message': 'Invalid date range format'}

        # Find all schedule IDs for the selected test / exam
        q_sched = session.query(ExamSchedule)
        if institute_id:
            q_sched = q_sched.filter(
                (ExamSchedule.institute_id == institute_id) |
                (func.cast(ExamSchedule.institute_id, String) == str(institute_id))
            )

        target_exam_ids = []
        if test_title:
            clean_title = test_title.strip().lower()
            exams = session.query(Exam).filter(
                (func.lower(Exam.title) == clean_title) |
                (func.lower(Exam.title).contains(clean_title))
            ).all()
            target_exam_ids = [e.exam_id for e in exams if e and e.exam_id]

            conds = [
                func.lower(ExamSchedule.title) == clean_title,
                func.lower(ExamSchedule.title).contains(clean_title)
            ]
            if target_exam_ids:
                conds.append(
                    (ExamSchedule.exam_id.in_(target_exam_ids)) |
                    (func.cast(ExamSchedule.exam_id, String).in_([str(eid) for eid in target_exam_ids]))
                )

            q_sched = q_sched.filter(or_(*conds))
        elif exam_id:
            q_sched = q_sched.filter(
                (ExamSchedule.exam_id == exam_id) |
                (func.cast(ExamSchedule.exam_id, String) == str(exam_id))
            )
            target_exam_ids = [exam_id]

        all_test_schedules = q_sched.all()
        all_schedule_ids = [s.schedule_id for s in all_test_schedules if s and s.schedule_id]

        # Fallback matching by title if institute filter produced no schedule
        if not all_schedule_ids and test_title:
            clean_title = test_title.strip().lower()
            q_fallback = session.query(ExamSchedule).filter(
                (func.lower(ExamSchedule.title) == clean_title) |
                (func.lower(ExamSchedule.title).contains(clean_title))
            )
            all_test_schedules = q_fallback.all()
            all_schedule_ids = [s.schedule_id for s in all_test_schedules if s and s.schedule_id]

        if not all_schedule_ids:
            attempt_date_expr = func.coalesce(Exam_Attempt.submitted_date, Exam_Attempt.started_date)
            q_attempts = session.query(Exam_Attempt).filter(
                attempt_date_expr >= start_date,
                attempt_date_expr <= end_date
            )
            matching_attempts = q_attempts.all()
            matching_attempt_ids = [a.attempt_id for a in matching_attempts]
            user_ids_set = {a.user_id for a in matching_attempts if a.user_id}
            return {
                'status': True,
                'mode': 'daterange',
                'schedules': [],
                'schedule_ids': [],
                'attempt_ids': matching_attempt_ids,
                'attempts': matching_attempts,
                'user_ids': list(user_ids_set),
                'exam_id': target_exam_ids[0] if target_exam_ids else None,
                'pass_mark': None,
                'start_date': start_date,
                'end_date': end_date
            }

        str_sched_ids = [str(sid) for sid in all_schedule_ids]
        attempt_date_expr = func.coalesce(Exam_Attempt.submitted_date, Exam_Attempt.started_date)
        q_attempts = session.query(Exam_Attempt).filter(
            (Exam_Attempt.schedule_id.in_(all_schedule_ids)) |
            (func.cast(Exam_Attempt.schedule_id, String).in_(str_sched_ids)),
            attempt_date_expr >= start_date,
            attempt_date_expr <= end_date
        )

        matching_attempts = q_attempts.all()
        matching_attempt_ids = [a.attempt_id for a in matching_attempts]
        user_ids_set = {a.user_id for a in matching_attempts if a.user_id}

        # Also pull users from ExamScheduleMapping and Answer tables
        try:
            mappings = session.query(ExamScheduleMapping).filter(
                (ExamScheduleMapping.schedule_id.in_(all_schedule_ids)) |
                (func.cast(ExamScheduleMapping.schedule_id, String).in_(str_sched_ids))
            ).all()
            for m in mappings:
                if m.user_id:
                    user_ids_set.add(m.user_id)
                elif m.department_id:
                    dept_users = session.query(User.user_id).filter(
                        (User.department_id == m.department_id) |
                        (func.cast(User.department_id, String) == str(m.department_id))
                    ).all()
                    for (duid,) in dept_users:
                        if duid:
                            user_ids_set.add(duid)
                elif m.team_id:
                    team_users = session.query(User.user_id).filter(
                        (User.team_id == m.team_id) |
                        (func.cast(User.team_id, String) == str(m.team_id))
                    ).all()
                    for (tuid,) in team_users:
                        if tuid:
                            user_ids_set.add(tuid)
                elif m.campus_id:
                    campus_users = session.query(User.user_id).filter(
                        (User.campus_id == m.campus_id) |
                        (func.cast(User.campus_id, String) == str(m.campus_id))
                    ).all()
                    for (cuid,) in campus_users:
                        if cuid:
                            user_ids_set.add(cuid)
        except Exception:
            pass

        try:
            ans_uids = session.query(Answer.user_id).filter(
                (Answer.schedule_id.in_(all_schedule_ids)) |
                (func.cast(Answer.schedule_id, String).in_(str_sched_ids))
            ).distinct().all()
            for (auid,) in ans_uids:
                if auid:
                    user_ids_set.add(auid)
        except Exception:
            pass

        matching_user_ids = list(user_ids_set)
        resolved_exam_id = target_exam_ids[0] if target_exam_ids else (all_test_schedules[0].exam_id if all_test_schedules else None)
        pass_mark = None
        if all_test_schedules and all_test_schedules[0].pass_mark is not None:
            pass_mark = all_test_schedules[0].pass_mark
        elif resolved_exam_id:
            ex = session.query(Exam).filter(Exam.exam_id == resolved_exam_id).first()
            if ex:
                pass_mark = ex.pass_mark

        return {
            'status': True,
            'mode': 'daterange',
            'schedules': all_test_schedules,
            'schedule_ids': all_schedule_ids,
            'attempt_ids': matching_attempt_ids,
            'attempts': matching_attempts,
            'user_ids': matching_user_ids,
            'exam_id': resolved_exam_id,
            'pass_mark': pass_mark,
            'start_date': start_date,
            'end_date': end_date
        }

    else:
        # Select Schedule Mode: Filter strictly by schedule_id
        if not schedule_id:
            return {'status': False, 'message': 'Missing schedule_id or date range criteria'}

        str_sid = str(schedule_id).strip()
        schedule = session.query(ExamSchedule).filter(
            (ExamSchedule.schedule_id == schedule_id) |
            (func.cast(ExamSchedule.schedule_id, String) == str_sid)
        ).first()

        # Fallback: search schedule by title or exam_id if not found by schedule_id directly
        if not schedule:
            schedule = session.query(ExamSchedule).filter(
                (func.lower(ExamSchedule.title) == str_sid.lower()) |
                (ExamSchedule.exam_id == schedule_id) |
                (func.cast(ExamSchedule.exam_id, String) == str_sid)
            ).first()

        if not schedule:
            ps = session.query(PaperSchedule).filter(
                (PaperSchedule.schedule_id == schedule_id) |
                (func.cast(PaperSchedule.schedule_id, String) == str_sid) |
                (func.lower(PaperSchedule.title) == str_sid.lower()) |
                (func.cast(PaperSchedule.exam_id, String) == str_sid)
            ).first()
            if ps:
                return _resolve_paper_schedule_context(session, ps, institute_id=institute_id)
            return {'status': False, 'message': 'Schedule not found'}

        found_sid = schedule.schedule_id
        schedule_ids = [found_sid]
        str_sched_ids = [str(found_sid)]

        q_attempts = session.query(Exam_Attempt).filter(
            (Exam_Attempt.schedule_id == found_sid) |
            (func.cast(Exam_Attempt.schedule_id, String).in_(str_sched_ids))
        )
        matching_attempts = q_attempts.all()
        matching_attempt_ids = [a.attempt_id for a in matching_attempts]
        user_ids_set = {a.user_id for a in matching_attempts if a.user_id}

        # Pull assigned users from ExamScheduleMapping
        try:
            mappings = session.query(ExamScheduleMapping).filter(
                (ExamScheduleMapping.schedule_id == found_sid) |
                (func.cast(ExamScheduleMapping.schedule_id, String).in_(str_sched_ids))
            ).all()
            for m in mappings:
                if m.user_id:
                    user_ids_set.add(m.user_id)
                elif m.department_id:
                    dept_users = session.query(User.user_id).filter(
                        (User.department_id == m.department_id) |
                        (func.cast(User.department_id, String) == str(m.department_id))
                    ).all()
                    for (duid,) in dept_users:
                        if duid:
                            user_ids_set.add(duid)
                elif m.team_id:
                    team_users = session.query(User.user_id).filter(
                        (User.team_id == m.team_id) |
                        (func.cast(User.team_id, String) == str(m.team_id))
                    ).all()
                    for (tuid,) in team_users:
                        if tuid:
                            user_ids_set.add(tuid)
                elif m.campus_id:
                    campus_users = session.query(User.user_id).filter(
                        (User.campus_id == m.campus_id) |
                        (func.cast(User.campus_id, String) == str(m.campus_id))
                    ).all()
                    for (cuid,) in campus_users:
                        if cuid:
                            user_ids_set.add(cuid)
        except Exception:
            pass

        # Pull users from Answer table
        try:
            ans_uids = session.query(Answer.user_id).filter(
                (Answer.schedule_id == found_sid) |
                (func.cast(Answer.schedule_id, String).in_(str_sched_ids))
            ).distinct().all()
            for (auid,) in ans_uids:
                if auid:
                    user_ids_set.add(auid)
        except Exception:
            pass

        # If still no users found, fall back to institute users if schedule has institute_id
        if not user_ids_set and schedule.institute_id:
            try:
                inst_users = session.query(User.user_id).filter(
                    (User.institute_id == schedule.institute_id) |
                    (func.cast(User.institute_id, String) == str(schedule.institute_id))
                ).all()
                for (iuid,) in inst_users:
                    if iuid:
                        user_ids_set.add(iuid)
            except Exception:
                pass

        matching_user_ids = list(user_ids_set)

        pass_mark = schedule.pass_mark
        if pass_mark is None and schedule.exam_id:
            ex = session.query(Exam).filter(Exam.exam_id == schedule.exam_id).first()
            if ex:
                pass_mark = ex.pass_mark

        return {
            'status': True,
            'mode': 'schedule',
            'schedules': [schedule],
            'schedule_ids': schedule_ids,
            'attempt_ids': matching_attempt_ids,
            'attempts': matching_attempts,
            'user_ids': matching_user_ids,
            'exam_id': schedule.exam_id,
            'pass_mark': pass_mark
        }


def get_user_wise_report(request):
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    args = getattr(request, 'args', {})
    ctx = resolve_report_context(session, args)
    if not ctx.get('status'):
        return {"statusMessage": ctx.get('message', "No schedules found matching criteria"), "status": False}, 400

    schedule_ids = ctx['schedule_ids']
    attempt_ids = ctx['attempt_ids']
    mode = ctx['mode']
    test_mode = str(ctx.get('test_mode') or args.get('test_mode') or '').strip().lower()
    q = (args.get('q') or '').strip().lower()

    try:
        page = int(args.get('page', 1))
    except Exception:
        page = 1
    try:
        page_size = int(args.get('page_size', 25))
    except Exception:
        page_size = 25

    try:
        user_sched_pairs = set()

        if test_mode == 'paper':
            if mode == 'daterange':
                sched_map = ctx.get('schedule_assigned_map', {})
                if sched_map:
                    for sid, uids in sched_map.items():
                        for uid in uids:
                            user_sched_pairs.add((uid, sid))
                else:
                    assigned_uids = set(str(u) for u in (ctx.get('assigned_user_ids') or []))
                    for sid in schedule_ids:
                        for uid in assigned_uids:
                            user_sched_pairs.add((uid, sid))
                for att in ctx.get('attempts', []):
                    if att.user_id and att.schedule_id:
                        user_sched_pairs.add((att.user_id, att.schedule_id))
            else:
                assigned_uids = set(str(u) for u in (ctx.get('assigned_user_ids') or []))
                primary_sid = schedule_ids[0] if schedule_ids else (ctx.get('exam_id') or None)
                for att in ctx.get('attempts', []):
                    if att.user_id and att.schedule_id:
                        user_sched_pairs.add((att.user_id, att.schedule_id))
                if primary_sid:
                    for uid in assigned_uids:
                        user_sched_pairs.add((uid, primary_sid))
        else:
            for att in ctx['attempts']:
                if att.user_id and att.schedule_id:
                    user_sched_pairs.add((att.user_id, att.schedule_id))

            if mode == 'daterange':
                ans_rows = session.query(Answer.user_id, Answer.schedule_id).filter(
                    Answer.schedule_id.in_(schedule_ids),
                    Answer.created_date >= ctx['start_date'],
                    Answer.created_date <= ctx['end_date']
                ).distinct().all()
                for uid, sid in ans_rows:
                    if uid and sid:
                        user_sched_pairs.add((uid, sid))
            else:
                ans_rows = session.query(Answer.user_id, Answer.schedule_id).filter(
                    Answer.schedule_id.in_(schedule_ids)
                ).distinct().all()
                for uid, sid in ans_rows:
                    if uid and sid:
                        user_sched_pairs.add((uid, sid))

            if not user_sched_pairs:
                for uid in ctx['user_ids']:
                    if schedule_ids:
                        user_sched_pairs.add((uid, schedule_ids[0]))

        user_sched_list = list(user_sched_pairs)
        rows = []
        default_pass_mark = ctx.get('pass_mark')

        # Pre-load department, team, campus lookups to support filter by Name OR ID
        dept_records = session.query(InstituteDepartment).all()
        dept_id_to_name = {str(d.department_id).strip().lower(): (d.name or '').strip().lower() for d in dept_records if d.department_id}
        dept_name_to_id = {(d.name or '').strip().lower(): str(d.department_id).strip().lower() for d in dept_records if d.name}

        team_records = session.query(InstituteTeam).all()
        team_id_to_name = {str(t.team_id).strip().lower(): (t.name or '').strip().lower() for t in team_records if t.team_id}
        team_name_to_id = {(t.name or '').strip().lower(): str(t.team_id).strip().lower() for t in team_records if t.name}
        team_name_to_ids = {}
        for t in team_records:
            if t.name:
                name_key = (t.name or '').strip().lower()
                team_name_to_ids.setdefault(name_key, set()).add(str(t.team_id).strip().lower())

        campus_records = session.query(InstituteCampus).all()
        campus_id_to_name = {str(c.campus_id).strip().lower(): (c.name or '').strip().lower() for c in campus_records if c.campus_id}
        campus_name_to_id = {(c.name or '').strip().lower(): str(c.campus_id).strip().lower() for c in campus_records if c.name}

        for uid, sid in user_sched_list:
            user = session.query(User).filter(
                (User.user_id == uid) |
                (func.cast(User.user_id, String) == str(uid))
            ).first()
            if not user:
                continue

            if args.get('department_id'):
                depts = [d.strip().lower() for d in args.get('department_id').split(',') if d.strip()]
                valid_depts = set(depts)
                for d in depts:
                    if d in dept_name_to_id:
                        valid_depts.add(dept_name_to_id[d])
                    if d in dept_id_to_name:
                        valid_depts.add(dept_id_to_name[d])
                u_dept_id = str(user.department_id).strip().lower() if user.department_id else ''
                u_dept_name = dept_id_to_name.get(u_dept_id, '')
                is_dept_match = (u_dept_id in valid_depts) or (u_dept_name in valid_depts)
                if not is_dept_match and test_mode == 'paper':
                    sched_dept = session.query(PaperScheduleMapping.department_id).filter(
                        func.cast(PaperScheduleMapping.schedule_id, String) == str(sid),
                        PaperScheduleMapping.department_id.isnot(None)
                    ).first()
                    if sched_dept and sched_dept[0]:
                        sd_id = str(sched_dept[0]).strip().lower()
                        sd_name = dept_id_to_name.get(sd_id, '')
                        if sd_id in valid_depts or sd_name in valid_depts:
                            is_dept_match = True
                if not is_dept_match:
                    continue

            if args.get('team_id'):
                teams = [t.strip().lower() for t in args.get('team_id').split(',') if t.strip()]
                valid_teams = set(teams)
                for t in teams:
                    if t in team_name_to_ids:
                        valid_teams.update(team_name_to_ids[t])
                    if t in team_name_to_id:
                        valid_teams.add(team_name_to_id[t])
                    if t in team_id_to_name:
                        valid_teams.add(team_id_to_name[t])
                u_team_id = str(user.team_id).strip().lower() if user.team_id else ''
                u_team_name = team_id_to_name.get(u_team_id, '')

                is_match = (u_team_id in valid_teams) or (u_team_name in valid_teams)
                # For paper tests, also check if the schedule mapping assigned this student with the team
                if not is_match and test_mode == 'paper':
                    sched_team = session.query(PaperScheduleMapping.team_id).filter(
                        func.cast(PaperScheduleMapping.schedule_id, String) == str(sid),
                        PaperScheduleMapping.team_id.isnot(None)
                    ).first()
                    if sched_team and sched_team[0]:
                        st_id = str(sched_team[0]).strip().lower()
                        st_name = team_id_to_name.get(st_id, '')
                        if st_id in valid_teams or st_name in valid_teams:
                            is_match = True

                if not is_match:
                    continue

            if args.get('campus_id'):
                camps = [c.strip().lower() for c in args.get('campus_id').split(',') if c.strip()]
                valid_camps = set(camps)
                for c in camps:
                    if c in campus_name_to_id:
                        valid_camps.add(campus_name_to_id[c])
                    if c in campus_id_to_name:
                        valid_camps.add(campus_id_to_name[c])
                u_camp_id = str(user.campus_id).strip().lower() if user.campus_id else ''
                u_camp_name = campus_id_to_name.get(u_camp_id, '')
                if u_camp_id not in valid_camps and u_camp_name not in valid_camps:
                    continue

            if args.get('active_status'):
                req_active = 1 if args.get('active_status').lower() == 'active' else 0
                if user.active_status != req_active:
                    continue
            if args.get('country_id') and user.country_id != args.get('country_id'):
                continue
            if args.get('city_id') and user.city_id != args.get('city_id'):
                continue

            sched_obj = next((s for s in ctx.get('schedules', []) if str(s.schedule_id) == str(sid)), None)
            str_sid = str(sid)

            if mode == 'daterange':
                # Strictly isolate attempts to this specific schedule session
                user_attempts = [
                    a for a in ctx.get('attempts', [])
                    if (str(a.user_id) == str(uid)) and (str(a.schedule_id) == str_sid)
                ]
                # Fallback for historical attempts that used master exam_id
                if not user_attempts and sched_obj and getattr(sched_obj, 'exam_id', None):
                    legacy_eid = str(sched_obj.exam_id)
                    user_attempts = [
                        a for a in ctx.get('attempts', [])
                        if (str(a.user_id) == str(uid)) and (str(a.schedule_id) == legacy_eid)
                    ]
            else:
                user_attempts = session.query(Exam_Attempt).filter(
                    (func.cast(Exam_Attempt.schedule_id, String) == str_sid),
                    (func.cast(Exam_Attempt.user_id, String) == str(uid))
                ).all()
                if not user_attempts and sched_obj and getattr(sched_obj, 'exam_id', None):
                    legacy_eid = str(sched_obj.exam_id)
                    user_attempts = session.query(Exam_Attempt).filter(
                        (func.cast(Exam_Attempt.schedule_id, String) == legacy_eid),
                        (func.cast(Exam_Attempt.user_id, String) == str(uid))
                    ).all()

            if mode == 'daterange':
                att_ids_for_pair = [a.attempt_id for a in user_attempts if a.attempt_id]
                if att_ids_for_pair:
                    answers = session.query(Answer).filter(
                        func.cast(Answer.user_id, String) == str(uid),
                        func.cast(Answer.attempt_id, String).in_([str(aid) for aid in att_ids_for_pair if aid])
                    ).all()
                else:
                    answers = session.query(Answer).filter(
                        func.cast(Answer.user_id, String) == str(uid),
                        func.cast(Answer.schedule_id, String) == str_sid,
                        Answer.created_date >= ctx['start_date'],
                        Answer.created_date <= ctx['end_date']
                    ).all()
            else:
                answers = session.query(Answer).filter(
                    func.cast(Answer.schedule_id, String) == str_sid,
                    func.cast(Answer.user_id, String) == str(uid)
                ).all()
                if not answers and sched_obj and getattr(sched_obj, 'exam_id', None):
                    answers = session.query(Answer).filter(
                        func.cast(Answer.schedule_id, String) == str(sched_obj.exam_id),
                        func.cast(Answer.user_id, String) == str(uid)
                    ).all()

            grouped = {}
            for ans in answers:
                qid = ans.question_id
                is_corr = (ans.is_correct or 0)
                if qid not in grouped or is_corr > grouped[qid]:
                    grouped[qid] = is_corr

            questions_attempted = len(grouped)
            correct = sum(1 for qid, is_corr in grouped.items() if is_corr == 1)
            wrong = questions_attempted - correct

            total_marks = 0
            if sched_obj and sched_obj.exam_id:
                eqm_qids = [qm.question_id for qm in session.query(ExamQuestionMapping.question_id).filter(ExamQuestionMapping.exam_id == sched_obj.exam_id).all()]
                if eqm_qids:
                    total_marks = session.query(func.sum(Question.marks)).filter(Question.question_id.in_(eqm_qids)).scalar() or 0
                if not total_marks:
                    ex_obj = session.query(Exam).filter(Exam.exam_id == sched_obj.exam_id).first()
                    if ex_obj and getattr(ex_obj, 'total_questions', None):
                        total_marks = ex_obj.total_questions
            if not total_marks and sched_obj and getattr(sched_obj, 'total_marks', None):
                total_marks = sched_obj.total_marks
            if not total_marks:
                question_ids = list(grouped.keys())
                if question_ids:
                    total_marks = session.query(func.sum(Question.marks)).filter(Question.question_id.in_(question_ids)).scalar() or 0

            marks = sum((a.marks_awarded or 0) for a in answers)
            if marks == 0 and user_attempts and getattr(user_attempts[0], 'score', None) is not None and user_attempts[0].score > 0:
                marks = user_attempts[0].score

            if questions_attempted == 0 and answers:
                questions_attempted = len(answers)
            if questions_attempted == 0 and sched_obj and getattr(sched_obj, 'total_questions', None):
                questions_attempted = sched_obj.total_questions

            pass_mark = sched_obj.pass_mark if (sched_obj and sched_obj.pass_mark is not None) else default_pass_mark

            best_percentage = None
            result = ''
            if user_attempts:
                eval_atts = [
                    a for a in user_attempts
                    if getattr(a, 'status', '') == 'evaluated'
                    or getattr(a, 'percentage', None) is not None
                    or getattr(a, 'score', None) is not None
                ]
                if eval_atts:
                    for ea in eval_atts:
                        if ea.percentage is not None:
                            if best_percentage is None or ea.percentage > best_percentage:
                                best_percentage = ea.percentage
                        elif getattr(ea, 'score', None) is not None and total_marks and total_marks > 0:
                            calc_pct = round((float(ea.score) / float(total_marks)) * 100, 2)
                            if best_percentage is None or calc_pct > best_percentage:
                                best_percentage = calc_pct
                    if best_percentage is not None:
                        if pass_mark is not None:
                            result = 'Pass' if best_percentage >= pass_mark else 'Fail'
                        else:
                            result = 'Pass' if best_percentage >= 50 else 'Fail'
                    else:
                        result = 'Evaluated'
                elif answers:
                    total_awarded = sum(float(a.marks_awarded or 0.0) for a in answers)
                    if total_marks and total_marks > 0:
                        best_percentage = round((total_awarded / float(total_marks)) * 100, 2)
                        eff_pm = pass_mark if pass_mark is not None else 50
                        result = 'Pass' if best_percentage >= eff_pm else 'Fail'
                    else:
                        result = 'Pending' if test_mode == 'paper' else 'Submitted'
                else:
                    result = 'Pending' if test_mode == 'paper' else (getattr(user_attempts[0], 'status', None) or 'In Progress')
            elif answers:
                total_awarded = sum(float(a.marks_awarded or 0.0) for a in answers)
                if total_marks and total_marks > 0:
                    best_percentage = round((total_awarded / float(total_marks)) * 100, 2)
                    eff_pm = pass_mark if pass_mark is not None else 50
                    result = 'Pass' if best_percentage >= eff_pm else 'Fail'
                else:
                    result = 'Pending' if test_mode == 'paper' else ('Evaluated' if any(a.is_validated for a in answers) else 'Submitted')
            else:
                result = 'Pending' if test_mode == 'paper' else 'No Attempt'

            if test_mode == 'paper' and not result:
                result = 'Pending'

            attempt_date_str = None
            if user_attempts:
                dt = user_attempts[0].submitted_date or user_attempts[0].started_date
                if dt:
                    attempt_date_str = dt.strftime('%Y-%m-%dT%H:%M:%SZ')
            if not attempt_date_str and answers and answers[0].created_date:
                attempt_date_str = answers[0].created_date.strftime('%Y-%m-%dT%H:%M:%SZ')
            if not attempt_date_str and sched_obj:
                s_dt = getattr(sched_obj, 'start_time', None) or getattr(sched_obj, 'start_date', None) or getattr(sched_obj, 'created_date', None)
                if s_dt and hasattr(s_dt, 'strftime'):
                    attempt_date_str = s_dt.strftime('%Y-%m-%dT%H:%M:%SZ')

            all_user_sched_attempts = user_attempts

            retest_attempts = [a for a in all_user_sched_attempts if (a.attempt_number and a.attempt_number > 1)]
            retest_taken = "Yes" if retest_attempts else "No"
            retest_pct = None
            retest_date_str = None
            retest_result = None
            if retest_attempts:
                best_retest = max(retest_attempts, key=lambda a: (a.percentage or 0))
                retest_pct = best_retest.percentage
                rdt = best_retest.submitted_date or best_retest.started_date
                if rdt:
                    retest_date_str = rdt.strftime('%Y-%m-%dT%H:%M:%SZ')
                if pass_mark is not None:
                    retest_result = 'Pass' if (retest_pct is not None and retest_pct >= pass_mark) else 'Fail'
            # Check if any question has real manual review / mark edits / comments
            has_manual_review = False
            try:
                user_att_ids = [a.attempt_id for a in all_user_sched_attempts if a.attempt_id]
                if not user_att_ids and user_attempts:
                    user_att_ids = [a.attempt_id for a in user_attempts if a.attempt_id]

                ans_ids = [a.answer_id for a in answers if getattr(a, 'answer_id', None)]

                has_history = False
                if ans_ids:
                    has_history = session.query(MarksHistory).filter(
                        MarksHistory.answer_id.in_(ans_ids),
                        (
                            (MarksHistory.edit_reason.isnot(None) & (MarksHistory.edit_reason != '')) |
                            (
                                MarksHistory.updated_by.isnot(None) &
                                (MarksHistory.updated_by != '') &
                                (MarksHistory.updated_by != 'SYSTEM') &
                                (MarksHistory.updated_by != 'System') &
                                (MarksHistory.updated_by != 'cac37fab-4de6-4792-969b-96e57e3c910a')
                            )
                        )
                    ).first() is not None
                elif user_att_ids:
                    has_history = session.query(MarksHistory).join(
                        Answer, MarksHistory.answer_id == Answer.answer_id
                    ).filter(
                        Answer.attempt_id.in_(user_att_ids),
                        (
                            (MarksHistory.edit_reason.isnot(None) & (MarksHistory.edit_reason != '')) |
                            (
                                MarksHistory.updated_by.isnot(None) &
                                (MarksHistory.updated_by != '') &
                                (MarksHistory.updated_by != 'SYSTEM') &
                                (MarksHistory.updated_by != 'System') &
                                (MarksHistory.updated_by != 'cac37fab-4de6-4792-969b-96e57e3c910a')
                            )
                        )
                    ).first() is not None

                has_manual_comment = False
                if user_att_ids:
                    has_manual_comment = session.query(ExamReviewComments).filter(
                        ExamReviewComments.attempt_id.in_(user_att_ids),
                        (
                            (ExamReviewComments.edit_reason.isnot(None) & (ExamReviewComments.edit_reason != '')) |
                            (
                                ExamReviewComments.edited_by.isnot(None) &
                                (ExamReviewComments.edited_by != '') &
                                (ExamReviewComments.edited_by != 'SYSTEM') &
                                (ExamReviewComments.edited_by != 'cac37fab-4de6-4792-969b-96e57e3c910a')
                            )
                        )
                    ).first() is not None
                    if not has_manual_comment:
                        has_manual_comment = session.query(ExamReviewCommentsHistory).filter(
                            ExamReviewCommentsHistory.attempt_id.in_(user_att_ids),
                            (ExamReviewCommentsHistory.edit_reason.isnot(None) & (ExamReviewCommentsHistory.edit_reason != ''))
                        ).first() is not None

                has_ans_manual = any(
                    bool(
                        (getattr(a, 'edit_reason', None) and str(a.edit_reason).strip()) or
                        (
                            getattr(a, 'manual_marks', None) is not None and
                            getattr(a, 'ai_marks', None) is not None and
                            a.manual_marks != a.ai_marks
                        )
                    )
                    for a in answers
                )

                if has_history or has_manual_comment or has_ans_manual:
                    has_manual_review = True
            except Exception as ex:
                print(f"[get_user_report] Error checking manual review: {ex}")
                has_manual_review = False

            rows.append({
                'attempt_id': user_attempts[0].attempt_id if user_attempts else None,
                'user_id': uid,
                'schedule_id': str(sid),
                'student_name': user.full_name or getattr(user, 'user_name', '') or user.email or 'Student',
                'name': user.full_name or getattr(user, 'user_name', '') or user.email or 'Student',
                'status': user_attempts[0].status if (user_attempts and getattr(user_attempts[0], 'status', None)) else ('pending' if test_mode == 'paper' else result),
                'test_taken_date': attempt_date_str,
                'questions_attempted': questions_attempted,
                'correct_answers': correct,
                'wrong_answers': wrong,
                'total_marks': total_marks,
                'marks_obtained': marks,
                'result': result,
                'percentage': round(best_percentage, 2) if best_percentage is not None else None,
                'retest_taken': retest_taken,
                'retest_percentage': round(retest_pct, 2) if retest_pct is not None else None,
                'retest_date': retest_date_str,
                'retest_result': retest_result,
                'manual_review': 'Manual Review' if has_manual_review else None,
                'has_manual_review': has_manual_review
            })

        if q:
            rows = [r for r in rows if q in (r['student_name'] or '').lower()]

        sort_by = args.get('sort_by', 'student_name')
        order = args.get('order', 'asc')
        reverse = (order.lower() == 'desc')
        try:
            if sort_by == 'student_name':
                rows.sort(key=lambda r: (r.get('student_name') is None, (r.get('student_name') or '').lower()), reverse=reverse)
            elif sort_by in ('test_taken_date', 'date'):
                rows.sort(key=lambda r: (r.get('test_taken_date') is None, r.get('test_taken_date') or ''), reverse=reverse)
            elif sort_by == 'retest_date':
                rows.sort(key=lambda r: (r.get('retest_date') is None, r.get('retest_date') or ''), reverse=reverse)
            elif sort_by == 'percentage':
                rows.sort(key=lambda r: (r.get('percentage') is None, float(r.get('percentage')) if r.get('percentage') is not None else -1.0), reverse=reverse)
            elif sort_by == 'retest_percentage':
                rows.sort(key=lambda r: (r.get('retest_percentage') is None, float(r.get('retest_percentage')) if r.get('retest_percentage') is not None else -1.0), reverse=reverse)
            else:
                rows.sort(key=lambda r: (r.get(sort_by) is None, r.get(sort_by)), reverse=reverse)
        except Exception as ex:
            print(f"[get_user_report] Sort error: {ex}")
            rows.sort(key=lambda r: (r.get('student_name') or '').lower())

        total = len(rows)
        start = (page - 1) * page_size
        end = start + page_size
        paged = rows[start:end]

        return {
            'statusMessage': 'User-wise report retrieved',
            'status': True,
            'data': {
                'items': paged,
                'total': total,
                'page': page,
                'page_size': page_size
            }
        }, 200
    except Exception as e:
        lineno = e.__traceback__.tb_lineno if getattr(e, "__traceback__", None) else 'N/A'
        print(f'Error generating user-wise report {e}, at line {lineno}')
        return {"statusMessage": f"Error generating report: {str(e)}", "status": False}, 500


def get_exam_analytics(request):
    import time
    t_start = time.perf_counter()
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    args = getattr(request, 'args', {})
    t0 = time.perf_counter()
    ctx = resolve_report_context(session, args)
    t_ctx = time.perf_counter() - t0

    if not ctx.get('status'):
        return {"statusMessage": ctx.get('message', "No schedules found matching criteria"), "status": False}, 400

    schedule_ids = ctx['schedule_ids']
    attempt_ids = ctx['attempt_ids']
    mode = ctx['mode']
    exam_id = ctx.get('exam_id')
    is_paper_mode = str(ctx.get('test_mode') or args.get('test_mode') or '').strip().lower() == 'paper'

    try:
        t1 = time.perf_counter()
        if not exam_id and schedule_ids:
            sched = session.query(ExamSchedule).filter(ExamSchedule.schedule_id.in_(schedule_ids)).first()
            if sched:
                exam_id = sched.exam_id

        if mode == 'daterange':
            if attempt_ids:
                ans_q = session.query(Answer.user_id).filter(Answer.attempt_id.in_(attempt_ids))
            else:
                ans_q = session.query(Answer.user_id).filter(
                    Answer.schedule_id.in_(schedule_ids),
                    Answer.created_date >= ctx['start_date'],
                    Answer.created_date <= ctx['end_date']
                )
        else:
            ans_q = session.query(Answer.user_id).filter(Answer.schedule_id.in_(schedule_ids))

        participant_ids = ans_q.distinct().all()
        participant_count = len([p[0] for p in participant_ids if p and p[0]])

        mappings = session.query(ExamMapping).filter(ExamMapping.exam_id == exam_id).all() if exam_id else []

        eqm_qids = [qm.question_id for qm in session.query(ExamQuestionMapping.question_id).filter(ExamQuestionMapping.exam_id == exam_id).all()] if exam_id else []

        cat_ids = [m.category_id for m in mappings if m.category_id]
        cat_qids = []
        if cat_ids and not is_paper_mode:
            cat_qids = [qm.question_id for qm in session.query(QuestionMapping.question_id).filter(QuestionMapping.category_id.in_(cat_ids)).all()]

        if mode == 'daterange':
            if attempt_ids:
                ans_qids = [qid[0] for qid in session.query(Answer.question_id).filter(Answer.attempt_id.in_(attempt_ids)).distinct().all()]
            else:
                ans_qids = [qid[0] for qid in session.query(Answer.question_id).filter(
                    Answer.schedule_id.in_(schedule_ids),
                    Answer.created_date >= ctx['start_date'],
                    Answer.created_date <= ctx['end_date']
                ).distinct().all()]
        else:
            ans_qids = [qid[0] for qid in session.query(Answer.question_id).filter(Answer.schedule_id.in_(schedule_ids)).distinct().all()]

        combined_qids = []
        seen_qids = set()
        for qid in eqm_qids + cat_qids + ans_qids:
            if qid and qid not in seen_qids:
                seen_qids.add(qid)
                combined_qids.append(qid)

        question_ids = combined_qids
        t_setup = time.perf_counter() - t1

        # --- BULK FETCHING TO ELIMINATE N+1 QUERIES ---
        t_bulk_start = time.perf_counter()

        # 1. Bulk fetch all Question objects
        q_objs = session.query(Question).filter(Question.question_id.in_(question_ids)).all() if question_ids else []
        q_map = {str(q.question_id): q for q in q_objs}

        # 2. Bulk fetch Question -> Category Mappings
        cat_mappings = session.query(
            QuestionMapping.question_id, Categories.category_id, Categories.name, Categories.type
        ).join(
            Categories, QuestionMapping.category_id == Categories.category_id
        ).filter(QuestionMapping.question_id.in_(question_ids)).all() if question_ids else []

        q_cat_map = {}
        for qid_val, cid_val, cname_val, ctype_val in cat_mappings:
            q_cat_map[str(qid_val)] = (cid_val, cname_val, ctype_val)

        # Fallback ExamQuestionMapping categories
        eqm_cats = session.query(
            ExamQuestionMapping.question_id, ExamQuestionMapping.category_id, Categories.name, Categories.type
        ).outerjoin(
            Categories, ExamQuestionMapping.category_id == Categories.category_id
        ).filter(
            ExamQuestionMapping.exam_id == exam_id,
            ExamQuestionMapping.question_id.in_(question_ids)
        ).all() if (exam_id and question_ids) else []

        eqm_cat_map = {}
        for qid_val, cid_val, cname_val, ctype_val in eqm_cats:
            eqm_cat_map[str(qid_val)] = (cid_val, cname_val or str(cid_val), ctype_val or '')

        # 3. Bulk fetch Answers for statistics
        if mode == 'daterange':
            if attempt_ids:
                answers_db = session.query(Answer.question_id, Answer.user_id, Answer.attempt_id, Answer.is_correct, Answer.selected_option_id).filter(
                    Answer.attempt_id.in_(attempt_ids),
                    Answer.question_id.in_(question_ids)
                ).all() if question_ids else []
            else:
                answers_db = session.query(Answer.question_id, Answer.user_id, Answer.attempt_id, Answer.is_correct, Answer.selected_option_id).filter(
                    Answer.schedule_id.in_(schedule_ids),
                    Answer.created_date >= ctx['start_date'],
                    Answer.created_date <= ctx['end_date'],
                    Answer.question_id.in_(question_ids)
                ).all() if question_ids else []
        else:
            answers_db = session.query(Answer.question_id, Answer.user_id, Answer.attempt_id, Answer.is_correct, Answer.selected_option_id).filter(
                Answer.schedule_id.in_(schedule_ids),
                Answer.question_id.in_(question_ids)
            ).all() if question_ids else []

        # Pre-group answers by question_id in memory
        user_attempts_map = {}
        user_q_attempts_map = {}
        mistakes_map = {}
        wrong_opt_counts = {}

        for qid_val, uid_val, att_val, is_corr, opt_val in answers_db:
            sqid = str(qid_val)
            if sqid not in user_attempts_map:
                user_attempts_map[sqid] = set()
                user_q_attempts_map[sqid] = set()
                mistakes_map[sqid] = set()
                wrong_opt_counts[sqid] = {}

            if uid_val is not None:
                user_attempts_map[sqid].add(str(uid_val))
                user_q_attempts_map[sqid].add((str(uid_val), str(att_val or '')))

            if is_corr == 0:
                mistakes_map[sqid].add((str(uid_val or ''), str(att_val or '')))
                if opt_val is not None:
                    sopt = str(opt_val)
                    wrong_opt_counts[sqid][sopt] = wrong_opt_counts[sqid].get(sopt, 0) + 1

        # 4. Bulk fetch Options for wrong answer distribution
        options_db = session.query(Option.options_id, Option.option_text, Option.question_id, Option.is_correct).filter(
            Option.question_id.in_(question_ids)
        ).all() if question_ids else []

        q_options_map = {}
        for opt_id, opt_txt, qid_val, is_corr in options_db:
            sqid = str(qid_val)
            if sqid not in q_options_map:
                q_options_map[sqid] = []
            q_options_map[sqid].append((str(opt_id), opt_txt, int(is_corr or 0)))

        t_bulk_fetch = time.perf_counter() - t_bulk_start

        # Build question_summary array in memory
        t_calc_start = time.perf_counter()
        media_map = {}
        if question_ids:
            try:
                all_media = session.query(QuestionMedia).filter(
                    (QuestionMedia.question_id.in_(question_ids)) |
                    (func.cast(QuestionMedia.question_id, String).in_([str(q) for q in question_ids])),
                    QuestionMedia.active_status == 1
                ).order_by(QuestionMedia.order_number.asc()).all()
                for m in all_media:
                    sqid = str(m.question_id)
                    if sqid not in media_map:
                        media_map[sqid] = []
                    media_map[sqid].append({
                        'media_id': str(m.media_id),
                        'media_type': m.media_type,
                        'file_url': m.file_url,
                        'url': m.file_url,
                        'gcs_path': m.gcs_path,
                        'caption': m.caption,
                        'original_filename': m.original_filename,
                        'play_limit': getattr(m, 'play_limit', 0) or 0
                    })
            except Exception as m_err:
                print(f"Error fetching question media for analytics: {m_err}")

        question_summary = []
        for idx, qid in enumerate(question_ids, start=1):
            sqid = str(qid)
            qobj = q_map.get(sqid)
            if not qobj:
                continue

            c_info = q_cat_map.get(sqid)
            if c_info:
                category_id, category_name, _ = c_info
            else:
                eqm_info = eqm_cat_map.get(sqid)
                if eqm_info:
                    category_id, category_name, _ = eqm_info
                else:
                    category_id, category_name = None, None

            user_attempts = len(user_attempts_map.get(sqid, set()))
            total_attempts = len(user_q_attempts_map.get(sqid, set()))
            mistakes = len(mistakes_map.get(sqid, set()))
            error_pct = (mistakes / total_attempts * 100) if total_attempts > 0 else 0

            question_summary.append({
                'sno': idx,
                'question_id': qid,
                'category_id': category_id,
                'category_name': category_name,
                'question_text': qobj.question_text,
                'question_type': qobj.question_type,
                'media': media_map.get(sqid, []),
                'user_attempts': int(user_attempts),
                'attempts': int(total_attempts),
                'mistakes': int(mistakes),
                'error_percentage': round(error_pct, 2)
            })

        # Bulk fetch Exam_Attempt for attempt sequence identification
        if attempt_ids:
            attempt_objs = session.query(
                Exam_Attempt.attempt_id, Exam_Attempt.user_id, Exam_Attempt.attempt_number, Exam_Attempt.started_date
            ).filter(
                (Exam_Attempt.attempt_id.in_(attempt_ids)) | (Exam_Attempt.schedule_id.in_(schedule_ids))
            ).order_by(Exam_Attempt.user_id, Exam_Attempt.started_date.asc()).all() if schedule_ids else []
        elif schedule_ids:
            attempt_objs = session.query(
                Exam_Attempt.attempt_id, Exam_Attempt.user_id, Exam_Attempt.attempt_number, Exam_Attempt.started_date
            ).filter(
                Exam_Attempt.schedule_id.in_(schedule_ids)
            ).order_by(Exam_Attempt.user_id, Exam_Attempt.started_date.asc()).all()
        else:
            attempt_objs = []

        user_attempt_counter = {}
        attempt_num_map = {}
        att_date_map = {}
        for att_id, u_id, att_num, s_date in attempt_objs:
            uk = str(u_id or '').strip()
            user_attempt_counter[uk] = user_attempt_counter.get(uk, 0) + 1
            seq = int(att_num) if (att_num is not None and int(att_num) > 0) else user_attempt_counter[uk]
            if att_id is not None:
                ak = str(att_id).strip().lower()
                attempt_num_map[ak] = seq
                if s_date:
                    att_date_map[ak] = s_date

        # Fallback sequence map per user based on answers_db
        user_distinct_atts = {}
        for qid_val, uid_val, att_val, is_corr, opt_val in answers_db:
            uk = str(uid_val or '').strip()
            ak = str(att_val or '').strip().lower()
            if uk and ak:
                user_distinct_atts.setdefault(uk, set()).add(ak)

        fallback_attempt_map = {}
        for uk, att_set in user_distinct_atts.items():
            sorted_atts = sorted(list(att_set), key=lambda x: att_date_map.get(x, x))
            for idx, ak in enumerate(sorted_atts, start=1):
                if ak not in attempt_num_map:
                    fallback_attempt_map[(uk, ak)] = idx

        # Build category_rows in memory
        category_rows = []
        mapped_cat_ids = []
        for m in mappings:
            if m.category_id:
                cid_str = str(m.category_id).strip()
                if cid_str and cid_str not in mapped_cat_ids:
                    mapped_cat_ids.append(cid_str)

        for q in question_summary:
            cid = q.get('category_id')
            if cid:
                cid_str = str(cid).strip()
                if cid_str and cid_str not in mapped_cat_ids:
                    mapped_cat_ids.append(cid_str)

        cat_db_objs = session.query(Categories).filter(Categories.category_id.in_(mapped_cat_ids)).all() if mapped_cat_ids else []
        cat_info_map = {str(c.category_id): c for c in cat_db_objs}

        desc_types = {'descriptive', 'subjective', 'essay', 'paragraph', 'long_answer', 'description'}

        def _build_category_row(cat_id, group_qs, forced_type=None):
            group_qids_list = [str(q['question_id']) for q in group_qs]

            if group_qs:
                total_questions = len(group_qs)
            else:
                m = next((mp for mp in mappings if str(mp.category_id) == str(cat_id)), None)
                total_questions = (m.number_of_questions or 0) if m else 0

            if group_qids_list:
                cat_participants = set()
                cat_user_q_attempts = set()
                total_wrong_answers = 0
                first_attempt_count = 0
                second_attempt_count = 0
                for cqid in group_qids_list:
                    cat_participants.update(user_attempts_map.get(cqid, set()))
                    for uid, att in user_q_attempts_map.get(cqid, set()):
                        cat_user_q_attempts.add((uid, cqid, att))
                        ak = str(att or '').strip().lower()
                        uk = str(uid or '').strip()
                        att_seq = attempt_num_map.get(ak) or fallback_attempt_map.get((uk, ak), 1)
                        if att_seq == 1:
                            first_attempt_count += 1
                        else:
                            second_attempt_count += 1
                    total_wrong_answers += len(mistakes_map.get(cqid, set()))

                cat_participant_count = len(cat_participants)
                total_attempts = len(cat_user_q_attempts)
                total_correct_answers = total_attempts - total_wrong_answers
            else:
                total_attempts = 0
                total_wrong_answers = 0
                cat_participant_count = 0
                total_correct_answers = 0
                first_attempt_count = 0
                second_attempt_count = 0

            error_percentage = (total_wrong_answers / total_attempts * 100) if total_attempts > 0 else 0
            denom = (total_attempts * cat_participant_count) if (total_attempts and cat_participant_count) else 0
            impact_percentage = (total_wrong_answers / denom * 100) if denom > 0 else 0

            category_name = None
            category_type = None
            if group_qs and group_qs[0].get('category_name'):
                category_name = group_qs[0]['category_name']

            cat_obj = cat_info_map.get(str(cat_id))
            if cat_obj:
                if not category_name:
                    category_name = cat_obj.name
                category_type = cat_obj.type

            if forced_type:
                category_type = forced_type

            return {
                'category_id': cat_id,
                'category_name': category_name or str(cat_id),
                'category_type': category_type or '',
                'type': category_type or '',
                'total_questions': int(total_questions),
                'no_of_students': int(cat_participant_count),
                'total_attempts': int(total_attempts),
                'first_attempt_count': int(first_attempt_count),
                'second_attempt_count': int(second_attempt_count),
                'correct_answers': int(total_correct_answers),
                'wrong_answers': int(total_wrong_answers),
                'error_percentage': round(error_percentage, 2),
                'impact_percentage': round(impact_percentage, 2)
            }

        for cat_id in mapped_cat_ids:
            cat_qs = [q for q in question_summary if q.get('category_id') is not None and str(q.get('category_id')) == str(cat_id)]
            if is_paper_mode and cat_qs:
                obj_qs = [q for q in cat_qs if str(q.get('question_type') or '').strip().lower() not in desc_types]
                desc_qs = [q for q in cat_qs if str(q.get('question_type') or '').strip().lower() in desc_types]
                if obj_qs:
                    category_rows.append(_build_category_row(cat_id, obj_qs, forced_type='objective'))
                if desc_qs:
                    category_rows.append(_build_category_row(cat_id, desc_qs, forced_type='descriptive'))
            else:
                category_rows.append(_build_category_row(cat_id, cat_qs))

        # Build wrong_answer_distribution in memory
        wrong_answer_distribution = []
        for q in question_summary:
            sqid = str(q['question_id'])
            opts = q_options_map.get(sqid, [])
            opts_wrong_counts = wrong_opt_counts.get(sqid, {})

            dist = []
            total_sel = 0
            for opt_id, opt_text, is_corr in opts:
                if is_corr == 0:
                    cnt = opts_wrong_counts.get(opt_id, 0)
                    total_sel += cnt
                    dist.append({
                        'option_id': opt_id,
                        'option_text': opt_text,
                        'count': int(cnt),
                        'percentage': 0
                    })

            for d in dist:
                pct = (d['count'] / total_sel * 100) if total_sel > 0 else 0
                d['percentage'] = round(pct, 2)

            wrong_answer_distribution.append({
                'question_id': q['question_id'],
                'question_text': q['question_text'],
                'distribution': dist
            })
        t_calc = time.perf_counter() - t_calc_start

        t_total = time.perf_counter() - t_start

        print(f"\n[OPTIMIZED BENCHMARK] /get-exam-analytics:")
        print(f"  Total Questions: {len(question_ids)}, Categories: {len(mapped_cat_ids)}")
        print(f"  1. Context Resolution: {t_ctx*1000:.2f} ms")
        print(f"  2. Setup & ID Mapping: {t_setup*1000:.2f} ms")
        print(f"  3. Bulk SQL Query Fetch (5 queries total): {t_bulk_fetch*1000:.2f} ms")
        print(f"  4. In-Memory Report Calculation: {t_calc*1000:.2f} ms")
        print(f"  --> TOTAL FLASK API EXECUTION: {t_total*1000:.2f} ms ({t_total:.3f} sec)\n")

        result = {
            'statusMessage': 'Analytics generated',
            'status': True,
            'data': {
                'category_report': category_rows,
                'question_summary': question_summary,
                'wrong_answer_distribution': wrong_answer_distribution
            }
        }
        return result, 200
    except Exception as e:
        lineno = e.__traceback__.tb_lineno if getattr(e, "__traceback__", None) else 'N/A'
        print(f"Error generating analytics: {e} Line # {lineno}")
        return {"statusMessage": f"Error generating analytics: {str(e)}", "status": False}, 500
    except Exception as e:
        lineno = e.__traceback__.tb_lineno if getattr(e, "__traceback__", None) else 'N/A'
        print(f"Error generating analytics: {e} Line # {lineno}")
        return {"statusMessage": f"Error generating analytics: {str(e)}", "status": False}, 500


def extract_clean_student_answer(raw_answer):
    if not raw_answer:
        return ""
    txt = str(raw_answer).strip()
    if txt.startswith("{") and ("student_answer" in txt or "detected_pages" in txt):
        try:
            parsed = json.loads(txt)
            if isinstance(parsed, dict) and "student_answer" in parsed:
                return str(parsed.get("student_answer") or "").strip()
        except Exception:
            pass
    return txt


def get_question_wrong_answers(request):
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    args = getattr(request, 'args', {})
    question_id = args.get('question_id')
    if not question_id:
        return {"statusMessage": "Missing question_id parameter", "status": False}, 400

    ctx = resolve_report_context(session, args)

    try:
        qobj = session.query(Question).filter(
            (Question.question_id == question_id) |
            (func.cast(Question.question_id, String) == str(question_id))
        ).first()

        target_qid = qobj.question_id if qobj else question_id
        cat_name = None
        if target_qid:
            cat_mapping = session.query(QuestionMapping).filter(
                (QuestionMapping.question_id == target_qid) |
                (func.cast(QuestionMapping.question_id, String) == str(target_qid))
            ).first()
            if cat_mapping and cat_mapping.category_id:
                cat_obj = session.query(Categories).filter(
                    (Categories.category_id == cat_mapping.category_id) |
                    (func.cast(Categories.category_id, String) == str(cat_mapping.category_id))
                ).first()
                if cat_obj:
                    cat_name = getattr(cat_obj, 'category_name', None) or getattr(cat_obj, 'name', None)

        options_db = session.query(Option).filter(
            (Option.question_id == target_qid) |
            (func.cast(Option.question_id, String) == str(target_qid))
        ).order_by(Option.options_id).all()

        opts_data = []
        opt_id_to_num = {}
        for idx, opt in enumerate(options_db, 1):
            opt_id_to_num[str(opt.options_id)] = idx
            if opt.option_text:
                opt_id_to_num[opt.option_text.strip()] = idx
            opts_data.append({
                'option_id': str(opt.options_id),
                'option_text': opt.option_text,
                'option_number': idx,
                'is_correct': int(opt.is_correct or 0),
                'image_url': getattr(opt, 'image_url', None),
                'gcs_path': getattr(opt, 'gcs_path', None)
            })

        # Fetch QuestionMedia for this question
        q_media_list = []
        try:
            q_media = session.query(QuestionMedia).filter(
                (QuestionMedia.question_id == target_qid) |
                (func.cast(QuestionMedia.question_id, String) == str(target_qid)),
                QuestionMedia.active_status == 1
            ).order_by(QuestionMedia.order_number.asc()).all()
            for m in q_media:
                q_media_list.append({
                    'media_id': str(m.media_id),
                    'media_type': m.media_type,
                    'file_url': m.file_url,
                    'url': m.file_url,
                    'gcs_path': m.gcs_path,
                    'caption': m.caption,
                    'original_filename': m.original_filename,
                    'play_limit': getattr(m, 'play_limit', 0) or 0
                })
        except Exception as qm_err:
            print(f"Error fetching QuestionMedia in get_question_wrong_answers: {qm_err}")

        raw_qtype = (getattr(qobj, 'question_type', '') or '').strip().lower()
        if raw_qtype in ['multi', 'multiple']:
            q_type = 'Multiple'
        elif raw_qtype in ['choose', 'single']:
            q_type = 'Single'
        elif raw_qtype == 'fill':
            q_type = 'fill'
        elif raw_qtype in ['descriptive', 'description', 'subjective', 'essay', 'paragraph']:
            q_type = 'descriptive'
        else:
            q_type = getattr(qobj, 'question_type', '') or 'Single'

        question_details = {
            'question_id': str(target_qid),
            'question_text': getattr(qobj, 'question_text', None) or '',
            'question_type': q_type,
            'category_name': cat_name,
            'media': q_media_list,
            'options': opts_data
        }

        # Query wrong answer distribution & combinations
        all_ans_records = []
        if ctx.get('status'):
            schedule_ids = ctx['schedule_ids']
            attempt_ids = ctx['attempt_ids']
            mode = ctx['mode']
            if mode == 'daterange':
                if attempt_ids:
                    opt_q = session.query(Option.options_id, Option.option_text, func.count(Answer.answer_id)).join(Answer, Answer.selected_option_id == Option.options_id).filter(Answer.attempt_id.in_(attempt_ids), Answer.question_id == target_qid, Answer.is_correct == 0, func.coalesce(Option.is_correct, 0) == 0)
                    raw_q = session.query(Answer.written_answer, func.count(Answer.answer_id)).filter(Answer.attempt_id.in_(attempt_ids), Answer.question_id == target_qid, Answer.is_correct == 0)
                    tot_attempts = session.query(func.count(Answer.attempt_id.distinct())).filter(Answer.attempt_id.in_(attempt_ids), Answer.question_id == target_qid).scalar() or 0
                    wrong_ans_records = session.query(Answer).filter(Answer.attempt_id.in_(attempt_ids), Answer.question_id == target_qid, Answer.is_correct == 0).all()
                    all_ans_records = session.query(Answer).filter(Answer.attempt_id.in_(attempt_ids), Answer.question_id == target_qid).all()
                else:
                    opt_q = session.query(Option.options_id, Option.option_text, func.count(Answer.answer_id)).join(Answer, Answer.selected_option_id == Option.options_id).filter(Answer.schedule_id.in_(schedule_ids), Answer.created_date >= ctx['start_date'], Answer.created_date <= ctx['end_date'], Answer.question_id == target_qid, Answer.is_correct == 0, func.coalesce(Option.is_correct, 0) == 0)
                    raw_q = session.query(Answer.written_answer, func.count(Answer.answer_id)).filter(Answer.schedule_id.in_(schedule_ids), Answer.created_date >= ctx['start_date'], Answer.created_date <= ctx['end_date'], Answer.question_id == target_qid, Answer.is_correct == 0)
                    tot_attempts = session.query(func.count(Answer.attempt_id.distinct())).filter(Answer.schedule_id.in_(schedule_ids), Answer.created_date >= ctx['start_date'], Answer.created_date <= ctx['end_date'], Answer.question_id == target_qid).scalar() or 0
                    wrong_ans_records = session.query(Answer).filter(Answer.schedule_id.in_(schedule_ids), Answer.created_date >= ctx['start_date'], Answer.created_date <= ctx['end_date'], Answer.question_id == target_qid, Answer.is_correct == 0).all()
                    all_ans_records = session.query(Answer).filter(Answer.schedule_id.in_(schedule_ids), Answer.created_date >= ctx['start_date'], Answer.created_date <= ctx['end_date'], Answer.question_id == target_qid).all()
            else:
                opt_q = session.query(Option.options_id, Option.option_text, func.count(Answer.answer_id)).join(Answer, Answer.selected_option_id == Option.options_id).filter(Answer.schedule_id.in_(schedule_ids), Answer.question_id == target_qid, Answer.is_correct == 0, func.coalesce(Option.is_correct, 0) == 0)
                raw_q = session.query(Answer.written_answer, func.count(Answer.answer_id)).filter(Answer.schedule_id.in_(schedule_ids), Answer.question_id == target_qid, Answer.is_correct == 0)
                tot_attempts = session.query(func.count(Answer.attempt_id.distinct())).filter(Answer.schedule_id.in_(schedule_ids), Answer.question_id == target_qid).scalar() or 0
                wrong_ans_records = session.query(Answer).filter(Answer.schedule_id.in_(schedule_ids), Answer.question_id == target_qid, Answer.is_correct == 0).all()
                all_ans_records = session.query(Answer).filter(Answer.schedule_id.in_(schedule_ids), Answer.question_id == target_qid).all()
        else:
            opt_q = session.query(Option.options_id, Option.option_text, func.count(Answer.answer_id)).join(Answer, Answer.selected_option_id == Option.options_id).filter(Answer.question_id == target_qid, Answer.is_correct == 0, func.coalesce(Option.is_correct, 0) == 0)
            raw_q = session.query(Answer.written_answer, func.count(Answer.answer_id)).filter(Answer.question_id == target_qid, Answer.is_correct == 0)
            tot_attempts = session.query(func.count(Answer.attempt_id.distinct())).filter(Answer.question_id == target_qid).scalar() or 0
            wrong_ans_records = session.query(Answer).filter(Answer.question_id == target_qid, Answer.is_correct == 0).all()
            all_ans_records = session.query(Answer).filter(Answer.question_id == target_qid).all()

        opt_counts = opt_q.group_by(Option.options_id, Option.option_text).all()
        total_sel = sum([c[2] for c in opt_counts])
        total_attempts = tot_attempts if tot_attempts > 0 else (total_sel or 1)
        total_attempts = max(total_attempts, len(wrong_ans_records))

        question_details['attempts'] = total_attempts
        question_details['mistakes'] = sum([c[1] for c in raw_q.group_by(Answer.written_answer).all()]) or sum([c[2] for c in opt_counts]) or len(wrong_ans_records) or 0

        distribution = []
        for opt_id, opt_text, cnt in opt_counts:
            pct = (cnt / total_attempts * 100) if total_attempts > 0 else 0
            opt_num = opt_id_to_num.get(str(opt_id))
            distribution.append({
                'option_id': str(opt_id),
                'option_text': opt_text,
                'option_number': opt_num,
                'count': int(cnt),
                'percentage': round(pct, 2),
                'pct': f"{pct:.2f}%"
            })

        raw_wrong = raw_q.group_by(Answer.written_answer).all()
        raw_list = []
        for txt, cnt in raw_wrong:
            option_obj = session.query(Option).filter(Option.option_text == txt, Option.question_id == target_qid).first()
            option_id = str(option_obj.options_id) if option_obj else None
            opt_num = opt_id_to_num.get(str(option_id)) if option_id else None
            pct = (cnt / total_attempts * 100) if total_attempts > 0 else 0
            raw_list.append({
                'text': txt,
                'count': int(cnt),
                'option_id': option_id,
                'option_number': opt_num,
                'percentage': round(pct, 2),
                'pct': f"{pct:.2f}%"
            })

        attempt_options_map = {}
        for ans in wrong_ans_records:
            att_key = ans.attempt_id or ans.user_id or ans.answer_id
            if att_key not in attempt_options_map:
                attempt_options_map[att_key] = set()
            if ans.selected_option_id:
                attempt_options_map[att_key].add(str(ans.selected_option_id))
            elif ans.written_answer:
                attempt_options_map[att_key].add(str(ans.written_answer).strip())

        combo_counts = {}
        for att_key, opt_set in attempt_options_map.items():
            if not opt_set:
                continue
            nums = []
            for item in opt_set:
                if item in opt_id_to_num:
                    nums.append(opt_id_to_num[item])
                elif item.isdigit():
                    nums.append(int(item))
            nums.sort()
            if nums:
                combo_str = ",".join(str(n) for n in nums)
            else:
                combo_str = ",".join(sorted(list(opt_set)))
            combo_counts[combo_str] = combo_counts.get(combo_str, 0) + 1

        total_wrong_attempts = sum(combo_counts.values()) or len(attempt_options_map) or len(wrong_ans_records) or 1
        combinations_list = []
        for combo_str, count in sorted(combo_counts.items(), key=lambda x: x[1], reverse=True):
            pct = round((count / total_wrong_attempts) * 100, 2)
            combinations_list.append({
                'combination': combo_str,
                'count': count,
                'percentage': pct,
                'pct': f"{pct}%"
            })

        if not combinations_list and distribution:
            for item in distribution:
                c_name = str(item.get('option_number') or item.get('option_text') or 'Answer')
                combinations_list.append({
                    'combination': c_name,
                    'count': item.get('count', 0),
                    'percentage': item.get('percentage', 0),
                    'pct': f"{item.get('percentage', 0)}%"
                })

        # --- AI Analytics & Misconception Clustering for Fill & Descriptive Questions ---
        ai_insights = None
        ai_clusters = []
        descriptive_analysis = None
        is_text_question = raw_qtype in ['fill', 'descriptive', 'description', 'subjective', 'essay', 'paragraph']

        if is_text_question and wrong_ans_records:
            expected_answer_text = ""
            if opts_data:
                for o in opts_data:
                    if o.get('is_correct'):
                        expected_answer_text = o.get('option_text', '')
                        break
                if not expected_answer_text and opts_data:
                    expected_answer_text = opts_data[0].get('option_text', '')

            wrong_items = []
            all_items = []
            answer_map = {}
            user_ids_set = set()
            attempt_ids_set = set()

            for a in (all_ans_records or wrong_ans_records):
                aid = str(a.answer_id)
                uid = str(a.user_id) if a.user_id is not None else ""
                att_id = str(a.attempt_id) if a.attempt_id is not None else ""
                clean_txt = extract_clean_student_answer(a.written_answer)

                if uid:
                    user_ids_set.add(uid)
                if att_id:
                    attempt_ids_set.add(att_id)

                all_items.append({
                    "answer_id": aid,
                    "user_id": uid,
                    "attempt_id": att_id,
                    "written_answer": clean_txt,
                    "is_correct": int(a.is_correct or 0)
                })

            for a in wrong_ans_records:
                aid = str(a.answer_id)
                uid = str(a.user_id) if a.user_id is not None else ""
                att_id = str(a.attempt_id) if a.attempt_id is not None else ""
                clean_txt = extract_clean_student_answer(a.written_answer)

                wrong_items.append({
                    "answer_id": aid,
                    "user_id": uid,
                    "attempt_id": att_id,
                    "written_answer": clean_txt
                })
                answer_map[aid] = {
                    "answer_id": aid,
                    "user_id": uid,
                    "attempt_id": att_id,
                    "written_answer": clean_txt
                }

            # Pre-fetch users and attempts for instant roster expansion
            users_db = session.query(User).filter(User.user_id.in_(list(user_ids_set))).all() if user_ids_set else []

            # Gather IDs for batch loading department, team, campus, country, state, city
            desc_dept_ids = {str(u.department_id).strip() for u in users_db if u.department_id}
            desc_team_ids = {str(u.team_id).strip() for u in users_db if u.team_id}
            desc_campus_ids = {str(u.campus_id).strip() for u in users_db if u.campus_id}
            desc_country_ids = {str(u.country_id).strip() for u in users_db if u.country_id}
            desc_state_ids = {str(u.state_id).strip() for u in users_db if u.state_id}
            desc_city_ids = {str(u.city_id).strip() for u in users_db if u.city_id}

            desc_dept_map = {}
            if desc_dept_ids:
                depts = session.query(InstituteDepartment).filter(
                    or_(InstituteDepartment.department_id.in_(list(desc_dept_ids)), InstituteDepartment.name.in_(list(desc_dept_ids)))
                ).all()
                for d in depts:
                    desc_dept_map[str(d.department_id)] = d.name
                    desc_dept_map[d.name] = d.name

            desc_team_map = {}
            if desc_team_ids:
                teams = session.query(InstituteTeam).filter(
                    or_(InstituteTeam.team_id.in_(list(desc_team_ids)), InstituteTeam.name.in_(list(desc_team_ids)))
                ).all()
                for t in teams:
                    desc_team_map[str(t.team_id)] = t.name
                    desc_team_map[t.name] = t.name

            desc_campus_map = {}
            if desc_campus_ids:
                campuses = session.query(InstituteCampus).filter(
                    or_(InstituteCampus.campus_id.in_(list(desc_campus_ids)), InstituteCampus.name.in_(list(desc_campus_ids)))
                ).all()
                for c in campuses:
                    desc_campus_map[str(c.campus_id)] = c
                    desc_campus_map[c.name] = c
                    if getattr(c, 'country_id', None):
                        desc_country_ids.add(str(c.country_id).strip())

            desc_country_map = {}
            if desc_country_ids:
                countries = session.query(Country).filter(
                    or_(Country.country_id.in_(list(desc_country_ids)), Country.country_name.in_(list(desc_country_ids)))
                ).all()
                for co in countries:
                    desc_country_map[str(co.country_id)] = co.country_name
                    desc_country_map[co.country_name] = co.country_name

            desc_state_map = {}
            if desc_state_ids:
                states = session.query(State).filter(
                    or_(State.state_id.in_(list(desc_state_ids)), State.state_name.in_(list(desc_state_ids)))
                ).all()
                for st in states:
                    desc_state_map[str(st.state_id)] = st.state_name
                    desc_state_map[st.state_name] = st.state_name

            desc_city_map = {}
            if desc_city_ids:
                cities = session.query(City).filter(
                    or_(City.city_id.in_(list(desc_city_ids)), City.city_name.in_(list(desc_city_ids)))
                ).all()
                for ci in cities:
                    desc_city_map[str(ci.city_id)] = ci.city_name
                    desc_city_map[ci.city_name] = ci.city_name

            user_info_map = {}
            for u in users_db:
                u_k = str(u.user_id).strip().lower()

                dept_name = desc_dept_map.get(str(u.department_id)) if u.department_id else None
                if not dept_name and u.department_id:
                    dept_name = str(u.department_id)

                team_name = desc_team_map.get(str(u.team_id)) if u.team_id else None
                if not team_name and u.team_id:
                    team_name = str(u.team_id)

                campus_obj = desc_campus_map.get(str(u.campus_id)) if u.campus_id else None
                country_name = desc_country_map.get(str(u.country_id)) if u.country_id else None
                if not country_name and campus_obj and getattr(campus_obj, 'country_id', None):
                    country_name = desc_country_map.get(str(campus_obj.country_id))
                if not country_name and u.country_id:
                    country_name = str(u.country_id)

                campus_name = campus_obj.name if campus_obj else (str(u.campus_id) if u.campus_id else None)
                city_name = desc_city_map.get(str(u.city_id)) if u.city_id else (campus_obj.city_name if campus_obj and getattr(campus_obj, 'city_name', None) else None)
                if not city_name and u.city_id:
                    city_name = str(u.city_id)

                state_name = desc_state_map.get(str(u.state_id)) if u.state_id else None
                if not state_name and u.state_id:
                    state_name = str(u.state_id)

                loc_parts = []
                if campus_name and campus_name != country_name:
                    loc_parts.append(campus_name)
                elif city_name and city_name != country_name:
                    loc_parts.append(city_name)
                if country_name:
                    loc_parts.append(country_name)

                location_str = ", ".join(loc_parts) if loc_parts else (country_name or campus_name or city_name or state_name or None)

                user_info_map[u_k] = {
                    "user_id": str(u.user_id).strip(),
                    "full_name": u.full_name or u.username or "Student",
                    "email": u.email or "",
                    "department_name": dept_name,
                    "dept": dept_name,
                    "team_name": team_name,
                    "team": team_name,
                    "location": location_str,
                    "country_name": country_name,
                    "campus_name": campus_name,
                    "city_name": city_name
                }

            # Query all attempts for these users ordered chronologically by start date
            user_attempts_db = session.query(Exam_Attempt).filter(
                Exam_Attempt.user_id.in_(list(user_ids_set))
            ).order_by(Exam_Attempt.user_id, Exam_Attempt.started_date.asc(), Exam_Attempt.attempt_number.asc()).all() if user_ids_set else []

            # Assign accurate attempt numbers per user (using attempt_number or chronological sequence)
            user_attempt_seq = {}
            attempt_num_map = {}
            for att in user_attempts_db:
                uk = str(att.user_id).strip().lower()
                user_attempt_seq[uk] = user_attempt_seq.get(uk, 0) + 1
                seq_num = att.attempt_number if (att.attempt_number is not None and att.attempt_number > 0) else user_attempt_seq[uk]
                ak = str(att.attempt_id).strip().lower()
                attempt_num_map[ak] = f"Attempt {seq_num}"

            def build_student_obj(aid):
                ans_item = answer_map.get(str(aid), {})
                uid = ans_item.get("user_id", "")
                att_id = ans_item.get("attempt_id", "")
                uid_clean = str(uid).strip().lower()
                att_clean = str(att_id).strip().lower()
                u_info = user_info_map.get(uid_clean, {
                    "user_id": uid,
                    "full_name": "Student",
                    "email": ""
                })
                att_label = attempt_num_map.get(att_clean)
                if not att_label:
                    att_label = "Attempt 1"
                return {
                    "user_id": uid,
                    "full_name": u_info.get("full_name", "Student"),
                    "name": u_info.get("full_name", "Student"),
                    "email": u_info.get("email", ""),
                    "department_name": u_info.get("department_name"),
                    "dept": u_info.get("dept"),
                    "team_name": u_info.get("team_name"),
                    "team": u_info.get("team"),
                    "location": u_info.get("location"),
                    "country_name": u_info.get("country_name"),
                    "campus_name": u_info.get("campus_name"),
                    "city_name": u_info.get("city_name"),
                    "attempt_id": att_id,
                    "attempts": att_label,
                    "answer_id": aid,
                    "written_answer": ans_item.get("written_answer", "")
                }

            def sort_student_roster(students_list):
                def get_sort_key(s):
                    name = (s.get("full_name") or s.get("name") or "").lower()
                    att_str = str(s.get("attempts") or "Attempt 1").replace("Attempt", "").strip()
                    att_num = int(att_str) if att_str.isdigit() else 1
                    return (name, att_num)
                return sorted(students_list, key=get_sort_key)

            total_incorrect_submissions = len(wrong_items)
            if total_attempts < total_incorrect_submissions:
                total_attempts = total_incorrect_submissions
            denom = total_incorrect_submissions if total_incorrect_submissions > 0 else 1

            if wrong_items:
                try:
                    rep_inst_id = (request.args.get("institute_id") if hasattr(request, "args") else None) or (getattr(current_user, "institute_id", None) if current_user else None)
                    openai_inst = openai_client()
                    tot_cohort_attendees = len(all_ans_records) if all_ans_records else total_attempts
                    ai_res = analyze_wrong_answers_ai(
                        openai_inst,
                        getattr(qobj, 'question_text', '') or '',
                        q_type,
                        expected_answer_text,
                        wrong_items,
                        all_answers_list=all_items,
                        total_attendees=tot_cohort_attendees,
                        institute_id=rep_inst_id
                    )
                    if ai_res.get('status'):
                        diag_summary = format_diagnostic_summary(ai_res.get("diagnostic_summary", ""))
                        rec_text = ai_res.get("recommendations", "")
                        ai_insights = {
                            "diagnostic_summary": diag_summary,
                            "recommendations": rec_text
                        }

                        categories_dict = ai_res.get("categories") or {}
                        raw_rel_cat = categories_dict.get("relevant_but_incorrect") or {}
                        raw_irrel_cat = categories_dict.get("completely_irrelevant_and_incorrect") or {}

                        if isinstance(raw_rel_cat, list):
                            raw_clusters = raw_rel_cat
                        elif isinstance(raw_rel_cat, dict):
                            raw_clusters = raw_rel_cat.get("clusters") or ai_res.get("clusters") or []
                        else:
                            raw_clusters = []

                        if isinstance(raw_irrel_cat, list):
                            if raw_irrel_cat and isinstance(raw_irrel_cat[0], dict):
                                raw_irrel_clusters = raw_irrel_cat
                                raw_irrel_aids = []
                            else:
                                raw_irrel_clusters = []
                                raw_irrel_aids = raw_irrel_cat
                        elif isinstance(raw_irrel_cat, dict):
                            raw_irrel_clusters = raw_irrel_cat.get("clusters") or []
                            raw_irrel_aids = raw_irrel_cat.get("answer_ids") or []
                        else:
                            raw_irrel_clusters = []
                            raw_irrel_aids = []

                        assigned_aids = set()

                        def _build_formatted_clusters(raw_list, id_prefix, default_label):
                            formatted = []
                            for c_idx, cl in enumerate(raw_list, 1):
                                if not isinstance(cl, dict):
                                    continue
                                c_aids = [str(x) for x in cl.get("answer_ids", []) if str(x) in answer_map and str(x) not in assigned_aids]
                                if not c_aids:
                                    continue
                                assigned_aids.update(c_aids)
                                c_count = len(c_aids)
                                c_pct = round((c_count / denom) * 100, 2)

                                sample_ids = [str(x) for x in cl.get("sample_answer_ids", []) if str(x) in c_aids]
                                if not sample_ids:
                                    sample_ids = c_aids[:2]
                                samples = []
                                for sid in sample_ids:
                                    w_ans = answer_map.get(sid, {}).get("written_answer")
                                    if w_ans and w_ans not in samples:
                                        samples.append(w_ans)
                                if not samples:
                                    for aid in c_aids[:2]:
                                        w_ans = answer_map.get(aid, {}).get("written_answer")
                                        if w_ans and w_ans not in samples:
                                            samples.append(w_ans)

                                raw_theme = cl.get("theme_name", "")
                                clean_theme = re.sub(r'^(Theme\s*\d*\s*:\s*)+', '', raw_theme, flags=re.IGNORECASE)
                                clean_theme = re.sub(r'^(Response Pattern\s*\d*\s*:\s*)+', '', clean_theme, flags=re.IGNORECASE).strip()
                                if not clean_theme:
                                    clean_theme = cl.get("explanation", "") or f"{default_label} {c_idx}"

                                formatted.append({
                                    'cluster_id': f"{id_prefix}_{c_idx}",
                                    'theme_name': clean_theme,
                                    'explanation': cl.get("explanation", ""),
                                    'answer_ids': c_aids,
                                    'sample_answer_ids': sample_ids,
                                    'samples': samples,
                                    'sample_answers': [{'answer_id': sid, 'answer_text': answer_map.get(sid, {}).get("written_answer", "")} for sid in sample_ids],
                                    'count': c_count,
                                    'student_count': c_count,
                                    'percentage': c_pct,
                                    'occurrence_percentage': c_pct,
                                    'pct': f"{c_pct}%",
                                    'students': sort_student_roster([build_student_obj(aid) for aid in c_aids])
                                })
                            return formatted

                        rel_clusters_formatted = _build_formatted_clusters(
                            raw_clusters, id_prefix="cluster", default_label="Misconception Group"
                        )
                        irrel_clusters_formatted = _build_formatted_clusters(
                            raw_irrel_clusters, id_prefix="irrel_cluster", default_label="Irrelevant Response Group"
                        )

                        # Include any flat irrelevant answer_ids not already placed in an irrelevant cluster
                        irrel_aids = []
                        for cl in irrel_clusters_formatted:
                            irrel_aids.extend(cl['answer_ids'])
                        extra_irrel_aids = [str(x) for x in raw_irrel_aids if str(x) in answer_map and str(x) not in assigned_aids]
                        if extra_irrel_aids:
                            irrel_clusters_formatted.extend(
                                _build_formatted_clusters(
                                    [{
                                        "theme_name": "Off-topic or unrelated response",
                                        "explanation": "Students wrote responses that did not connect to the question asked.",
                                        "answer_ids": extra_irrel_aids,
                                        "sample_answer_ids": extra_irrel_aids[:2],
                                    }],
                                    id_prefix="irrel_cluster_extra",
                                    default_label="Irrelevant Response Group",
                                )
                            )
                            irrel_aids.extend(extra_irrel_aids)

                        # Check unassigned answers
                        unassigned = [aid for aid in answer_map if aid not in assigned_aids]
                        if unassigned:
                            unassigned_irrel = []
                            unassigned_rel = []
                            for aid in unassigned:
                                w_txt = answer_map[aid]["written_answer"]
                                if not w_txt or len(w_txt.strip()) < 3:
                                    unassigned_irrel.append(aid)
                                else:
                                    unassigned_rel.append(aid)

                            if unassigned_irrel:
                                irrel_clusters_formatted.extend(
                                    _build_formatted_clusters(
                                        [{
                                            "theme_name": "Blank or unattempted answer",
                                            "explanation": "Students left the answer blank or provided minimal characters without attempting the question.",
                                            "answer_ids": unassigned_irrel,
                                            "sample_answer_ids": unassigned_irrel[:2],
                                        }],
                                        id_prefix="irrel_cluster_blank",
                                        default_label="Irrelevant Response Group",
                                    )
                                )
                                irrel_aids.extend(unassigned_irrel)

                            if unassigned_rel:
                                rel_clusters_formatted.extend(
                                    _build_formatted_clusters(
                                        [{
                                            "theme_name": "Students provided varied or partial explanations",
                                            "explanation": "Individual response variations partially addressing the concept but containing conceptual gaps.",
                                            "answer_ids": unassigned_rel,
                                            "sample_answer_ids": unassigned_rel[:2],
                                        }],
                                        id_prefix="cluster_misc",
                                        default_label="Misconception Group",
                                    )
                                )

                        # Compute top-level category metrics
                        rel_total_count = sum(c['student_count'] for c in rel_clusters_formatted)
                        rel_total_pct = round((rel_total_count / denom) * 100, 2) if denom > 0 else 0

                        irrel_count = len(irrel_aids)
                        irrel_pct = round((irrel_count / denom) * 100, 2) if denom > 0 else 0
                        irrel_samples = [answer_map[aid]["written_answer"] for aid in irrel_aids[:3] if answer_map.get(aid, {}).get("written_answer")]
                        irrel_students = sort_student_roster([build_student_obj(aid) for aid in irrel_aids])

                        descriptive_analysis = {
                            "status": True,
                            "question": {
                                "question_id": str(target_qid),
                                "question_text": getattr(qobj, 'question_text', '') or '',
                                "category_name": cat_name or 'Descriptive Question Bank',
                                "question_type": q_type,
                                "media": q_media_list
                            },
                            "summary": {
                                "total_attempts": total_attempts,
                                "total_incorrect": total_incorrect_submissions
                            },
                            "diagnostic_summary": diag_summary,
                            "recommendations": rec_text,
                            "categories": [
                                {
                                    "key": "relevant_but_incorrect",
                                    "name": "Relevant but Incorrect Answers",
                                    "student_count": rel_total_count,
                                    "occurrence_percentage": rel_total_pct,
                                    "pct": f"{rel_total_pct}%",
                                    "clusters": rel_clusters_formatted
                                },
                                {
                                    "key": "completely_irrelevant_and_incorrect",
                                    "name": "Completely Irrelevant and Incorrect Answers",
                                    "student_count": irrel_count,
                                    "occurrence_percentage": irrel_pct,
                                    "pct": f"{irrel_pct}%",
                                    "sample_answers": [{'answer_id': aid, 'answer_text': answer_map.get(aid, {}).get("written_answer", "")} for aid in irrel_aids[:3]],
                                    "samples": irrel_samples,
                                    "answer_ids": irrel_aids,
                                    "students": irrel_students,
                                    "clusters": irrel_clusters_formatted
                                }
                            ]
                        }
                        ai_clusters = rel_clusters_formatted

                except Exception as ai_err:
                    print(f"Error executing AI wrong answer analysis: {ai_err}")

            # Fallback if AI was unavailable or returned empty
            if not descriptive_analysis and wrong_items:
                irrel_blank_aids = []
                irrel_short_aids = []
                rel_groups = {}
                for item in wrong_items:
                    aid = item["answer_id"]
                    txt = item["written_answer"].strip()
                    if not txt:
                        irrel_blank_aids.append(aid)
                    elif len(txt) < 3:
                        irrel_short_aids.append(aid)
                    else:
                        rel_groups.setdefault(txt[:80], []).append(aid)

                irrel_aids = irrel_blank_aids + irrel_short_aids

                fallback_clusters = []
                for c_idx, (g_txt, g_aids) in enumerate(rel_groups.items(), 1):
                    g_count = len(g_aids)
                    g_pct = round((g_count / denom) * 100, 2)
                    clean_snippet = g_txt if len(g_txt) <= 60 else g_txt[:60] + '...'
                    fallback_clusters.append({
                        'cluster_id': f"cluster_{c_idx}",
                        'theme_name': f"Students understood: \"{clean_snippet}\"",
                        'explanation': "Students formulated this conceptual response addressing the question, but included misconceptions or partial inaccuracies compared to the expected answer key.",
                        'answer_ids': g_aids,
                        'sample_answer_ids': g_aids[:2],
                        'samples': [answer_map[g_aids[0]]["written_answer"]],
                        'sample_answers': [{'answer_id': g_aids[0], 'answer_text': answer_map[g_aids[0]]["written_answer"]}],
                        'count': g_count,
                        'student_count': g_count,
                        'percentage': g_pct,
                        'occurrence_percentage': g_pct,
                        'pct': f"{g_pct}%",
                        'students': sort_student_roster([build_student_obj(aid) for aid in g_aids])
                    })

                irrel_fallback_clusters = []
                for irrel_idx, (irrel_title, irrel_desc, irrel_group_aids) in enumerate(
                    [
                        (
                            "Blank or unattempted answer",
                            "Students left the response blank without providing an answer.",
                            irrel_blank_aids,
                        ),
                        (
                            "Unclear or minimal text",
                            "Students entered only 1 to 2 characters that do not form a meaningful answer.",
                            irrel_short_aids,
                        ),
                    ],
                    1,
                ):
                    if not irrel_group_aids:
                        continue
                    ig_count = len(irrel_group_aids)
                    ig_pct = round((ig_count / denom) * 100, 2)
                    irrel_fallback_clusters.append({
                        'cluster_id': f"irrel_cluster_{irrel_idx}",
                        'theme_name': irrel_title,
                        'explanation': irrel_desc,
                        'answer_ids': irrel_group_aids,
                        'sample_answer_ids': irrel_group_aids[:2],
                        'samples': [answer_map[aid]["written_answer"] for aid in irrel_group_aids[:2] if answer_map[aid]["written_answer"]],
                        'sample_answers': [{'answer_id': aid, 'answer_text': answer_map[aid]["written_answer"]} for aid in irrel_group_aids[:2]],
                        'count': ig_count,
                        'student_count': ig_count,
                        'percentage': ig_pct,
                        'occurrence_percentage': ig_pct,
                        'pct': f"{ig_pct}%",
                        'students': sort_student_roster([build_student_obj(aid) for aid in irrel_group_aids])
                    })

                rel_count = sum(c['student_count'] for c in fallback_clusters)
                rel_pct = round((rel_count / denom) * 100, 2)
                irrel_count = len(irrel_aids)
                irrel_pct = round((irrel_count / denom) * 100, 2)
                irrel_students = sort_student_roster([build_student_obj(aid) for aid in irrel_aids])

                correct_count = max(0, total_attempts - total_incorrect_submissions)
                fallback_diag = (
                    f"Across {total_attempts} student submission(s), {correct_count} demonstrated expected conceptual mastery while {total_incorrect_submissions} showed specific misconceptions or unattempted responses. "
                    f"Students primarily struggled with accurately defining and applying the core concepts in {getattr(qobj, 'question_text', 'the topic')[:60]}, often confusing related terminology or missing essential rubric criteria. "
                    f"Teachers can support remediation by reviewing the fundamental definition in class, comparing correct sample answers directly against common student mistakes, and guiding targeted practice."
                )

                ai_insights = {
                    "diagnostic_summary": fallback_diag,
                    "recommendations": "Review student responses against the expected answer key points and conduct targeted revision."
                }
                ai_clusters = fallback_clusters

                descriptive_analysis = {
                    "status": True,
                    "is_fallback": True,
                    "question": {
                        "question_id": str(target_qid),
                        "question_text": getattr(qobj, 'question_text', '') or '',
                        "category_name": cat_name or 'Descriptive Question Bank',
                        "question_type": q_type,
                        "media": q_media_list
                    },
                    "summary": {
                        "total_attempts": total_attempts,
                        "total_incorrect": total_incorrect_submissions
                    },
                    "diagnostic_summary": ai_insights["diagnostic_summary"],
                    "recommendations": ai_insights["recommendations"],
                    "categories": [
                        {
                            "key": "relevant_but_incorrect",
                            "name": "Relevant but Incorrect Answers",
                            "student_count": rel_count,
                            "occurrence_percentage": rel_pct,
                            "pct": f"{rel_pct}%",
                            "clusters": fallback_clusters
                        },
                        {
                            "key": "completely_irrelevant_and_incorrect",
                            "name": "Completely Irrelevant and Incorrect Answers",
                            "student_count": irrel_count,
                            "occurrence_percentage": irrel_pct,
                            "pct": f"{irrel_pct}%",
                            "sample_answers": [{'answer_id': aid, 'answer_text': answer_map.get(aid, {}).get("written_answer", "")} for aid in irrel_aids[:3]],
                            "samples": [answer_map[aid]["written_answer"] for aid in irrel_aids[:3] if answer_map.get(aid, {}).get("written_answer")],
                            "answer_ids": irrel_aids,
                            "students": irrel_students,
                            "clusters": irrel_fallback_clusters
                        }
                    ]
                }

        return {
            'statusMessage': 'Question wrong answers retrieved',
            'status': True,
            'data': {
                'question_id': str(target_qid),
                'question_details': question_details,
                'distribution': distribution,
                'raw': raw_list,
                'combinations': combinations_list,
                'ai_insights': ai_insights,
                'ai_clusters': ai_clusters,
                'descriptive_analysis': descriptive_analysis
            }
        }, 200
    except Exception as e:
        lineno = e.__traceback__.tb_lineno if getattr(e, "__traceback__", None) else 'N/A'
        print(f"Error fetching question wrong answers: {e} Line # {lineno}")
        return {"statusMessage": f"Error fetching wrong answers: {str(e)}", "status": False}, 500


def get_resources_for_answer(request):
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    args = getattr(request, 'args', {})
    ctx = resolve_report_context(session, args)
    if not ctx.get('status'):
        return {"statusMessage": "Missing schedule or date range criteria", "status": False}, 400

    schedule_ids = ctx['schedule_ids']
    attempt_ids = ctx['attempt_ids']
    mode = ctx['mode']

    option_id = args.get('option_id', None)
    answer_id = args.get('answer_id', None)
    answer_ids = args.get('answer_ids', None)
    question_id = args.get('question_id', None)
    answer_value = args.get('answer_value', None)

    try:
        q = session.query(Answer).filter(Answer.is_correct == 0)

        if mode == 'daterange':
            if attempt_ids:
                q = q.filter(Answer.attempt_id.in_(attempt_ids))
            else:
                q = q.filter(Answer.schedule_id.in_(schedule_ids), Answer.created_date >= ctx['start_date'], Answer.created_date <= ctx['end_date'])
        else:
            q = q.filter(Answer.schedule_id.in_(schedule_ids))

        if answer_ids:
            a_ids = [x.strip() for x in str(answer_ids).split(',') if x.strip()]
            if a_ids:
                q = q.filter(Answer.answer_id.in_(a_ids))
        elif option_id:
            q = q.filter(Answer.selected_option_id == option_id)
        elif answer_id:
            q = q.filter(Answer.answer_id == answer_id)
        elif answer_value and question_id:
            opts = session.query(Option).filter(Option.question_id == question_id).all()
            opt_id_to_num = {str(o.options_id): idx + 1 for idx, o in enumerate(opts)}
            num_to_opt_id = {idx + 1: str(o.options_id) for idx, o in enumerate(opts)}
            clean_val = str(answer_value).strip()
            if clean_val.replace(',', '').isdigit():
                nums = sorted([int(n.strip()) for n in clean_val.split(',') if n.strip().isdigit()])
                target_combo_str = ",".join(str(n) for n in nums)
                all_q_answers = session.query(Answer).filter(Answer.question_id == question_id, Answer.is_correct == 0).all()
                att_answers_map = {}
                for a in all_q_answers:
                    if a.attempt_id:
                        att_answers_map.setdefault(a.attempt_id, []).append(a)
                matching_attempt_ids = [
                    att_id for att_id, ans_list in att_answers_map.items()
                    if ",".join(str(n) for n in sorted(list({
                        opt_id_to_num[str(a.selected_option_id)]
                        for a in ans_list
                        if a.selected_option_id and str(a.selected_option_id) in opt_id_to_num
                    }))) == target_combo_str
                ]
                if matching_attempt_ids:
                    q = q.filter(Answer.attempt_id.in_(matching_attempt_ids))
                elif len(nums) == 1 and nums[0] in num_to_opt_id:
                    q = q.filter(Answer.selected_option_id == num_to_opt_id[nums[0]])
                else:
                    q = q.filter(Answer.question_id == question_id, Answer.written_answer == answer_value)
            else:
                q = q.filter(Answer.question_id == question_id, Answer.written_answer == answer_value)
        elif answer_value:
            q = q.filter(Answer.written_answer == answer_value)
        elif question_id:
            q = q.filter(Answer.question_id == question_id)
        else:
            return {"statusMessage": "Missing identifier (answer_id, answer_ids, option_id, question_id, or answer_value)", "status": False}, 400

        answers = q.all()
        if not answers:
            return {"statusMessage": "No answers found for given parameters", "status": False}, 404

        user_answers = {}
        for a in answers:
            if a.user_id:
                uid = str(a.user_id).strip()
                if uid not in user_answers:
                    user_answers[uid] = set()
                if a.attempt_id:
                    user_answers[uid].add(a.attempt_id)

        user_ids = list(user_answers.keys())
        users = session.query(User).filter(User.user_id.in_(user_ids)).all()

        # Gather IDs for batch loading department, team, campus, country, state, city
        dept_ids = {str(u.department_id).strip() for u in users if u.department_id}
        team_ids = {str(u.team_id).strip() for u in users if u.team_id}
        campus_ids = {str(u.campus_id).strip() for u in users if u.campus_id}
        country_ids = {str(u.country_id).strip() for u in users if u.country_id}
        state_ids = {str(u.state_id).strip() for u in users if u.state_id}
        city_ids = {str(u.city_id).strip() for u in users if u.city_id}

        # Query departments
        dept_map = {}
        if dept_ids:
            depts = session.query(InstituteDepartment).filter(
                or_(InstituteDepartment.department_id.in_(list(dept_ids)), InstituteDepartment.name.in_(list(dept_ids)))
            ).all()
            for d in depts:
                dept_map[str(d.department_id)] = d.name
                dept_map[d.name] = d.name

        # Query teams
        team_map = {}
        if team_ids:
            teams = session.query(InstituteTeam).filter(
                or_(InstituteTeam.team_id.in_(list(team_ids)), InstituteTeam.name.in_(list(team_ids)))
            ).all()
            for t in teams:
                team_map[str(t.team_id)] = t.name
                team_map[t.name] = t.name

        # Query campuses
        campus_map = {}
        if campus_ids:
            campuses = session.query(InstituteCampus).filter(
                or_(InstituteCampus.campus_id.in_(list(campus_ids)), InstituteCampus.name.in_(list(campus_ids)))
            ).all()
            for c in campuses:
                campus_map[str(c.campus_id)] = c
                campus_map[c.name] = c
                if getattr(c, 'country_id', None):
                    country_ids.add(str(c.country_id).strip())

        # Query countries
        country_map = {}
        if country_ids:
            countries = session.query(Country).filter(
                or_(Country.country_id.in_(list(country_ids)), Country.country_name.in_(list(country_ids)))
            ).all()
            for co in countries:
                country_map[str(co.country_id)] = co.country_name
                country_map[co.country_name] = co.country_name

        # Query states
        state_map = {}
        if state_ids:
            states = session.query(State).filter(
                or_(State.state_id.in_(list(state_ids)), State.state_name.in_(list(state_ids)))
            ).all()
            for st in states:
                state_map[str(st.state_id)] = st.state_name
                state_map[st.state_name] = st.state_name

        # Query cities
        city_map = {}
        if city_ids:
            cities = session.query(City).filter(
                or_(City.city_id.in_(list(city_ids)), City.city_name.in_(list(city_ids)))
            ).all()
            for ci in cities:
                city_map[str(ci.city_id)] = ci.city_name
                city_map[ci.city_name] = ci.city_name

        # Batch load attempt records for all users
        all_att_ids = set()
        for att_set in user_answers.values():
            all_att_ids.update(att_set)
        
        att_map = {}
        if all_att_ids:
            atts_db = session.query(Exam_Attempt).filter(Exam_Attempt.attempt_id.in_(list(all_att_ids))).all()
            for att in atts_db:
                att_map[str(att.attempt_id)] = att

        out = []
        for user in users:
            uid_str = str(user.user_id).strip()
            attempt_ids = list(user_answers.get(uid_str, set()))
            attempts = [att_map[str(aid)] for aid in attempt_ids if str(aid) in att_map]
            attempt_numbers = sorted(list({att.attempt_number for att in attempts if att.attempt_number is not None}))
            attempt_str = ", ".join([f"Attempt {n}" for n in attempt_numbers]) if attempt_numbers else ""
            selection_count = len(attempt_ids)

            # Get user's written answer for this question
            user_ans_row = next((a for a in answers if str(a.user_id).strip() == uid_str), None)
            written_ans = user_ans_row.written_answer if user_ans_row else None

            # Department name resolution
            dept_name = dept_map.get(str(user.department_id)) if user.department_id else None
            if not dept_name and user.department_id:
                dept_name = str(user.department_id)

            # Team name resolution
            team_name = team_map.get(str(user.team_id)) if user.team_id else None
            if not team_name and user.team_id:
                team_name = str(user.team_id)

            # Campus, Country, City, State resolution
            campus_obj = campus_map.get(str(user.campus_id)) if user.campus_id else None
            country_name = country_map.get(str(user.country_id)) if user.country_id else None
            if not country_name and campus_obj and getattr(campus_obj, 'country_id', None):
                country_name = country_map.get(str(campus_obj.country_id))
            if not country_name and user.country_id:
                country_name = str(user.country_id)

            campus_name = campus_obj.name if campus_obj else (str(user.campus_id) if user.campus_id else None)
            city_name = city_map.get(str(user.city_id)) if user.city_id else (campus_obj.city_name if campus_obj and getattr(campus_obj, 'city_name', None) else None)
            if not city_name and user.city_id:
                city_name = str(user.city_id)

            state_name = state_map.get(str(user.state_id)) if user.state_id else None
            if not state_name and user.state_id:
                state_name = str(user.state_id)

            # Build location string
            loc_parts = []
            if campus_name and campus_name != country_name:
                loc_parts.append(campus_name)
            elif city_name and city_name != country_name:
                loc_parts.append(city_name)
            if country_name:
                loc_parts.append(country_name)
            
            location_str = ", ".join(loc_parts) if loc_parts else (country_name or campus_name or city_name or state_name or None)

            out.append({
                'user_id': uid_str,
                'full_name': user.full_name,
                'email': user.email,
                'written_answer': written_ans,
                'selection_count': selection_count,
                'attempts': attempt_str,
                'department_name': dept_name,
                'dept': dept_name,
                'team_name': team_name,
                'team': team_name,
                'location': location_str,
                'country_name': country_name,
                'campus_name': campus_name,
                'city_name': city_name
            })

        context = {'schedule_ids': schedule_ids, 'question_id': question_id, 'option_id': option_id, 'answer_id': answer_id, 'answer_value': answer_value}
        return {'statusMessage': 'Resources (users) retrieved', 'status': True, 'context': context, 'data': out}, 200
    except Exception as e:
        print('Error fetching resources for answer', e)
        return {"statusMessage": f"Error fetching resources: {str(e)}", "status": False}, 500


def get_descriptive_ai_analysis(request):
    import re
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    args = getattr(request, 'args', {})
    category_id = args.get('category_id') or args.get('category') or args.get('question_bank_id')
    ctx = resolve_report_context(session, args)

    schedule_ids = ctx.get('schedule_ids', []) if (ctx and ctx.get('status')) else []
    attempt_ids = ctx.get('attempt_ids', []) if (ctx and ctx.get('status')) else []
    mode = ctx.get('mode', 'schedule') if (ctx and ctx.get('status')) else 'schedule'
    exam_id = ctx.get('exam_id') if (ctx and ctx.get('status')) else None

    # Upfront AI Credit Check: Stop immediately if credits are exhausted
    rep_inst_id = args.get('institute_id')
    from others.ai_credits import check_institute_ai_access
    has_ai_access, credit_err_msg, _ = check_institute_ai_access(
        institute_id=rep_inst_id,
        request_obj=request
    )
    if not has_ai_access:
        session.close()
        return {
            "status": True,
            "has_ai_access": False,
            "statusMessage": credit_err_msg or "AI credit quota exhausted. Please contact your Super Admin to allocate more credits.",
            "data": {
                "has_ai_access": False,
                "credit_error_message": credit_err_msg or "AI credit quota exhausted. Please contact your Super Admin to allocate more credits.",
                "category_id": str(category_id) if category_id else None,
                "category_name": category_name if 'category_name' in locals() else "",
                "total_questions": 0,
                "total_answers_analyzed": 0,
                "answer_quality_analysis": None,
                "subtopic_performance": []
            }
        }, 200

    try:
        # 1. Enforce exam scoping: find all categories and questions mapped to this exam
        exam_cat_ids = set()
        exam_qids = set()
        if exam_id:
            for (cid,) in session.query(ExamMapping.category_id).filter(
                (ExamMapping.exam_id == exam_id) | (func.cast(ExamMapping.exam_id, String) == str(exam_id))
            ).all():
                if cid:
                    exam_cat_ids.add(str(cid).strip())
            for (qid, cid) in session.query(ExamQuestionMapping.question_id, ExamQuestionMapping.category_id).filter(
                (ExamQuestionMapping.exam_id == exam_id) | (func.cast(ExamQuestionMapping.exam_id, String) == str(exam_id))
            ).all():
                if qid:
                    exam_qids.add(str(qid).strip())
                if cid:
                    exam_cat_ids.add(str(cid).strip())

        # If a category_id is provided but does not belong to the current exam, discard it as stale/foreign
        if category_id and exam_cat_ids and str(category_id).strip() not in exam_cat_ids:
            category_id = None

        # Auto-discover the exam's descriptive category if category_id is not set
        if not category_id and exam_cat_ids:
            desc_cat = session.query(Categories).filter(
                (Categories.category_id.in_(list(exam_cat_ids))) |
                (func.cast(Categories.category_id, String).in_(list(exam_cat_ids))),
                or_(
                    Categories.name.ilike('%descriptive%'),
                    Categories.name.ilike('%subjective%'),
                    Categories.name.ilike('%essay%')
                )
            ).first()
            if desc_cat:
                category_id = str(desc_cat.category_id).strip()
                category_name = desc_cat.name or category_name
            else:
                # If no specifically named descriptive category, check first mapped category
                first_cat = session.query(Categories).filter(
                    (Categories.category_id.in_(list(exam_cat_ids))) |
                    (func.cast(Categories.category_id, String).in_(list(exam_cat_ids)))
                ).first()
                if first_cat:
                    category_id = str(first_cat.category_id).strip()
                    category_name = first_cat.name or category_name

        cat_obj = None
        if category_id:
            cat_obj = session.query(Categories).filter(
                (Categories.category_id == category_id) |
                (func.cast(Categories.category_id, String) == str(category_id))
            ).first()
            if cat_obj:
                category_name = cat_obj.name or category_name

        # 2. Find all question IDs strictly belonging to this category and scoped to the exam
        target_qids = set()

        if category_id:
            str_cat_id = str(category_id).strip()

            # Query from QuestionMapping
            qm_rows = session.query(QuestionMapping.question_id).filter(
                (QuestionMapping.category_id == category_id) |
                (func.cast(QuestionMapping.category_id, String) == str_cat_id)
            ).all()
            for (qid,) in qm_rows:
                if qid:
                    target_qids.add(str(qid).strip())

            # Query from ExamQuestionMapping
            eqm_rows = session.query(ExamQuestionMapping.question_id).filter(
                (ExamQuestionMapping.category_id == category_id) |
                (func.cast(ExamQuestionMapping.category_id, String) == str_cat_id)
            ).all()
            for (qid,) in eqm_rows:
                if qid:
                    target_qids.add(str(qid).strip())

        # If exam_id is known, strictly constrain target_qids to questions of this exam
        if exam_qids:
            if target_qids:
                scoped_qids = target_qids.intersection(exam_qids)
                if scoped_qids:
                    target_qids = scoped_qids
                else:
                    target_qids = exam_qids
            else:
                target_qids = exam_qids

        # Fallback: if questions not directly mapped, query via schedule answers
        if not target_qids and schedule_ids:
            ans_qids = session.query(Answer.question_id).filter(
                (Answer.schedule_id.in_(schedule_ids)) |
                (func.cast(Answer.schedule_id, String).in_([str(s).strip() for s in schedule_ids]))
            ).distinct().all()
            for (qid,) in ans_qids:
                if qid:
                    target_qids.add(str(qid).strip())

        q_objs = []
        if target_qids:
            str_target_qids = [str(q).strip() for q in target_qids if q]
            # Prefer descriptive / subjective questions if mixed types exist
            desc_questions = session.query(Question).filter(
                ((Question.question_id.in_(list(target_qids))) |
                 (func.cast(Question.question_id, String).in_(str_target_qids))),
                Question.question_type.in_(['descriptive', 'subjective', 'essay', 'paragraph', 'long_answer', 'description'])
            ).all()
            if desc_questions:
                q_objs = desc_questions
            else:
                q_objs = session.query(Question).filter(
                    (Question.question_id.in_(list(target_qids))) |
                    (func.cast(Question.question_id, String).in_(str_target_qids))
                ).all()

        question_ids = [str(q.question_id).strip() for q in q_objs if q and q.question_id]
        normalized_qids = {q.lower() for q in question_ids}

        # 2. Fetch student answers for these questions strictly within the schedule/attempt context
        answers_db = []
        str_sched_ids = [str(s).strip() for s in schedule_ids] if schedule_ids else []
        str_att_ids = [str(a).strip() for a in attempt_ids] if attempt_ids else []

        context_conds = []
        if attempt_ids:
            context_conds.append(Answer.attempt_id.in_(attempt_ids))
            context_conds.append(func.cast(Answer.attempt_id, String).in_(str_att_ids))
        if schedule_ids:
            context_conds.append(Answer.schedule_id.in_(schedule_ids))
            context_conds.append(func.cast(Answer.schedule_id, String).in_(str_sched_ids))

        if context_conds:
            if mode == 'daterange' and ctx.get('start_date') and ctx.get('end_date'):
                raw_answers = session.query(Answer).filter(
                    or_(*context_conds),
                    Answer.created_date >= ctx['start_date'],
                    Answer.created_date <= ctx['end_date']
                ).all()
            else:
                raw_answers = session.query(Answer).filter(
                    or_(*context_conds)
                ).all()

            # Filter answers by question_ids using robust string comparison
            if normalized_qids:
                answers_db = [
                    ans for ans in raw_answers
                    if ans.question_id and str(ans.question_id).strip().lower() in normalized_qids
                ]
            else:
                answers_db = raw_answers

        # If q_objs was initially empty but we found answers, derive q_objs from answer question IDs
        if not q_objs and answers_db:
            ans_qids = list({str(ans.question_id).strip() for ans in answers_db if ans.question_id})
            q_objs = session.query(Question).filter(
                (Question.question_id.in_(ans_qids)) |
                (func.cast(Question.question_id, String).in_(ans_qids))
            ).all()

        total_ans = len(answers_db)

        # 3. Calculate Answer Quality Analysis from actual user answers
        if total_ans > 0:
            missing_count = 0
            incomplete_count = 0
            incorrect_count = 0
            total_awarded = 0.0
            total_possible = 0.0

            for ans in answers_db:
                q = next((q for q in q_objs if str(q.question_id) == str(ans.question_id)), None)
                max_marks = float(q.marks if q and q.marks else 1.0)
                awarded = float(ans.marks_awarded if ans.marks_awarded is not None else (ans.ai_marks or 0.0))
                total_awarded += awarded
                total_possible += max_marks

                ratio = awarded / max_marks if max_marks > 0 else 0.0
                fb = (ans.feedback or '').lower()

                if ratio == 0.0 or ans.is_correct == 0 or 'incorrect' in fb:
                    incorrect_count += 1
                if ratio < 0.8 or 'missing' in fb or 'missed' in fb:
                    missing_count += 1
                if 0.1 <= ratio < 0.8 or 'incomplete' in fb or 'partial' in fb:
                    incomplete_count += 1

            missing_pct = round((missing_count / total_ans) * 100)
            incomplete_pct = round((incomplete_count / total_ans) * 100)
            incorrect_pct = round((incorrect_count / total_ans) * 100)
            explanation_quality_pct = round((total_awarded / total_possible) * 100) if total_possible > 0 else 0
        else:
            missing_pct = 0
            incomplete_pct = 0
            incorrect_pct = 0
            explanation_quality_pct = 0

        # 4. Dynamic AI-Powered Subtopic Performance Grouping
        subtopic_map = {}
        ai_subtopic_map = {}

        try:
            rep_inst_id = (request.args.get("institute_id") if hasattr(request, "args") else None) or (getattr(current_user, "institute_id", None) if current_user else None)
            openai_inst = openai_client()
            q_dicts = [
                {"question_id": str(q.question_id).strip(), "question_text": q.question_text or ""}
                for q in q_objs if q and q.question_id
            ]
            raw_ai_map = generate_ai_subtopics(openai_inst, q_dicts, category_name, institute_id=rep_inst_id) or {}
            # Normalize all keys in ai_subtopic_map to stripped strings
            ai_subtopic_map = {str(k).strip(): str(v).strip() for k, v in raw_ai_map.items()}
        except Exception as ai_sub_err:
            print(f"[get_descriptive_ai_analysis] AI subtopic fallback: {ai_sub_err}")
            ai_subtopic_map = {}

        # Index answers by normalized string question_id for O(1) matching
        answers_by_qid = {}
        for ans in answers_db:
            ans_qid = str(ans.question_id).strip()
            answers_by_qid.setdefault(ans_qid, []).append(ans)

        for q in q_objs:
            q_text = q.question_text or ""
            qid_str = str(q.question_id).strip()

            # Retrieve subtopic using normalized key (pure AI, no regex fallback)
            raw_subtopic = ai_subtopic_map.get(qid_str)
            if not raw_subtopic:
                continue
            if raw_subtopic and raw_subtopic.endswith('...'):
                raw_subtopic = raw_subtopic[:-3].rstrip()
            full_subtopic_name = _format_subtopic_name(raw_subtopic, truncate=False)
            subtopic_name = _format_subtopic_name(raw_subtopic, truncate=True)

            if subtopic_name not in subtopic_map:
                subtopic_map[subtopic_name] = {
                    'full_subtopic': full_subtopic_name,
                    'awarded': 0.0,
                    'possible': 0.0,
                    'q_count': 0,
                    'attempts': 0
                }

            subtopic_map[subtopic_name]['q_count'] += 1
            max_m = float(q.marks if q.marks is not None and q.marks > 0 else 1.0)

            q_answers = answers_by_qid.get(qid_str, [])
            for a in q_answers:
                aw = float(a.marks_awarded if a.marks_awarded is not None else (a.ai_marks or 0.0))
                subtopic_map[subtopic_name]['awarded'] += aw
                subtopic_map[subtopic_name]['possible'] += max_m
                subtopic_map[subtopic_name]['attempts'] += 1

        # If more than 6 subtopics are generated, consolidate the excess into top 5 + 1 aggregated subtopic
        if len(subtopic_map) > 6:
            sorted_map_items = sorted(
                subtopic_map.items(),
                key=lambda x: (x[1]['attempts'], x[1]['q_count']),
                reverse=True
            )
            top_5 = dict(sorted_map_items[:5])
            other_data = {'full_subtopic': 'General Concepts', 'awarded': 0.0, 'possible': 0.0, 'q_count': 0, 'attempts': 0}
            for _, d in sorted_map_items[5:]:
                other_data['awarded'] += d['awarded']
                other_data['possible'] += d['possible']
                other_data['q_count'] += d['q_count']
                other_data['attempts'] += d['attempts']
            if other_data['q_count'] > 0:
                top_5['General Concepts'] = other_data
            subtopic_map = top_5

        subtopic_list = []
        for sub_name, data in subtopic_map.items():
            if data['possible'] > 0 and data['attempts'] > 0:
                pct = round((data['awarded'] / data['possible']) * 100)
                if pct >= 75:
                    status = "Strong"
                elif pct >= 60:
                    status = "Good"
                elif pct >= 40:
                    status = "Average"
                else:
                    status = "Weak"
            else:
                pct = 0
                status = "Pending"

            subtopic_list.append({
                "subtopic": sub_name,
                "full_subtopic": data.get('full_subtopic') or sub_name,
                "percentage": pct,
                "status": status,
                "question_count": data['q_count'],
                "attempts_count": data['attempts']
            })

        subtopic_list.sort(key=lambda s: (s['attempts_count'] > 0, s['percentage']), reverse=True)
        subtopic_list = subtopic_list[:6]

        return {
            "statusMessage": "Descriptive AI Analysis generated",
            "status": True,
            "has_ai_access": True,
            "data": {
                "has_ai_access": True,
                "category_id": str(category_id) if category_id else None,
                "category_name": category_name,
                "total_questions": len(q_objs),
                "total_answers_analyzed": total_ans,
                "answer_quality_analysis": {
                    "missing_percentage": missing_pct,
                    "incomplete_percentage": incomplete_pct,
                    "incorrect_percentage": incorrect_pct,
                    "explanation_quality_percentage": explanation_quality_pct
                },
                "subtopic_performance": subtopic_list
            }
        }, 200

    except Exception as e:
        lineno = getattr(e, '__traceback__', None) and e.__traceback__.tb_lineno
        print(f"Error in get_descriptive_ai_analysis: {e} Line # {lineno}")
        return {"statusMessage": f"Error generating descriptive AI analysis: {str(e)}", "status": False}, 500


def _format_subtopic_name(name: str, truncate: bool = False) -> str:
    name = (name or "").strip()
    # Normalize internal spaces
    name = " ".join(name.split())
    if not name:
        return "Core Concepts"
    # Allow reasonable length for readable topics (up to 32 chars)
    if truncate and len(name) > 32:
        return name[:29].rstrip() + "..."
    return name


def _infer_subtopic_dynamic(question_text: str, category_name: str = "") -> str:
    import re
    text = (question_text or "").strip()
    if not text:
        return _clean_category_fallback(category_name)

    # 1. Match common instruction patterns
    patterns = [
        r'(?:concept of|overview of|purpose of|importance of|significance of|definition of)\s+([^?.!,:\n]+)',
        r'(?:explain|describe|what is|define|discuss|differentiate between|compare)\s+([^?.!,:\n]+)',
    ]
    for pattern in patterns:
        m = re.search(pattern, text, re.IGNORECASE)
        if m:
            candidate = m.group(1).strip()
            # Clean common filler stopwords
            stop_words = {'a', 'an', 'the', 'and', 'or', 'in', 'of', 'for', 'to', 'its', 'with', 'briefly', 'detail'}
            words = [w for w in candidate.split() if w.lower() not in stop_words]
            if words:
                extracted = " ".join(words[:4]).title()
                return _format_subtopic_name(extracted)

    # 2. Extract leading noun phrases / first significant words
    stop_words_fallback = {'what', 'which', 'how', 'explain', 'describe', 'define', 'state', 'list', 'write', 'give', 'discuss', 'is', 'are', 'the', 'an', 'a'}
    tokens = [w for w in re.sub(r'[^a-zA-Z0-9\s]', '', text).split() if len(w) > 2 and w.lower() not in stop_words_fallback]
    if tokens:
        return _format_subtopic_name(" ".join(tokens[:3]).title())

    return _clean_category_fallback(category_name)


def _clean_category_fallback(category_name: str) -> str:
    import re
    clean = (category_name or "").strip()
    if clean:
        for drop in ['Descriptive', 'Question Bank', 'QuestionBank', 'Bank', 'Questions', '–', '-', 'qb']:
            clean = re.sub(r'(?i)\b' + re.escape(drop) + r'\b', '', clean).strip()
        clean = re.sub(r'\s+', ' ', clean).strip(' -–_')
        if clean and len(clean) > 2:
            return _format_subtopic_name(clean.title())
    return "Core Concepts"







