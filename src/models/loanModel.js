const pool = require("../db");

const loanSelectFields = `
    l.loan_id,
    l.amount,
    l.description,
    l.status,
    l.loan_date,
    l.due_date,
    l.created_at,
    l.updated_at,
    lender.id AS lender_id,
    lender.name AS lender_name,
    lender.email AS lender_email,
    borrower.id AS borrower_id,
    borrower.name AS borrower_name,
    borrower.email AS borrower_email
`;

async function getLoansByLenderId(userId) {
  const { rows } = await pool.query(
    `SELECT ${loanSelectFields}
     FROM loans l
     JOIN users lender ON lender.id = l.lender_id
     JOIN users borrower ON borrower.id = l.borrower_id
     WHERE l.lender_id = $1
     ORDER BY l.loan_date DESC`,
    [userId]
  );
  return rows;
}

async function getLoansByBorrowerId(userId) {
  const { rows } = await pool.query(
    `SELECT ${loanSelectFields}
     FROM loans l
     JOIN users lender ON lender.id = l.lender_id
     JOIN users borrower ON borrower.id = l.borrower_id
     WHERE l.borrower_id = $1
     ORDER BY l.loan_date DESC`,
    [userId]
  );
  return rows;
}

async function getLoanById(loanId) {
  const { rows } = await pool.query(
    `SELECT ${loanSelectFields}
     FROM loans l
     JOIN users lender ON lender.id = l.lender_id
     JOIN users borrower ON borrower.id = l.borrower_id
     WHERE l.loan_id = $1
     LIMIT 1`,
    [loanId]
  );
  return rows[0] || null;
}

async function updateLoanStatus({ loanId, status }) {
  const { rows } = await pool.query(
    `UPDATE loans
     SET status = $2,
         updated_at = NOW()
     WHERE loan_id = $1
     RETURNING loan_id, status, updated_at`,
    [loanId, status]
  );
  return rows[0] || null;
}

module.exports = {
  getLoansByLenderId,
  getLoansByBorrowerId,
  getLoanById,
  updateLoanStatus,
};
