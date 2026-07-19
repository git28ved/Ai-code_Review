const express = require('express');
const { verifyToken } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');
const {
  submitSnippet,
  submitFile,
  getHistory,
  getReviewById,
  deleteReview,
} = require('../controllers/review.controller');

const router = express.Router();

// All review routes require authentication
router.use(verifyToken);

router.post('/snippet', submitSnippet);
router.post('/file', upload.single('file'), submitFile);
router.get('/history', getHistory);
router.get('/:id', getReviewById);
router.delete('/:id', deleteReview);

module.exports = router;
