export type CheckoutUpiAccount = { id: string; label: string; upiId: string };

export type AdminUpiAccount = CheckoutUpiAccount & { enabled: boolean; createdAt: string };
