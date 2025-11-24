CREATE TABLE IF NOT EXISTS loans (
    loan_id BIGSERIAL PRIMARY KEY,
    amount NUMERIC(15, 2) NOT NULL CHECK (amount > 0),
    lender_id BIGINT NOT NULL,
    borrower_id BIGINT NOT NULL,
    description TEXT,
    loan_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    due_date TIMESTAMPTZ,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Paid', 'Overdue')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT loans_lender_fk FOREIGN KEY (lender_id) REFERENCES users (id) ON DELETE RESTRICT,
    CONSTRAINT loans_borrower_fk FOREIGN KEY (borrower_id) REFERENCES users (id) ON DELETE RESTRICT,
    CONSTRAINT loans_different_party CHECK (lender_id <> borrower_id)
);

CREATE INDEX IF NOT EXISTS idx_loans_lender ON loans (lender_id);
CREATE INDEX IF NOT EXISTS idx_loans_borrower ON loans (borrower_id);
CREATE INDEX IF NOT EXISTS idx_loans_status ON loans (status);
CREATE INDEX IF NOT EXISTS idx_loans_due_date ON loans (due_date) WHERE due_date IS NOT NULL;

CREATE OR REPLACE FUNCTION set_loans_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_loans_updated_at ON loans;
CREATE TRIGGER trg_loans_updated_at
BEFORE UPDATE ON loans
FOR EACH ROW
EXECUTE FUNCTION set_loans_updated_at();