-- ===========================
-- Setup: Create StudentEnrollments Table
-- ===========================
DROP TABLE IF EXISTS StudentEnrollments;

CREATE TABLE StudentEnrollments (
    student_id INT PRIMARY KEY,
    student_name VARCHAR(100) NOT NULL,
    course_id VARCHAR(10) NOT NULL,
    enrollment_date DATE NOT NULL
);

-- Insert initial data
INSERT INTO StudentEnrollments (student_id, student_name, course_id, enrollment_date) VALUES
(1, 'Ashish', 'CSE101', '2024-06-01'),
(2, 'Smaran', 'CSE102', '2024-06-01'),
(3, 'Vaibhav', 'CSE103', '2024-06-01');

-- ===========================
-- Part A: Simulate Deadlock Between Two Transactions
-- Instructions: Run concurrently in two sessions (Session A and Session B)
-- ===========================

-- Session A:
START TRANSACTION;

-- Lock row with student_id = 1
UPDATE StudentEnrollments SET enrollment_date = '2024-07-01' WHERE student_id = 1;

-- Simulate delay (e.g., sleep for 10 seconds in client app or wait manually)

-- Then try to lock row with student_id = 2
UPDATE StudentEnrollments SET enrollment_date = '2024-07-01' WHERE student_id = 2;

-- COMMIT or ROLLBACK here

-- ---------------------------------------------------

-- Session B:
START TRANSACTION;

-- Lock row with student_id = 2
UPDATE StudentEnrollments SET enrollment_date = '2024-07-02' WHERE student_id = 2;

-- Simulate delay (e.g., sleep or manual wait)

-- Then try to lock row with student_id = 1
UPDATE StudentEnrollments SET enrollment_date = '2024-07-02' WHERE student_id = 1;

-- COMMIT or ROLLBACK here

/*
Expected behavior:
- Both transactions hold locks on one row and wait for the other row locked by the other transaction.
- Deadlock occurs.
- Database detects deadlock and aborts (rollbacks) one transaction with an error.
- The other transaction proceeds.
*/

-- ===========================
-- Part B: MVCC Demonstration - Concurrent Read and Write without Blocking
-- Instructions: Run concurrently in two sessions (Session A and Session B)
-- ===========================

-- Session A (Reader):
START TRANSACTION ISOLATION LEVEL REPEATABLE READ;

SELECT enrollment_date FROM StudentEnrollments WHERE student_id = 1;

/*
Expected output: enrollment_date = 2024-06-01 (old value)
*/

-- Keep this transaction open

-- ---------------------------------------------------

-- Session B (Writer):
START TRANSACTION;

UPDATE StudentEnrollments
SET enrollment_date = '2024-07-10'
WHERE student_id = 1;

COMMIT;

/*
Writer commits the update to enrollment_date.
*/

-- ---------------------------------------------------

-- Back to Session A:

SELECT enrollment_date FROM StudentEnrollments WHERE student_id = 1;

/*
Still sees old value '2024-06-01' because of MVCC snapshot isolation.
*/

COMMIT;

/*
After commit, new transactions will see updated value.
*/

-- ===========================
-- Part C: Compare Behavior With and Without MVCC
-- Two scenarios to test:

-- 1. With locking (using SELECT FOR UPDATE)
-- 2. With MVCC (normal SELECT in REPEATABLE READ)

-- Use two sessions to observe blocking and non-blocking behaviors.

-- Scenario 1: With SELECT FOR UPDATE (Locking, causes blocking)

-- Session A:
START TRANSACTION;

SELECT * FROM StudentEnrollments WHERE student_id = 1 FOR UPDATE;

/* Locks row with student_id = 1 */

-- Session B:
START TRANSACTION;

-- This will block until Session A commits or rolls back
UPDATE StudentEnrollments SET enrollment_date = '2024-08-01' WHERE student_id = 1;

-- Scenario 2: MVCC Read (non-blocking)

-- Session A:
START TRANSACTION ISOLATION LEVEL REPEATABLE READ;

SELECT enrollment_date FROM StudentEnrollments WHERE student_id = 1;

/* Reads consistent snapshot */

-- Session B:
START TRANSACTION;

UPDATE StudentEnrollments SET enrollment_date = '2024-09-01' WHERE student_id = 1;

COMMIT;

/* Writer commits immediately, Session A still sees old snapshot */

-- Back to Session A:
SELECT enrollment_date FROM StudentEnrollments WHERE student_id = 1;

/* Still sees old enrollment_date */

COMMIT;

-- ===========================
-- Final: View Current Table State
-- ===========================
SELECT * FROM StudentEnrollments ORDER BY student_id;
