const BANK_ID = "MB";
const ACCOUNT_NUMBER = "YOUR_ACCOUNT_NUMBER";
const ACCOUNT_NAME = "YOUR_ACCOUNT_NAME";

function generatePaymentQR(order) {
  if (!order || !order.orderId || !order.total) {
    throw new Error("Thông tin đơn hàng không hợp lệ!");
  }

  const amount = Math.round(Number(order.total));

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Số tiền thanh toán không hợp lệ!");
  }

  const orderId = String(order.orderId)
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();

  const content = orderId.slice(0, 25);

  const params = new URLSearchParams({
    amount: amount,
    addInfo: content,
    accountName: ACCOUNT_NAME,
  });

  const qrURL = `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NUMBER}-compact2.png?${params}`;

  return {
    orderId: orderId,
    amount: amount,
    content: content,
    qrURL: qrURL,
  };
}
