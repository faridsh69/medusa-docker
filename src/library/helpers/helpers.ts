import {
  BREACH_SOON_HOURS_LEFT,
  HOUR_MS,
  SLA_HOURS,
} from "../constants/constants";
import { TypeSLAInfo } from "../types/types";
import { FulfillmentDTO } from "@medusajs/types";

export const getFulfillmentStatus = (fulfillment?: FulfillmentDTO) => {
  if (fulfillment?.delivered_at) return "Delivered";
  if (fulfillment?.shipped_at) return "Shipped";

  return "Not fulfilled";
};

export const calculateSLA = (
  createdAt: string | Date,
  shippedAt?: string | Date | null
): TypeSLAInfo => {
  const createdMs = new Date(createdAt).getTime();
  const slaMs = SLA_HOURS * HOUR_MS;

  if (shippedAt) {
    const shippedMs = new Date(shippedAt).getTime();
    const isBreached = shippedMs - createdMs > slaMs;
    return {
      show: true,
      status: isBreached ? "Breached" : "Met",
      color: isBreached ? "red" : "green",
    };
  }

  // Not shipped yet
  const timeElapsed = Date.now() - createdMs;
  const timeRemaining = slaMs - timeElapsed;

  if (timeRemaining <= 0) {
    return { show: true, status: "Breached", color: "red" };
  }

  if (timeRemaining <= BREACH_SOON_HOURS_LEFT * HOUR_MS) {
    return {
      show: true,
      status: "Breaches soon",
      color: "orange",
    };
  }

  // Recent orders: no SLA info displayed
  return { show: true, status: "Just received", color: "green" };
};
