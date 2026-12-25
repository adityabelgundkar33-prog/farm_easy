const Booking = require("../models/Booking");
const Equipment = require("../models/Equipment");
const Labour = require("../models/Labour");
const { createNotification } = require("./notificationController");

// Sends a notification without ever breaking the main operation.
// Notification failures are logged but do not affect booking responses.
const notify = async (payload) => {
  try {
    await createNotification(payload);
  } catch (error) {
    console.error("Notification failed:", error.message);
  }
};

// Statuses that block the same item from being booked again
const BLOCKING_STATUSES = ["Pending", "Accepted"];

// Populate paths used when returning booking data.
// equipment.owner / labour.owner are populated one level deeper so the
// frontend can display the item owner's name and phone.
const POPULATE = [
  { path: "farmer", select: "fullName email phone" },
  {
    path: "equipment",
    select: "equipmentName pricePerDay location owner",
    populate: { path: "owner", select: "fullName phone" },
  },
  {
    path: "labour",
    select: "fullName dailyWage location skills owner",
    populate: { path: "owner", select: "fullName phone" },
  },
];

// Fetch the booked item (equipment or labour) and its daily rate + owner
const getItem = async (bookingType, itemId) => {
  if (bookingType === "equipment") {
    const item = await Equipment.findById(itemId);
    return item ? { item, rate: item.pricePerDay, ownerId: item.owner } : null;
  }
  const item = await Labour.findById(itemId);
  return item ? { item, rate: item.dailyWage, ownerId: item.owner } : null;
};

// Check whether the logged-in user owns the booked item.
// owner may be a raw ObjectId or a populated User document.
const isItemOwner = (booking, userId) => {
  const ownerRef = booking.bookingType === "equipment"
    ? booking.equipment && booking.equipment.owner
    : booking.labour && booking.labour.owner;
  const ownerId = ownerRef && (ownerRef._id || ownerRef);
  return ownerId && ownerId.toString() === userId;
};

// Detect overlapping Pending/Accepted bookings for the same item.
// Two ranges overlap when: existing.start <= new.end AND existing.end >= new.start
const hasOverlap = async ({ bookingType, itemId, startDate, endDate, excludeId }) => {
  const itemField = bookingType === "equipment" ? "equipment" : "labour";
  const query = {
    bookingType,
    [itemField]: itemId,
    status: { $in: BLOCKING_STATUSES },
    startDate: { $lte: endDate },
    endDate: { $gte: startDate },
  };
  if (excludeId) query._id = { $ne: excludeId };
  return Booking.exists(query);
};

// @route   POST /api/bookings
// @desc    Create a booking for equipment or labour
// @access  Private (any logged-in user)
const createBooking = async (req, res) => {
  try {
    const { bookingType, equipment, labour, startDate, endDate } = req.body;

    // 1. Validate required fields
    if (!bookingType || !startDate || !endDate) {
      return res.status(400).json({
        status: "error",
        message: "bookingType, startDate and endDate are required",
      });
    }

    if (!["equipment", "labour"].includes(bookingType)) {
      return res.status(400).json({
        status: "error",
        message: "bookingType must be 'equipment' or 'labour'",
      });
    }

    const itemId = bookingType === "equipment" ? equipment : labour;
    if (!itemId) {
      return res.status(400).json({
        status: "error",
        message: `The ${bookingType} field is required for this booking type`,
      });
    }

    // 2. Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start) || isNaN(end)) {
      return res.status(400).json({ status: "error", message: "Invalid date format" });
    }
    if (end < start) {
      return res.status(400).json({
        status: "error",
        message: "endDate cannot be before startDate",
      });
    }

    // 3. Item must exist and be available
    const found = await getItem(bookingType, itemId);
    if (!found || !found.item) {
      return res.status(404).json({ status: "error", message: `${bookingType} not found` });
    }
    if (found.item.availability === false) {
      return res.status(400).json({
        status: "error",
        message: `This ${bookingType} is currently not available`,
      });
    }

    // 4. Prevent overlapping bookings
    const overlapping = await hasOverlap({
      bookingType,
      itemId,
      startDate: start,
      endDate: end,
    });
    if (overlapping) {
      return res.status(409).json({
        status: "error",
        message: `This ${bookingType} already has a booking for the selected dates`,
      });
    }

    // 5. Calculate total price on the server (client cannot tamper with it)
    const totalDays = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
    const totalPrice = found.rate * totalDays;

    const booking = await Booking.create({
      farmer: req.user.id,
      bookingType,
      equipment: bookingType === "equipment" ? itemId : null,
      labour: bookingType === "labour" ? itemId : null,
      startDate: start,
      endDate: end,
      totalPrice,
      status: "Pending",
    });

    const populated = await Booking.findById(booking._id).populate(POPULATE);

    // Notify the equipment/labour owner about the new booking request
    const itemName =
      bookingType === "equipment" ? found.item.equipmentName : found.item.fullName;
    await notify({
      user: found.ownerId,
      title: "New Booking Request",
      message: `New ${bookingType} booking request for "${itemName}" (${start.toDateString()} to ${end.toDateString()})`,
      type: "booking",
      relatedId: booking._id,
    });

    res.status(201).json({
      status: "success",
      message: "Booking created successfully",
      data: populated,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ status: "error", message: "Invalid ID format" });
    }
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ status: "error", message: messages.join(", ") });
    }
    console.error("Create booking error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while creating booking",
    });
  }
};

