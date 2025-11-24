const express = require("express");
const {
  listLoansAsLender,
  listLoansAsBorrower,
  viewLoan,
  setLoanStatus,
} = require("../controllers/loanController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

router.get("/as-lender", listLoansAsLender);
router.get("/as-borrower", listLoansAsBorrower);
router.get("/:loanId", viewLoan);
router.patch("/:loanId/status", setLoanStatus);

module.exports = router;
