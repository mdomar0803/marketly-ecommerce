"use client";

import { useCallback, useEffect, useState } from "react";

import {
  getAccountAddresses,
  getAccountOrders,
  getPayments,
  getShippingStatus,
} from "@/lib/account-api";
import { getApiErrorMessage } from "@/lib/api-error";
import { isActiveOrder, sortOrdersNewestFirst } from "@/lib/order-status";
import type {
  AccountOrder,
  Payment,
  ShippingAddress,
} from "@/lib/types/account";

type LoadMode = "initial" | "refresh";

export function useAccountOrders(options?: { trackShipping?: boolean }) {
  const trackShipping = options?.trackShipping ?? false;
  const [orders, setOrders] = useState<AccountOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(
    async (mode: LoadMode) => {
      if (mode === "initial") setIsLoading(true);
      setIsRefreshing(true);
      setError(null);

      try {
        const data = await getAccountOrders();

        // Refresh live tracking through the dedicated shipping-status endpoint
        // for orders still in flight, falling back to the embedded status.
        const withTracking = trackShipping
          ? await Promise.all(
              data.map(async (order) => {
                if (!isActiveOrder(order)) return order;

                try {
                  const status = await getShippingStatus(order.id);
                  return { ...order, shipping_status: status };
                } catch {
                  return order;
                }
              }),
            )
          : data;

        setOrders(sortOrdersNewestFirst(withTracking));
      } catch (fetchError) {
        setError(
          getApiErrorMessage(fetchError, "We could not load your orders."),
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [trackShipping],
  );

  useEffect(() => {
    // Initial and manually-triggered loads share one function.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchOrders("initial");
  }, [fetchOrders]);

  const reload = useCallback(() => fetchOrders("refresh"), [fetchOrders]);

  return { orders, isLoading, isRefreshing, error, reload };
}

export function useAccountAddresses() {
  const [addresses, setAddresses] = useState<ShippingAddress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAddresses = useCallback(async (mode: LoadMode) => {
    if (mode === "initial") setIsLoading(true);
    setIsRefreshing(true);
    setError(null);

    try {
      const data = await getAccountAddresses();
      setAddresses(data);
    } catch (fetchError) {
      setError(
        getApiErrorMessage(fetchError, "We could not load your saved addresses."),
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    // Initial and manually-triggered loads share one function.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchAddresses("initial");
  }, [fetchAddresses]);

  const reload = useCallback(() => fetchAddresses("refresh"), [fetchAddresses]);

  return { addresses, isLoading, isRefreshing, error, reload };
}

export function useAccountPayments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPayments = useCallback(async (mode: LoadMode) => {
    if (mode === "initial") setIsLoading(true);
    setIsRefreshing(true);
    setError(null);

    try {
      const data = await getPayments();
      setPayments(
        [...data].sort(
          (a, b) =>
            new Date(b.created_at ?? 0).getTime() -
            new Date(a.created_at ?? 0).getTime(),
        ),
      );
    } catch (fetchError) {
      setError(
        getApiErrorMessage(fetchError, "We could not load your payments."),
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    // Initial and manually-triggered loads share one function.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchPayments("initial");
  }, [fetchPayments]);

  const reload = useCallback(() => fetchPayments("refresh"), [fetchPayments]);

  return { payments, isLoading, isRefreshing, error, reload };
}
