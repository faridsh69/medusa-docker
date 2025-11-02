import { MedusaRequest, MedusaResponse } from "@medusajs/framework";
import { FulfillmentDTO, UserDTO } from "@medusajs/types";
import { OrderStatus } from "@medusajs/framework/utils";
import {
  checkSuperUser,
  getUserStoreIdFromGraph,
} from "../../../../../utils/auth";
import orderStore from "@techlabi/medusa-marketplace-plugin/links/order-store";
import { OrderMetadata } from "../../../../../metadata/types";

const HOUR_MS = 1000 * 60 * 60;
const SLA_HOURS = 36; // SLA: 36 hours from order creation
const BREACH_SOON_HOURS_LEFT = 12; // "breaches soon" threshold

type SLAInfo = {
  show: boolean;
  status: string;
  color: "red" | "green" | "orange";
};

const calculateSLA = (
  createdAt: string | Date,
  shippedAt?: string | Date | null
): SLAInfo => {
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
  return { show: false, status: "", color: "green" };
};

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const page = parseInt(req.query.page?.toString() ?? "") ?? 1;
  const sort = req.query.sort?.toString() ?? "created_at";
  const sortDir = req.query.sortDir?.toString() ?? "DESC";
  const status = req.query.status?.toString() ?? "";

  const loggedInUser = req.scope.resolve("loggedInUser") as UserDTO;

  const isSuperUser = checkSuperUser(loggedInUser);
  const store_id = await getUserStoreIdFromGraph(req.scope, loggedInUser);

  const query = req.scope.resolve("query");
  const { data } = await query.graph({
    entity: orderStore.entryPoint,
    fields: [
      "*",
      "order.customer.email",
      "store.name",
      "order.total",
      "order.createdAt",
    ],
    filters: isSuperUser
      ? {}
      : {
          store_id: store_id,
        },
  });

  const orderIds = data.map((d) => d.order_id);

  const { data: orderData, metadata } = await query.graph({
    entity: "order",
    fields: [
      "id",
      // "store.id",
      // "store.name",
      "customer.email",
      "total",
      "created_at",
      "fulfillments.*",
      "payment_collections.status",
      "payment_collections.id",
      "status",
      "metadata",
    ],
    filters: {
      id: orderIds,
      status: status
        ? status === "active"
          ? {
              $ne: OrderStatus.CANCELED,
            }
          : {
              $eq: OrderStatus.CANCELED,
            }
        : {},
    },
    pagination: {
      skip: (page - 1) * 20,
      take: 20,
      order: {
        [sort]: sortDir,
      },
    },
  });

  const getFulfillmentStatus = (fulfillment?: FulfillmentDTO) => {
    if (fulfillment?.delivered_at) return "Delivered";
    if (fulfillment?.shipped_at) return "Shipped";
    return "Not fulfilled";
  };

  let orders = orderData.map((d) => {
    const metadata = d.metadata as OrderMetadata;
    const hasNote = !!metadata?.actions?.find(
      (a) => a.type === "add_note" && !!a.data.note
    );

    return {
      id: d.id,
      storeId: d.store?.id,
      storeName: d.store?.name,
      email: d.customer?.email,
      total: d.total,
      createdAt: d.created_at,
      shippedAt: d.fulfillments?.[0]?.shipped_at,
      fulfillmentStatus: getFulfillmentStatus(d.fulfillments?.[0] as any),
      status: d.status,
      paymentStatus: d.payment_collections?.[0]?.status,
      hasNote,
    };
  });

  orders = orders.map((order) => {
    const sla = calculateSLA(order.createdAt, order.shippedAt);
    return {
      ...order,
      sla,
    };
  });

  return res.status(200).json({ orders, metadata });
}
