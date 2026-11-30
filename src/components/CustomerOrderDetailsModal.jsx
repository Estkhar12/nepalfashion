import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  Clock,
  Package,
  Truck,
  XCircle,
  Printer,
  RotateCcw,
  MessageCircle,
  MapPin,
  CreditCard,
  Phone,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { resolveProductImage } from '../api/client';

const TRACK_STEPS = [
  { key: 'Pending', label: 'Order Placed', icon: Clock },
  { key: 'Processing', label: 'Packed in KTM', icon: Package },
  { key: 'Shipped', label: 'Out for Delivery', icon: Truck },
  { key: 'Delivered', label: 'Delivered', icon: CheckCircle2 },
];

export const CustomerOrderDetailsModal = ({ order, isOpen, onClose }) => {
  const { products, addToCart, cancelCustomerOrder, storeSettings, showToast } = useStore();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  if (!isOpen || !order) return null;

  const isCancelled = order.orderStatus === 'Cancelled';
  const currentStepIdx = TRACK_STEPS.findIndex((s) => s.key === order.orderStatus);

  const findProductThumbnail = (item) => {
    const match = products.find(
      (p) =>
        p.id === item.slug ||
        p.id === item.id ||
        p._id === item.productId ||
        p.name.toLowerCase() === item.name?.toLowerCase()
    );
    return match ? match.image : resolveProductImage(item.image);
  };

  const handleReorderAll = () => {
    order.items.forEach((item) => {
      const matched = products.find(
        (p) =>
          p.id === item.slug ||
          p.id === item.id ||
          p.name.toLowerCase() === item.name?.toLowerCase()
      );
      addToCart({
        ...(matched || {}),
        id: matched?.id || item.slug || item.id,
        name: item.name,
        subtitle: item.subtitle || matched?.subtitle || 'Fashion Collection',
        price: matched?.price || item.price,
        image: findProductThumbnail(item),
        selectedSize: item.selectedSize || 'M',
        selectedColor: item.selectedColor || '#D81B60',
        quantity: item.quantity || 1,
      });
    });
    showToast(`Added items from ${order.id} back to your bag!`);
    onClose();
  };

  const handleCancel = async () => {
    setIsCancelling(true);
    try {
      await cancelCustomerOrder(order.id);
      setConfirmCancel(false);
    } finally {
      setIsCancelling(false);
    }
  };

  const handleWhatsAppSupport = () => {
    const msg = encodeURIComponent(
      `Namaste Nepal Fashion KTM! I have a question regarding my order ${order.id} (Total: Rs. ${order.total.toLocaleString()}).`
    );
    window.open(`https://wa.me/9779808997824?text=${msg}`, '_blank');
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 print:p-0 print:bg-white print:static print:block animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-[#ECDCCB] print:max-h-none print:shadow-none print:border-none print:rounded-none animate-scaleUp"
      >
        {/* Pinned Header */}
        <div className="shrink-0 px-6 py-4 bg-[#0B192C] text-white flex items-center justify-between print:hidden">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-pink-300 font-bold block">
              Order Details & Tracking
            </span>
            <h3 className="font-serif font-bold text-lg text-white font-mono">
              {order.id}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 bg-[#D81B60] hover:bg-[#C2185B] text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print Receipt</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full text-slate-300 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div id="invoice-paper" className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6 text-xs">
          
          {/* Order Tracking Stepper */}
          {isCancelled ? (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-700">
              <XCircle className="w-6 h-6 flex-shrink-0" />
              <div>
                <h4 className="font-bold text-sm">Order Cancelled</h4>
                <p className="text-xs text-red-600">
                  This order was cancelled. If you already paid online, contact WhatsApp support for a refund.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF3EC] border border-[#ECDCCB]">
              <div className="flex items-center justify-between mb-4">
                <span className="font-bold text-[#0B192C] uppercase tracking-wider text-[11px]">
                  Live Delivery Progress
                </span>
                <span className="text-[11px] font-bold text-[#D81B60]">
                  Status: {order.orderStatus}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 relative">
                {TRACK_STEPS.map((step, idx) => {
                  const Icon = step.icon;
                  const completed = currentStepIdx >= idx;
                  const isCurrent = currentStepIdx === idx;
                  return (
                    <div key={step.key} className="flex flex-col items-center text-center gap-1.5">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all ${
                          completed
                            ? 'bg-[#D81B60] border-[#D81B60] text-white shadow'
                            : 'bg-white border-slate-300 text-slate-400'
                        } ${isCurrent ? 'ring-4 ring-pink-200' : ''}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <span
                        className={`text-[10px] sm:text-xs font-bold ${
                          completed ? 'text-[#0B192C]' : 'text-slate-400'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Customer Delivery & Payment Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#D81B60]" />
                Delivery Address
              </span>
              <p className="font-bold text-sm text-[#0B192C]">{order.customer?.name}</p>
              <p className="text-slate-600">{order.customer?.address}</p>
              <p className="text-slate-600">City: {order.customer?.city || 'Kathmandu'}</p>
              <p className="text-slate-600 font-mono flex items-center gap-1 pt-0.5">
                <Phone className="w-3 h-3 text-[#D81B60]" />
                {order.customer?.phone}
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <CreditCard className="w-3.5 h-3.5 text-[#D81B60]" />
                Order & Payment Summary
              </span>
              <p className="text-slate-700">
                Placed:{' '}
                <span className="font-semibold text-[#0B192C]">
                  {new Date(order.date).toLocaleString('en-US', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </span>
              </p>
              <p className="text-slate-700">
                Method: <span className="font-semibold text-[#0B192C]">{order.paymentMethod}</span>
              </p>
              <p className="text-slate-700">
                Payment Status:{' '}
                <span
                  className={`font-bold px-2 py-0.5 rounded-full text-[10px] ${
                    order.paymentStatus === 'Paid'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {order.paymentStatus}
                </span>
              </p>
              <p className="text-slate-500 text-[11px]">
                Seller PAN: <span className="font-mono">{storeSettings.panNumber}</span>
              </p>
            </div>
          </div>

          {/* Itemized Garments List */}
          <div className="rounded-2xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
              <span className="font-bold text-[#0B192C] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5 text-[#D81B60]" />
                Items Ordered ({order.items?.length || 0})
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {order.items?.map((item, idx) => (
                <div key={idx} className="p-3.5 sm:px-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={findProductThumbnail(item)}
                      alt={item.name}
                      className="w-12 h-14 rounded-xl object-cover border border-slate-200 flex-shrink-0 bg-slate-50"
                    />
                    <div className="min-w-0">
                      <h5 className="font-serif font-bold text-sm text-[#0B192C] uppercase truncate">
                        {item.name}
                      </h5>
                      <p className="text-[11px] text-slate-500">{item.subtitle}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-slate-600">
                        <span>
                          Size: <strong className="text-[#0B192C]">{item.selectedSize}</strong>
                        </span>
                        {item.selectedColor && (
                          <span className="inline-flex items-center gap-1">
                            • Color:
                            <span
                              style={{ backgroundColor: item.selectedColor }}
                              className="w-3 h-3 rounded-full border border-slate-300 inline-block"
                            />
                          </span>
                        )}
                        <span>• Qty: {item.quantity}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0 font-mono">
                    <span className="font-bold text-sm text-[#0B192C] block">
                      Rs. {(item.price * item.quantity).toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Rs. {item.price.toLocaleString()} each
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bill Breakdown */}
          <div className="flex justify-end">
            <div className="w-full sm:w-72 p-4 rounded-2xl bg-[#FCF9F6] border border-[#ECDCCB] space-y-1.5">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono font-semibold">Rs. {order.subtotal.toLocaleString()}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Discount {order.discountCode ? `(${order.discountCode})` : ''}</span>
                  <span className="font-mono">- Rs. {order.discountAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Delivery Fee</span>
                <span className="font-mono">
                  {order.deliveryFee === 0 ? 'FREE' : `Rs. ${order.deliveryFee.toLocaleString()}`}
                </span>
              </div>
              {order.vatAmount > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>VAT ({storeSettings.vatRate || 13}%)</span>
                  <span className="font-mono">Rs. {order.vatAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-[#ECDCCB] text-sm font-bold text-[#0B192C]">
                <span>Grand Total</span>
                <span className="font-mono text-[#D81B60]">Rs. {order.total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {order.notes && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 italic">
              Note: "{order.notes}"
            </div>
          )}
        </div>

        {/* Pinned Footer Actions */}
        <div className="shrink-0 px-6 py-4 border-t border-slate-100 bg-white flex flex-wrap items-center justify-between gap-2 print:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleReorderAll}
              className="flex items-center gap-1.5 bg-[#0B192C] hover:bg-slate-800 text-white px-4 py-2 rounded-xl font-bold text-xs transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reorder Items</span>
            </button>

            <button
              type="button"
              onClick={handleWhatsAppSupport}
              className="flex items-center gap-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white px-4 py-2 rounded-xl font-bold text-xs transition-all"
            >
              <MessageCircle className="w-3.5 h-3.5 fill-current" />
              <span>Help on WhatsApp</span>
            </button>
          </div>

          {order.orderStatus === 'Pending' && !confirmCancel && (
            <button
              type="button"
              onClick={() => setConfirmCancel(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 border border-red-200 transition-colors"
            >
              Cancel Order
            </button>
          )}

          {confirmCancel && (
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-red-600">Cancel this order?</span>
              <button
                type="button"
                disabled={isCancelling}
                onClick={handleCancel}
                className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold"
              >
                {isCancelling ? 'Cancelling...' : 'Yes, Cancel'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmCancel(false)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold"
              >
                Keep
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
