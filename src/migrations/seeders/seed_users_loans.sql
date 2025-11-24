-- Seeder: Sample data for users and loans tables
-- This script is idempotent and can be re-run safely.

-- Insert sample users (password: Secret123!)
INSERT INTO users (name, email, phone_number, password)
VALUES
    ('Andri Mahendra', 'andri@hutangku.id', '081200000001', '$2b$10$CwTycUXWue0Thq9StjUM0uJ8F6kKIhxX3sI5Yucs5cjox96D65V6C'),
    ('Sasha Dwika', 'sasha@hutangku.id', '081200000002', '$2b$10$CwTycUXWue0Thq9StjUM0uJ8F6kKIhxX3sI5Yucs5cjox96D65V6C'),
    ('Gilang Perdana', 'gilang@hutangku.id', '081200000003', '$2b$10$CwTycUXWue0Thq9StjUM0uJ8F6kKIhxX3sI5Yucs5cjox96D65V6C'),
    ('Rara Puspita', 'rara@hutangku.id', '081200000004', '$2b$10$CwTycUXWue0Thq9StjUM0uJ8F6kKIhxX3sI5Yucs5cjox96D65V6C')
ON CONFLICT (email) DO UPDATE SET
    name = EXCLUDED.name,
    phone_number = EXCLUDED.phone_number,
    password = EXCLUDED.password,
    updated_at = NOW();

WITH loan_rows AS (
    SELECT * FROM (VALUES
        ('andri@hutangku.id', 'sasha@hutangku.id', 500000.00, 'Pinjaman darurat untuk kebutuhan medis', NOW() - INTERVAL '15 days', NOW() + INTERVAL '15 days', 'Pending'),
        ('gilang@hutangku.id', 'andri@hutangku.id', 1250000.00, 'Modal usaha kecil', NOW() - INTERVAL '45 days', NOW() - INTERVAL '5 days', 'Overdue'),
        ('sasha@hutangku.id', 'rara@hutangku.id', 300000.00, 'Biaya perlengkapan kuliah', NOW() - INTERVAL '25 days', NOW() + INTERVAL '5 days', 'Pending'),
        ('andri@hutangku.id', 'gilang@hutangku.id', 750000.00, 'Pelunasan gadget', NOW() - INTERVAL '90 days', NOW() - INTERVAL '60 days', 'Paid')
    ) AS lr(lender_email, borrower_email, amount, description, loan_date, due_date, status)
)
INSERT INTO loans (amount, lender_id, borrower_id, description, loan_date, due_date, status)
SELECT
    lr.amount,
    lender.id AS lender_id,
    borrower.id AS borrower_id,
    lr.description,
    lr.loan_date,
    lr.due_date,
    lr.status
FROM loan_rows lr
JOIN users lender ON lender.email = lr.lender_email
JOIN users borrower ON borrower.email = lr.borrower_email
WHERE NOT EXISTS (
    SELECT 1
    FROM loans existing
    WHERE existing.lender_id = lender.id
      AND existing.borrower_id = borrower.id
      AND existing.amount = lr.amount
      AND existing.loan_date::date = lr.loan_date::date
      AND COALESCE(existing.description, '') = COALESCE(lr.description, '')
);
