import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DocumentSeries } from "@medusajs/icons";

import {
  createDataTableColumnHelper,
  useDataTable,
  DataTable,
  Heading,
  Text,
  DataTablePaginationState,
  StatusBadge,
  IconBadge,
  createDataTableFilterHelper,
  DataTableFilteringState,
  DataTableSortingState,
} from "@medusajs/ui";

import { OrderStatus, PaymentCollectionStatus } from "@medusajs/types";
import { sdk } from "../../lib/config";

const fetchOrdersByMerchant = async ({
  page,
  sort,
  status,
}: {
  page: number;
  sort: DataTableSortingState | null;
  status?: string;
}) => {
  const params = new URLSearchParams({
    page: page.toString(),
  });

  if (sort) {
    params.set("sort", sort.id);
    params.set("sortDir", sort.desc ? "DESC" : "ASC");
  }
  if (status) {
    params.set("status", status);
  }
  const reports = await sdk.client.fetch(
    `/admin/custom/orders/by-merchants?${params.toString()}`,
    {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",
    }
  );
  return reports;
};

type StatusBadgeColor = "grey" | "green" | "red" | "orange" | "blue" | "purple";

interface MerchantOrder {
  createdAt: Date;
  capturedAt?: Date;
  email: string;
  id: string;
  fulfillmentStatus: string;
  paymentStatus: PaymentCollectionStatus;
  storeName: string;
  total: number;
  status: OrderStatus;
  hasNote: boolean;
  shippedAt?: Date;
  sla: {
    show: boolean;
    status: string;
    color: StatusBadgeColor;
  };
}

const columnHelper = createDataTableColumnHelper<MerchantOrder>();

const makeHumanReadable = (value: string) => {
  const pieces = value.split("_");

  if (pieces.length === 0) return "";
  const first =
    pieces[0].charAt(0).toUpperCase() + pieces[0].slice(1).toLowerCase();

  // Lowercase the rest and join with spaces
  const rest = pieces
    .slice(1)
    .map((p) => p.toLowerCase())
    .join(" ");

  return rest ? `${first} ${rest}` : first;
};

const columns = [
  columnHelper.accessor("createdAt", {
    id: "created_at",
    header: "Created At",
    enableSorting: true,
    cell: ({ getValue }) => {
      const date = getValue();
      const formatted = new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      return <Text>{formatted}</Text>;
    },
  }),
  columnHelper.accessor("email", {
    header: "Customer Email",
  }),
  columnHelper.accessor("total", {
    id: "total",
    header: "Total",
    cell: ({ getValue }) => {
      return <Text>${getValue().toFixed(2)}</Text>;
    },
  }),
  columnHelper.accessor("status", {
    header: "Status",
    cell: ({ getValue }) => {
      const status = getValue();
      let color: StatusBadgeColor = "grey";
      switch (status) {
        case "completed":
          color = "green";
          break;
        case "canceled":
          color = "red";
          break;
        case "pending":
          // Not rendering `pending` - successful orders are in this state
          // TODO: should we have a step that completes the order itself somewhere too?
          return null;
        case "requires_action":
          color = "orange";
          break;
        default:
          break;
      }
      return (
        <StatusBadge color={color}>{makeHumanReadable(status)}</StatusBadge>
      );
    },
  }),
  columnHelper.accessor("paymentStatus", {
    header: "Payment",
    cell: ({ getValue }) => {
      const status = getValue();
      let color: StatusBadgeColor = "grey";
      switch (status) {
        case "completed":
          color = "green";
          break;
        case "authorized":
          color = "orange";
          break;
        case "canceled":
        case "failed":
        case "partially_authorized":
          color = "red";
          break;
        default:
          break;
      }
      return (
        <StatusBadge color={color}>{makeHumanReadable(status)}</StatusBadge>
      );
    },
  }),
  columnHelper.accessor("fulfillmentStatus", {
    header: "Fulfillment",
    cell: ({ getValue }) => {
      const status = getValue();
      return (
        <StatusBadge color={status !== "Not fulfilled" ? "green" : "grey"}>
          {status}
        </StatusBadge>
      );
    },
  }),
  columnHelper.accessor("sla", {
    header: "SLA",
    cell: ({ getValue }) => {
      const sla = getValue();
      if (!sla.show) return null;
      return <StatusBadge color={sla.color}>{sla.status}</StatusBadge>;
    },
  }),
  columnHelper.accessor("storeName", {
    header: "Merchant",
  }),
  columnHelper.accessor("hasNote", {
    header: "Note",
    cell: ({ getValue }) => {
      const hasNote = getValue();
      return (
        <Text>
          {hasNote && (
            <IconBadge color="green">
              <DocumentSeries />
            </IconBadge>
          )}
        </Text>
      );
    },
    size: 30,
  }),
];

const filterHelper = createDataTableFilterHelper<MerchantOrder>();

const filters = [
  filterHelper.accessor("status", {
    type: "radio",
    label: "Status",
    options: [
      { label: "Active", value: "active" },
      { label: "Cancelled", value: "cancelled" },
    ],
  }),
];

const OrdersByMerchants: React.FC = () => {
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<MerchantOrder[]>([]);
  const [pagination, setPagination] = useState<DataTablePaginationState>({
    pageSize: 20,
    pageIndex: 0,
  });
  const [filtering, setFiltering] = useState<DataTableFilteringState>({});
  const [sorting, setSorting] = useState<DataTableSortingState | null>(null);
  const navigate = useNavigate();

  const table = useDataTable({
    columns,
    data: orders,
    getRowId: (product) => product.id,
    rowCount: total,
    isLoading: loading,
    pagination: {
      state: pagination,
      onPaginationChange: setPagination,
    },
    onRowClick: (_, { id }) => {
      navigate(`/orders/${id}`);
    },
    filtering: {
      state: filtering,
      onFilteringChange: setFiltering,
    },
    sorting: {
      state: sorting,
      onSortingChange: setSorting,
    },
    filters,
  });

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setOrders([]);
        const response = await fetchOrdersByMerchant({
          page: pagination.pageIndex + 1,
          sort: sorting?.id
            ? {
                id: sorting.id,
                desc: sorting.desc,
              }
            : {
                id: "created_at",
                desc: true,
              },
          status: (filtering.status ?? "") as string,
        });
        setOrders(
          ((response as any).orders as MerchantOrder[]).sort((a, b) =>
            a.createdAt > b.createdAt ? -1 : 1
          )
        );
        setTotal((response as any).metadata.count);
      } finally {
        setLoading(false);
      }
    })();
  }, [pagination.pageIndex, sorting?.id, sorting?.desc, filtering.status]);

  return (
    <DataTable instance={table}>
      <DataTable.Toolbar className="flex flex-col items-start justify-between gap-2 md:flex-row md:items-center">
        <Heading>Orders (preview interface)</Heading>
        <div className="flex items-center gap-2">
          <DataTable.FilterMenu tooltip="Filter" />
          <DataTable.SortingMenu tooltip="Sort" />
        </div>
      </DataTable.Toolbar>
      <DataTable.Table />
      <DataTable.Pagination />
    </DataTable>
  );
};

export default OrdersByMerchants;
