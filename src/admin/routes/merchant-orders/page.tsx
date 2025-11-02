import React from "react";

import { defineRouteConfig } from "@medusajs/admin-sdk";
import { ShoppingCart } from "@medusajs/icons";
import { Container } from "@medusajs/ui";
import OrdersByMerchants from "../../components/order-by-merchants/orders-by-merchants";

const MerchantOrders: React.FC = () => {
  return (
    <Container>
      <OrdersByMerchants />
    </Container>
  );
};

export const config = defineRouteConfig({
  label: "Orders (preview)",
  icon: ShoppingCart,
});

export default MerchantOrders;