// @route   GET /api/bookings
// @desc    Get bookings created by the user OR bookings for items they own
//         Query params: ?role=booker|owner (default: both), ?type=equipment|labour, ?status=<status>
// @access  Private
const getMyBookings = async (req, res) => {
  try {
    const { role, type, status } = req.query;

    if (role && !["booker", "owner", "all"].includes(role)) {
      return res.status(400).json({ status: "error", message: "role must be 'booker', 'owner' or 'all'" });
    }
    if (type && !["equipment", "labour"].includes(type)) {
      return res.status(400).json({ status: "error", message: "type must be 'equipment' or 'labour'" });
    }
    const validStatuses = ["Pending", "Accepted", "Rejected", "Completed", "Cancelled"];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ status: "error", message: `status must be one of: ${validStatuses.join(", ")}` });
    }

    const wantBooker = !role || role === "booker" || role === "all";
    const wantOwner = !role || role === "owner" || role === "all";

    // Find bookings where user is the booker OR the item owner
    const [asFarmer, equipmentItems, labourItems] = await Promise.all([
      wantBooker ? Booking.find({ farmer: req.user.id }) : Promise.resolve([]),
      wantOwner ? Equipment.find({ owner: req.user.id }).select("_id") : Promise.resolve([]),
      wantOwner ? Labour.find({ owner: req.user.id }).select("_id") : Promise.resolve([]),
    ]);

    const equipmentIds = equipmentItems.map((e) => e._id);
    const labourIds = labourItems.map((l) => l._id);

    const asOwner = wantOwner
      ? await Booking.find({
          $or: [
            { equipment: { $in: equipmentIds } },
            { labour: { $in: labourIds } },
          ],
        })
      : [];

    // Merge and de-duplicate
    const seen = new Set();
    let all = [...asFarmer, ...asOwner].filter((b) => {
      const key = b._id.toString();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    // Apply optional type/status filters
    if (type) all = all.filter((b) => b.bookingType === type);
    if (status) all = all.filter((b) => b.status === status);

    const populated = await Booking.populate(all, POPULATE);
    populated.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json({
      status: "success",
      count: populated.length,
      data: populated,
    });
  } catch (error) {
    console.error("Get bookings error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while fetching bookings",
    });
  }
};

// @route   GET /api/bookings/:id
// @desc    Get a single booking (booker or item owner only)
// @access  Private
const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate(POPULATE);

    if (!booking) {
      return res.status(404).json({ status: "error", message: "Booking not found" });
    }

    const allowed =
      booking.farmer._id.toString() === req.user.id || isItemOwner(booking, req.user.id);

    if (!allowed) {
      return res.status(403).json({
        status: "error",
        message: "You are not authorized to view this booking",
      });
    }

    res.status(200).json({ status: "success", data: booking });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ status: "error", message: "Invalid booking ID" });
    }
    console.error("Get booking error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while fetching booking",
    });
  }
};

