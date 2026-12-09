import pool from "@/app/lib/db";
import { DegreeAudit } from "@/app/lib/DegreeAudit";

import type {
  ResultSetHeader,
  RowDataPacket
} from "mysql2";


interface RequirementRow extends RowDataPacket {
  id: number;
  requirement_name: string;
}


interface CourseRow extends RowDataPacket {
  id: number;
  course_code: string;
}


// GETS ALL REQUIREMENTS FOR A DEGREE
export async function getRequirementNamesForDegree(
  degreeId: number
): Promise<string[]> {

  const [rows] =
    await pool.query<RequirementRow[]>(
      `
      SELECT
        id,
        requirement_name

      FROM degree_requirements

      WHERE degree_id = ?

      ORDER BY requirement_name
      `,
      [degreeId]
    );

  return rows.map(
    (row) => row.requirement_name
  );
}


/**
 * Parses and saves a student's degree audit.
 *
 * The new audit starts as pending_review so the student
 * can confirm the extracted information before it is used
 * as confirmed academic data.
 */

// SAVES A STUDENT'S DEGREE AUDIT TO THE DATABASE
// RETURNS THE ID OF THE NEW AUDIT IMPORT
export async function saveDegreeAudit(
  userId: number,
  degreeId: number,
  audit: DegreeAudit,
  auditDate: string | null = null
): Promise<number> {

  const connection =
    await pool.getConnection();

  try {
    await connection.beginTransaction();


    // -------------------------------------------------
    // GET DEGREE REQUIREMENTS FROM DATABASE
    // -------------------------------------------------

    const [requirementRows] =
      await connection.query<RequirementRow[]>(
        `
        SELECT
          id,
          requirement_name

        FROM degree_requirements

        WHERE degree_id = ?
        `,
        [degreeId]
      );


    const requirementNames =
      requirementRows.map(
        (row) => row.requirement_name
      );


    // -------------------------------------------------
    // PARSE AUDIT
    // -------------------------------------------------

    audit.extractRequirements(
      requirementNames
    );

    audit.extractProgress();


    // -------------------------------------------------
    // CREATES AUDIT IMPORT RECORD
    // -------------------------------------------------

    const [auditResult] =
      await connection.query<ResultSetHeader>(
        `
        INSERT INTO audit_imports
        (
          user_id,
          audit_date,
          status
        )

        VALUES (?, ?, 'pending_review')
        `,
        [
          userId,
          auditDate
        ]
      );


    const auditImportId =
      auditResult.insertId;


    // -------------------------------------------------
    // SAVE COURSES FOUND IN THE AUDIT
    // -------------------------------------------------

    for (
      const parsedCourse
      of audit.getParsedCourses()
    ) {

      const [courseRows] =
        await connection.query<CourseRow[]>(
          `
          SELECT
            id,
            course_code

          FROM courses

          WHERE course_code = ?

          LIMIT 1
          `,
          [parsedCourse.courseCode]
        );


      // COURSE_ID CAN BE NULL IF THE COURSE IS NOT IN THE CATALOG.
      const courseId =
        courseRows.length > 0
          ? courseRows[0].id
          : null;


      await connection.query<ResultSetHeader>(
        `
        INSERT INTO user_courses
        (
          user_id,
          course_code,
          status,
          course_id,
          audit_import_id,
          term_label,
          grade
        )

        VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        [
          userId,
          parsedCourse.courseCode,
          parsedCourse.status,
          courseId,
          auditImportId,
          parsedCourse.termLabel,
          parsedCourse.grade
        ]
      );
    }


    // -------------------------------------------------
    // SAVE REQUIREMENTS RESULTS FOUND IN THE AUDIT
    // -------------------------------------------------

    for (
      const parsedRequirement
      of audit.getParsedRequirements()
    ) {

      const requirement =
        requirementRows.find(
          (row) =>
            row.requirement_name ===
            parsedRequirement.name
        );


      const requirementId =
        requirement?.id ?? null;


      await connection.query<ResultSetHeader>(
        `
        INSERT INTO audit_requirement_results
        (
          audit_import_id,
          requirement_id,
          audit_requirement_name,
          status
        )

        VALUES (?, ?, ?, ?)
        `,
        [
          auditImportId,
          requirementId,
          parsedRequirement.name,
          parsedRequirement.status
        ]
      );
    }


    await connection.commit();

    return auditImportId;

  } catch (error) {

    await connection.rollback();

    throw error;

  } finally {

    connection.release();

  }
}

// -------------------------------------------------
// GETS ONE AUDIT FOR THE REVIEW PAGE
//
// ONLY RETURNS THE AUDIT IF IT BELONGS TO userId.
// ANOTHER STUDENT'S AUDIT COMES BACK AS null, AND
// NOTHING ELSE ABOUT IT IS READ.
//
// RUNS THREE QUERIES, IN THIS ORDER:
//   1) THE AUDIT (MATCHING auditId AND userId)
//   2) ITS COURSES
//   3) ITS REQUIREMENT RESULTS
// -------------------------------------------------

interface AuditReviewRow extends RowDataPacket {
  id: number;
  status: "pending_review" | "confirmed" | "rejected";
  audit_date: Date | string | null;
}

interface AuditCourseRow extends RowDataPacket {
  course_code: string;
  term_label: string | null;
  grade: string | null;
  status: string | null;
}

interface AuditRequirementRow extends RowDataPacket {
  audit_requirement_name: string;
  status: string;
}

export interface AuditForReview {
  id: number;
  status: "pending_review" | "confirmed" | "rejected";
  auditDate: string | null;
  courses: {
    courseCode: string;
    termLabel: string | null;
    grade: string | null;
    status: string | null;
  }[];
  requirements: {
    name: string;
    status: string;
  }[];
}

export async function getAuditForReview(
  auditId: number,
  userId: number
): Promise<AuditForReview | null> {

  // 1) THE AUDIT. THE user_id CHECK IS WHAT KEEPS
  // ONE STUDENT FROM READING ANOTHER STUDENT'S AUDIT.
  const [auditRows] =
    await pool.query<AuditReviewRow[]>(
      `
      SELECT
        id,
        status,
        audit_date

      FROM audit_imports

      WHERE id = ?
        AND user_id = ?
      `,
      [auditId, userId]
    );

  if (auditRows.length === 0) {
    return null;
  }

  const audit = auditRows[0];

  // 2) THE COURSES READ FROM THE AUDIT, IN THE ORDER THEY WERE SAVED
  const [courseRows] =
    await pool.query<AuditCourseRow[]>(
      `
      SELECT
        course_code,
        term_label,
        grade,
        status

      FROM user_courses

      WHERE audit_import_id = ?
        AND user_id = ?

      ORDER BY id
      `,
      [auditId, userId]
    );

  // 3) THE REQUIREMENT RESULTS
  const [requirementRows] =
    await pool.query<AuditRequirementRow[]>(
      `
      SELECT
        audit_requirement_name,
        status

      FROM audit_requirement_results

      WHERE audit_import_id = ?

      ORDER BY id
      `,
      [auditId]
    );

  return {
    id: audit.id,
    status: audit.status,
    auditDate:
      audit.audit_date instanceof Date
        ? audit.audit_date.toISOString().slice(0, 10)
        : audit.audit_date ?? null,
    courses: courseRows.map((row) => ({
      courseCode: row.course_code,
      termLabel: row.term_label,
      grade: row.grade,
      status: row.status
    })),
    requirements: requirementRows.map((row) => ({
      name: row.audit_requirement_name,
      status: row.status
    }))
  };
}

// -------------------------------------------------
// CONFIRMS OR REJECTS AN AUDIT AFTER THE STUDENT
// HAS REVIEWED WHAT WAS READ FROM IT
//
// EACH IS ONE UPDATE THAT MATCHES BOTH THE AUDIT ID
// AND THE USER ID, SO A STUDENT CANNOT CHANGE ANOTHER
// STUDENT'S AUDIT. IT ONLY CHANGES AN AUDIT THAT IS
// STILL pending_review, SO A STALE CLICK CANNOT FLIP
// AN AUDIT THAT WAS ALREADY DECIDED.
//
// RETURNS true IF THE AUDIT WAS CHANGED, false IF NOT.
// -------------------------------------------------

export async function confirmAudit(
  auditId: number,
  userId: number
): Promise<boolean> {

  const [result] =
    await pool.query<ResultSetHeader>(
      `
      UPDATE audit_imports

      SET
        status = 'confirmed',
        confirmed_at = NOW()

      WHERE id = ?
        AND user_id = ?
        AND status = 'pending_review'
      `,
      [auditId, userId]
    );

  return result.affectedRows === 1;
}


export async function rejectAudit(
  auditId: number,
  userId: number
): Promise<boolean> {

  const [result] =
    await pool.query<ResultSetHeader>(
      `
      UPDATE audit_imports

      SET
        status = 'rejected',
        confirmed_at = NULL

      WHERE id = ?
        AND user_id = ?
        AND status = 'pending_review'
      `,
      [auditId, userId]
    );

  return result.affectedRows === 1;
}