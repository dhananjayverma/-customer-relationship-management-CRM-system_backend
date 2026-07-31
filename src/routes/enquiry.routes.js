const router = require('express').Router();
const {
  submitEnquiry,
  getPublicEnquiries,
  getMyEnquiries,
  claimEnquiry,
  getEnquiryById,
} = require('../controllers/enquiry.controller');
const { protect }            = require('../middlewares/auth.middleware');
const validate               = require('../middlewares/validate.middleware');
const { submitEnquiryRules } = require('../validators/enquiry.validator');

router.post('/', validate(submitEnquiryRules), submitEnquiry);

router.use(protect);

router.get('/public', getPublicEnquiries);
router.get('/my',     getMyEnquiries);
router.get('/:id',    getEnquiryById);
router.patch('/:id/claim', claimEnquiry);

module.exports = router;
