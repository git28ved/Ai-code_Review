const Review = require('../models/Review');
const { runLinter } = require('../services/lintRunner');
const { getAIReview } = require('../services/geminiReview');
const { computeSeverity } = require('../utils/severityComputer');

/**
 * Shared pipeline: lint → AI review → merge → save.
 */
const runReviewPipeline = async ({ code, language, sourceType, fileName, userId }) => {
  const staticAnalysis = await runLinter(code, language);
  const aiReview = await getAIReview(code, language, staticAnalysis);

  const overallSeverity = computeSeverity(staticAnalysis, aiReview);

  const review = await Review.create({
    user: userId,
    language,
    sourceType,
    fileName: fileName || null,
    code,
    staticAnalysis,
    aiReview,
    overallSeverity,
  });

  return review;
};

// POST /api/review/snippet
const submitSnippet = async (req, res) => {
  try {
    const { code, language } = req.body;

    if (!code || !language) {
      return res.status(400).json({ message: 'code and language are required.' });
    }

    const validLanguages = ['javascript', 'typescript', 'python'];
    if (!validLanguages.includes(language)) {
      return res.status(400).json({ message: `Language must be one of: ${validLanguages.join(', ')}` });
    }

    if (code.length > 50000) {
      return res.status(400).json({ message: 'Code snippet too large. Maximum 50,000 characters.' });
    }

    const review = await runReviewPipeline({
      code,
      language,
      sourceType: 'snippet',
      fileName: null,
      userId: req.user.id,
    });

    res.status(201).json({ message: 'Review complete.', review });
  } catch (error) {
    console.error('submitSnippet error:', error);
    res.status(500).json({ message: 'Error processing code snippet.' });
  }
};

// POST /api/review/file
const submitFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded.' });
    }

    const { language } = req.body;
    if (!language) {
      return res.status(400).json({ message: 'language is required.' });
    }

    const code = req.file.buffer.toString('utf8');
    const fileName = req.file.originalname;

    const review = await runReviewPipeline({
      code,
      language,
      sourceType: 'file',
      fileName,
      userId: req.user.id,
    });

    res.status(201).json({ message: 'Review complete.', review });
  } catch (error) {
    console.error('submitFile error:', error);
    res.status(500).json({ message: 'Error processing uploaded file.' });
  }
};

// GET /api/review/history
const getHistory = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      Review.find({ user: req.user.id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-code -staticAnalysis -aiReview'), // lightweight list view
      Review.countDocuments({ user: req.user.id }),
    ]);

    res.status(200).json({
      reviews,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('getHistory error:', error);
    res.status(500).json({ message: 'Error fetching review history.' });
  }
};

// GET /api/review/:id
const getReviewById = async (req, res) => {
  try {
    const review = await Review.findOne({
      _id: req.params.id,
      user: req.user.id, // scoped to current user only
    });

    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    res.status(200).json({ review });
  } catch (error) {
    console.error('getReviewById error:', error);
    res.status(500).json({ message: 'Error fetching review.' });
  }
};

// DELETE /api/review/:id
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    res.status(200).json({ message: 'Review deleted.' });
  } catch (error) {
    console.error('deleteReview error:', error);
    res.status(500).json({ message: 'Error deleting review.' });
  }
};

module.exports = { submitSnippet, submitFile, getHistory, getReviewById, deleteReview };
