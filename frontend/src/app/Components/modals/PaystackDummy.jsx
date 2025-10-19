"use client";
import { useState } from "react";
import { X, CreditCard, Building2, CheckCircle } from "lucide-react";

export default function PaystackModal({ isOpen, onClose, amount }) {
  const [activeTab, setActiveTab] = useState("card");
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [selectedBank, setSelectedBank] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [bankStep, setBankStep] = useState(1);
  const [error, setError] = useState("");
  const [transactionRef, setTransactionRef] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");

  const handlePayment = () => {
    setError("");

    if (activeTab === "card") {
      if (!cardNumber || cardNumber.length < 16) {
        setError("Please enter a valid card number");
        return;
      }
      if (!expiryDate || expiryDate.length < 5) {
        setError("Please enter a valid expiry date");
        return;
      }
      if (!cvv || cvv.length < 3) {
        setError("Please enter a valid CVV");
        return;
      }
      setPaymentMethod("Card Payment");
    } else if (activeTab === "bank") {
      if (bankStep === 1) {
        if (!selectedBank || selectedBank === "Choose your bank") {
          setError("Please select a bank");
          return;
        }
        setBankStep(2);
        return;
      } else if (bankStep === 2) {
        if (!accountNumber || accountNumber.length !== 10) {
          setError("Please enter a valid 10-digit account number");
          return;
        }
        setPaymentMethod(`Bank Transfer - ${selectedBank}`);
      }
    }

    setIsLoading(true);

    const reference =
      "PST-" +
      Date.now() +
      "-" +
      Math.random().toString(36).substr(2, 9).toUpperCase();

    simulatePaystackAPI(reference, amount, activeTab)
      .then((response) => {
        setTransactionRef(response.reference);
        setIsLoading(false);
        setShowSuccess(true);

        console.log("Payment Processed:", {
          reference: response.reference,
          amount: amount,
          method: paymentMethod,
          status: "success",
          timestamp: new Date().toISOString(),
        });
      })
      .catch((error) => {
        setIsLoading(false);
        setError("Payment failed. Please try again.");
        console.error("Payment Error:", error);
      });
  };

  const simulatePaystackAPI = (reference, amount, method) => {
    return new Promise((resolve, reject) => {
      // Simulate network delay (2-5 seconds)
      const delay = Math.random() * 3000 + 2000;

      setTimeout(() => {
        const isSuccessful = Math.random() > 0.05;

        if (isSuccessful) {
          resolve({
            status: "success",
            message: "Payment successful",
            reference: reference,
            amount: amount,
            currency: "NGN",
            method: method,
            paid_at: new Date().toISOString(),
            channel: method === "card" ? "card" : "bank_transfer",
          });
        } else {
          reject({
            status: "failed",
            message: "Payment declined by bank",
          });
        }
      }, delay);
    });
  };

  const closeModal = () => {
    onClose();
    setTimeout(() => {
      setShowSuccess(false);
      setActiveTab("card");
      setIsLoading(false);
      setCardNumber("");
      setExpiryDate("");
      setCvv("");
      setSelectedBank("");
      setAccountNumber("");
      setBankStep(1);
      setError("");
      setTransactionRef("");
      setPaymentMethod("");
    }, 300);
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      closeModal();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full transform transition-all duration-300 animate-in zoom-in-95">
        {!showSuccess ? (
          <>
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded-md flex items-center justify-center">
                  <span className="text-white font-bold text-sm">P</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-800">
                  Complete Your Payment
                </h3>
              </div>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="px-6 py-4 bg-blue-50 border-b border-gray-200">
              <div className="text-sm text-gray-600">You're paying</div>
              <div className="text-2xl font-bold text-gray-800">
                ₦{amount?.toLocaleString() || "0"}
              </div>
            </div>

            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setActiveTab("card")}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 font-medium transition-colors ${
                  activeTab === "card"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <CreditCard size={18} />
                Card
              </button>
              <button
                onClick={() => setActiveTab("bank")}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 font-medium transition-colors ${
                  activeTab === "bank"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <Building2 size={18} />
                Bank
              </button>
            </div>

            <div className="p-6">
              {activeTab === "card" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Card Number
                    </label>
                    <input
                      type="text"
                      placeholder="1234 5678 9012 3456"
                      maxLength="19"
                      value={cardNumber}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, "");
                        setCardNumber(value);
                        setError("");
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        maxLength="5"
                        value={expiryDate}
                        onChange={(e) => {
                          let value = e.target.value.replace(/\D/g, "");
                          if (value.length >= 2) {
                            value = value.slice(0, 2) + "/" + value.slice(2, 4);
                          }
                          setExpiryDate(value);
                          setError("");
                        }}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        CVV
                      </label>
                      <input
                        type="text"
                        placeholder="123"
                        maxLength="3"
                        value={cvv}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, "");
                          setCvv(value);
                          setError("");
                        }}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "bank" && (
                <div className="space-y-4">
                  {bankStep === 1 && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Select Bank
                        </label>
                        <select
                          value={selectedBank}
                          onChange={(e) => {
                            setSelectedBank(e.target.value);
                            setError("");
                          }}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option>Choose your bank</option>
                          <option>Access Bank</option>
                          <option>GTBank</option>
                          <option>First Bank</option>
                          <option>Zenith Bank</option>
                          <option>UBA</option>
                          <option>Union Bank</option>
                          <option>Fidelity Bank</option>
                          <option>Stanbic IBTC</option>
                          <option>Sterling Bank</option>
                          <option>Wema Bank</option>
                          <option>Opay</option>
                          <option>PalmPay</option>
                          <option>Kuda</option>
                        </select>
                      </div>
                      <div className="bg-blue-50 p-3 rounded-lg">
                        <p className="text-sm text-blue-800">
                          <strong>Note:</strong> You'll need your online banking
                          details to complete this payment
                        </p>
                      </div>
                    </>
                  )}

                  {bankStep === 2 && (
                    <>
                      <div className="bg-gray-50 p-3 rounded-lg mb-4">
                        <p className="text-sm text-gray-600">Selected Bank</p>
                        <p className="font-semibold text-gray-800">
                          {selectedBank}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Account Number
                        </label>
                        <input
                          type="text"
                          placeholder="Enter your 10-digit account number"
                          maxLength="10"
                          value={accountNumber}
                          onChange={(e) => {
                            const value = e.target.value.replace(/\D/g, "");
                            setAccountNumber(value);
                            setError("");
                          }}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                        <p className="text-sm text-yellow-800">
                          <strong>Security Notice:</strong> We'll redirect you
                          to your bank's secure page to authenticate this
                          transaction
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setBankStep(1);
                          setAccountNumber("");
                        }}
                        className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                      >
                        ← Change Bank
                      </button>
                    </>
                  )}
                </div>
              )}

              {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <button
                onClick={handlePayment}
                disabled={isLoading}
                className="w-full mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    {activeTab === "bank"
                      ? "Redirecting to bank..."
                      : "Processing..."}
                  </>
                ) : (
                  <>
                    {activeTab === "bank" && bankStep === 1
                      ? "Continue"
                      : `Pay ₦${amount?.toLocaleString() || "0"}`}
                  </>
                )}
              </button>

              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
                <span className="inline-block w-3 h-3 bg-green-500 rounded-full" />
                Secured by Paystack
              </div>
            </div>
          </>
        ) : (
          <div className="p-8 text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle size={64} className="text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              Payment Successful
            </h3>
            <p className="text-gray-600 mb-2">
              Your payment of ₦{amount?.toLocaleString() || "0"} has been
              processed successfully
            </p>

            <div className="bg-gray-50 rounded-lg p-4 my-4 text-left">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Transaction Ref:</span>
                  <span className="font-mono font-semibold text-gray-800">
                    {transactionRef}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Payment Method:</span>
                  <span className="font-semibold text-gray-800">
                    {paymentMethod}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className="font-semibold text-green-600">
                    Successful
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Date:</span>
                  <span className="font-semibold text-gray-800">
                    {new Date().toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-xs text-gray-500 mb-6">
              A receipt has been sent to your email
            </p>

            <button
              onClick={closeModal}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
