const Enquiry      = require('../models/Enquiry.model');
const asyncHandler = require('../utils/asyncHandler');

const submitEnquiry = asyncHandler(async (req, res) => {
  const { name, email, phone, courseInterest, message } = req.body;

  const enquiry = await Enquiry.create({ name, email, phone, courseInterest, message });

  res.status(201).json({
    success: true,
    message: 'Enquiry submitted successfully. We will contact you soon!',
    data: enquiry,
  });
});

const getPublicEnquiries = asyncHandler(async (req, res) => {
  const page  = Math.max(1, parseInt(req.query.page)  || 1);
  const limit = Math.min(100, parseInt(req.query.limit) || 20);
  const skip  = (page - 1) * limit;

  const [enquiries, total] = await Promise.all([
    Enquiry.find({ isClaimed: false })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Enquiry.countDocuments({ isClaimed: false }),
  ]);

  res.status(200).json({
    success: true,
    message: 'Public (unclaimed) enquiries',
    data: { total, page, pages: Math.ceil(total / limit), enquiries },
  });
});

const getMyEnquiries = asyncHandler(async (req, res) => {
  const page  = Math.max(1, parseInt(req.query.page)  || 1);
  const limit = Math.min(100, parseInt(req.query.limit) || 20);
  const skip  = (page - 1) * limit;

  const [enquiries, total] = await Promise.all([
    Enquiry.find({ isClaimed: true, claimedBy: req.employee._id })
      .sort({ claimedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Enquiry.countDocuments({ isClaimed: true, claimedBy: req.employee._id }),
  ]);

  res.status(200).json({
    success: true,
    message: 'Your claimed enquiries',
    data: { total, page, pages: Math.ceil(total / limit), enquiries },
  });
});

const claimEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findById(req.params.id);

  if (!enquiry) {
    return res.status(404).json({ success: false, message: 'Enquiry not found' });
  }

  if (enquiry.isClaimed) {
    return res.status(409).json({
      success: false,
      message: 'This enquiry has already been claimed by another counselor',
    });
  }

  enquiry.isClaimed = true;
  enquiry.claimedBy = req.employee._id;
  enquiry.claimedAt = new Date();
  await enquiry.save();
  await enquiry.populate('claimedBy', 'name email');

  res.status(200).json({
    success: true,
    message: 'Enquiry claimed successfully',
    data: enquiry,
  });
});

const getEnquiryById = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findById(req.params.id).populate('claimedBy', 'name email');

  if (!enquiry) {
    return res.status(404).json({ success: false, message: 'Enquiry not found' });
  }

  if (
    enquiry.isClaimed &&
    enquiry.claimedBy._id.toString() !== req.employee._id.toString()
  ) {
    return res.status(403).json({
      success: false,
      message: 'Access denied — this enquiry belongs to another counselor',
    });
  }

  res.status(200).json({ success: true, data: enquiry });
});

module.exports = { submitEnquiry, getPublicEnquiries, getMyEnquiries, claimEnquiry, getEnquiryById };
