const multer = require('multer');

const ALLOWED_MIME_TYPES = [
  'text/javascript',
  'application/javascript',
  'text/x-python',
  'text/plain',         // some OS sends .py as text/plain
  'application/x-python-code',
];

const ALLOWED_EXTENSIONS = /\.(js|ts|jsx|tsx|py)$/i;

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const extOk = ALLOWED_EXTENSIONS.test(file.originalname);
  if (extOk) {
    cb(null, true);
  } else {
    cb(new Error('Only .js, .ts, .jsx, .tsx, and .py files are allowed.'), false);
  }
};

const upload = multer({
  storage,
  limits: {
    fileSize: 500 * 1024, // 500 KB cap
  },
  fileFilter,
});

module.exports = upload;
