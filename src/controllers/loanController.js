const {
  getLoansByLenderId,
  getLoansByBorrowerId,
  getLoanById,
  updateLoanStatus,
} = require("../models/loanModel");

const ALLOWED_STATUS = ["Pending", "Paid", "Overdue"];

function validateStatus(status) {
  return ALLOWED_STATUS.includes(status);
}

function ensureLoanAccess(loan, userId) {
  return loan.lender_id === userId || loan.borrower_id === userId;
}

async function listLoansAsLender(req, res, next) {
  try {
    const loans = await getLoansByLenderId(req.user.id);
    return res.json({
      message: "Daftar hutang dari pengguna",
      count: loans.length,
      data: loans,
    });
  } catch (error) {
    return next(error);
  }
}

async function listLoansAsBorrower(req, res, next) {
  try {
    const loans = await getLoansByBorrowerId(req.user.id);
    return res.json({
      message: "Daftar hutang kepada pengguna",
      count: loans.length,
      data: loans,
    });
  } catch (error) {
    return next(error);
  }
}

async function viewLoan(req, res, next) {
  try {
    const loanId = Number(req.params.loanId);
    if (Number.isNaN(loanId)) {
      return res.status(400).json({ message: "loanId tidak valid" });
    }

    const loan = await getLoanById(loanId);
    if (!loan || !ensureLoanAccess(loan, req.user.id)) {
      return res.status(404).json({ message: "Hutang tidak ditemukan" });
    }

    return res.json({
      message: "Detail hutang",
      data: loan,
    });
  } catch (error) {
    return next(error);
  }
}

async function setLoanStatus(req, res, next) {
  try {
    const loanId = Number(req.params.loanId);
    const incomingStatus = (req.body?.status || "").trim();
    const normalizedStatus =
      incomingStatus.charAt(0).toUpperCase() + incomingStatus.slice(1).toLowerCase();

    if (Number.isNaN(loanId)) {
      return res.status(400).json({ message: "loanId tidak valid" });
    }

    if (!validateStatus(normalizedStatus)) {
      return res.status(400).json({ message: "Status tidak valid" });
    }

    const loan = await getLoanById(loanId);
    if (!loan) {
      return res.status(404).json({ message: "Hutang tidak ditemukan" });
    }

    if (loan.lender_id !== req.user.id) {
      return res.status(403).json({
        message: "Hanya pemberi hutang yang dapat mengubah status",
      });
    }

    const updated = await updateLoanStatus({ loanId, status: normalizedStatus });

    return res.json({
      message: "Status hutang diperbarui",
      data: { ...loan, status: updated.status },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listLoansAsLender,
  listLoansAsBorrower,
  viewLoan,
  setLoanStatus,
};