// @route   PUT /api/bookings/:id/status
// @desc    Accept, reject or complete a booking (item owner only)
// @access  Private
const updateBookingStatus = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("equipment")
      .populate("labour");

    if (!booking) {
      return res.status(404).json({ status: "error", message: "Booking not found" });
    }

    // Only the owner of the booked item can change the status
    if (!isItemOwner(booking, req.user.id)) {
      return res.status(403).json({
        status: "error",
        message: "Only the item owner can update this booking",
      });
    }

    const { status } = req.body;
    if (!["Accepted", "Rejected", "Completed"].includes(status)) {
      return res.status(400).json({
        status: "error",
        message: "Status must be 'Accepted', 'Rejected' or 'Completed'",
      });
    }

    if (status === "Completed") {
      // Completion is only allowed on an Accepted booking
      if (booking.status !== "Accepted") {
        return res.status(400).json({
          status: "error",
          message: "Booking must be Accepted before it can be completed",
        });
      }
    } else if (booking.status !== "Pending") {
      // Accept/Reject only allowed while Pending
      return res.status(400).json({
        status: "error",
        message: `Cannot change status - booking is already ${booking.status}`,
      });
    }

    // If accepting, re-check overlap (another booking may have been accepted meanwhile)
    if (status === "Accepted") {
      const itemId = booking.bookingType === "equipment" ? booking.equipment._id : booking.labour._id;
      const overlapping = await hasOverlap({
        bookingType: booking.bookingType,
        itemId,
        startDate: booking.startDate,
        endDate: booking.endDate,
        excludeId: booking._id,
      });
      if (overlapping) {
        return res.status(409).json({
          status: "error",
          message: "Cannot accept - another booking overlaps these dates",
        });
      }
    }

    booking.status = status;
    await booking.save();

    // Notify the farmer (the user who created the booking)
    const itemName =
      booking.bookingType === "equipment"
        ? booking.equipment.equipmentName
        : booking.labour.fullName;
    const messages = {
      Accepted: `Your booking for "${itemName}" has been accepted`,
      Rejected: `Your booking for "${itemName}" has been rejected`,
      Completed: `Your booking for "${itemName}" has been completed`,
    };
    await notify({
      user: booking.farmer,
      title: `Booking ${status}`,
      message: messages[status],
      type: "booking",
      relatedId: booking._id,
    });

    const populated = await Booking.findById(booking._id).populate(POPULATE);

    res.status(200).json({
      status: "success",
      message: `Booking ${status.toLowerCase()}`,
      data: populated,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ status: "error", message: "Invalid booking ID" });
    }
    console.error("Update booking status error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while updating booking",
    });
  }
};

// @route   PUT /api/bookings/:id/cancel
// @desc    Cancel a booking (booker only, while Pending or Accepted)
// @access  Private
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ status: "error", message: "Booking not found" });
    }

    // Only the user who created the booking can cancel it
    if (booking.farmer.toString() !== req.user.id) {
      return res.status(403).json({
        status: "error",
        message: "You can only cancel your own bookings",
      });
    }

    if (!["Pending", "Accepted"].includes(booking.status)) {
      return res.status(400).json({
        status: "error",
        message: `Cannot cancel a booking that is ${booking.status}`,
      });
    }

    // Optional cancellation reason provided by the booker
    const { reason } = req.body || {};
    if (reason !== undefined && reason !== null) {
      const trimmed = String(reason).trim();
      if (trimmed.length > 500) {
        return res.status(400).json({
          status: "error",
          message: "Cancellation reason cannot exceed 500 characters",
        });
      }
      booking.cancellationReason = trimmed || null;
    }

    booking.status = "Cancelled";
    await booking.save();

    // Notify the equipment/labour owner that the booking was cancelled
    const itemId =
      booking.bookingType === "equipment" ? booking.equipment : booking.labour;
    const found = await getItem(booking.bookingType, itemId);
    if (found && found.ownerId) {
      const itemName =
        booking.bookingType === "equipment"
          ? found.item.equipmentName
          : found.item.fullName;
      await notify({
        user: found.ownerId,
        title: "Booking Cancelled",
        message: `A booking for your ${booking.bookingType} "${itemName}" was cancelled by the farmer`,
        type: "booking",
        relatedId: booking._id,
      });
    }

    res.status(200).json({
      status: "success",
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ status: "error", message: "Invalid booking ID" });
    }
    console.error("Cancel booking error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while cancelling booking",
    });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
};
