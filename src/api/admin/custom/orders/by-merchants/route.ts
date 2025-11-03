import { MedusaRequest, MedusaResponse } from "@medusajs/framework";
import { FulfillmentDTO, UserDTO } from "@medusajs/types";
import { OrderStatus } from "@medusajs/framework/utils";
import {
  checkSuperUser,
  getUserStoreIdFromGraph,
} from "../../../../../utils/auth";
import orderStoreLink from "@techlabi/medusa-marketplace-plugin/links/order-store";
import { OrderMetadata } from "../../../../../metadata/types";
import {
  calculateSLA,
  getFulfillmentStatus,
} from "../../../../../library/helpers/helpers";

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const page = parseInt(req.query.page?.toString() ?? "") ?? 1;
  const sort = req.query.sort?.toString() ?? "created_at";
  const sortDir = req.query.sortDir?.toString() ?? "DESC";
  const status = req.query.status?.toString() ?? "";

  const loggedInUser = req.scope.resolve("loggedInUser") as UserDTO;

  const isSuperUser = checkSuperUser(loggedInUser);
  const store_id = await getUserStoreIdFromGraph(req.scope, loggedInUser);

  const query = req.scope.resolve("query");

  const { data: orderStoresList } = await query.graph({
    entity: orderStoreLink.entryPoint,
    fields: [
      "*",
      "store.name",
      "order.customer.email",
      "order.total",
      "order.createdAt",
    ],
    filters: isSuperUser
      ? {}
      : {
          store_id: store_id,
        },
  });

  const orderIds = orderStoresList.map((d) => d.order_id);

  const { data: ordersList, metadata } = await query.graph({
    entity: "order",
    fields: [
      "id",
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

  const orders = ordersList
    .map((d) => {
      const metadata = d.metadata as OrderMetadata;
      const hasNote = !!metadata?.actions?.find(
        (a) => a.type === "add_note" && !!a.data.note
      );

      const store = orderStoresList.find((os) => os.order_id === d.id);

      return {
        id: d.id,
        storeId: store?.store?.id,
        storeName: store?.store?.name || "no store",
        email: d.customer?.email,
        total: d.total,
        createdAt: d.created_at,
        shippedAt: d.fulfillments?.[0]?.shipped_at,
        fulfillmentStatus: getFulfillmentStatus(d.fulfillments?.[0] as any),
        status: d.status,
        paymentStatus: d.payment_collections?.[0]?.status,
        hasNote,
      };
    })
    .map((order) => {
      const sla = calculateSLA(order.createdAt, order.shippedAt);

      return {
        ...order,
        sla,
      };
    });

  return res.status(200).json({ orders, metadata });
}
