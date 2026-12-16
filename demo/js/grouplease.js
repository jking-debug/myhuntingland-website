/* Whole-property lease to one group: the manager's own listing becomes a "Full property" listing with one total price. */
const _olGrp = ownListing;
ownListing = function () {
  const l = _olGrp(), r = A.S.ranch;
  if (r.leaseMode === 'group' && r.term !== 'seasonal') {
    l.type = 'Full property'; l.price = r.groupPrice || l.price; l.total = 1;
    l.lease = Object.assign({ min: 1 }, l.lease || {}, { group: r.capacity || 8 });
  }
  return l;
};
