export function calculatePrice(basePrice: number, pageCount: number, threshold: number, discountPercent: number) {
  const originalTotal = basePrice * pageCount;
  let finalTotal = originalTotal;
  let discountLabel = '';

  if (pageCount >= threshold && discountPercent > 0) {
    const discountAmount = originalTotal * (discountPercent / 100);
    finalTotal = originalTotal - discountAmount;
    discountLabel = `${discountPercent}% Bulk Discount`;
  }

  return {
    pricePerPage: finalTotal / pageCount,
    totalPrice: finalTotal,
    originalPrice: originalTotal,
    discountLabel: finalTotal < originalTotal ? discountLabel : undefined
  };
}
