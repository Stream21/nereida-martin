const { isPhotoReviewType } = require('./photoAssessment');

const PENDING_REVIEW_SQL = `(
  b.status <> 'cancelled'
  AND (
    b.status = 'pending_review'
    OR b.review_type IN ('photo', 'henna_photo')
    OR (
      b.status = 'google_overlap'
      AND EXISTS (
        SELECT 1 FROM henna_assessments ha
        WHERE COALESCE(ha.status, 'pending') = 'pending'
          AND (
            ha.booking_id = b.id
            OR (
              ha.client_id = b.client_id
              AND ha.booking_id IS NULL
              AND b.treatment_id = 'micropigmentacion-soft-pixel'
            )
          )
      )
    )
  )
)`;

function bookingNeedsReview({ status, reviewType, review_type, pendingPhotos } = {}) {
  if (!status || status === 'cancelled') return false;
  if (status === 'pending_review') return true;
  if (isPhotoReviewType(reviewType || review_type)) return true;
  return status === 'google_overlap' && Boolean(pendingPhotos);
}

function statusAfterGoogleSync(existing, cancelled) {
  if (cancelled) return 'cancelled';
  if (!existing) return 'confirmed';
  if (existing.status === 'pending_companion') return 'pending_companion';
  if (existing.status === 'pending_review' || isPhotoReviewType(existing.review_type)) {
    return 'pending_review';
  }
  return 'confirmed';
}

module.exports = {
  PENDING_REVIEW_SQL,
  bookingNeedsReview,
  statusAfterGoogleSync,
};
