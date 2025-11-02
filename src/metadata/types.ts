export interface UserMetadata {
  isAdmin: boolean;
}

/**
 * What is VinoVoss's cut?
 */
export const vinoVossDefaultPlatformFeePercent = 10;

export interface StoreMetadata {
  contact: {
    phone: string;
    email: string;
    address: string;
    secondary_email?: string;
  };
  description: string;
  /**
   * Required for custom Stripe payment provider integration.
   */
  stripe_account_id: string;
  /**
   * Forms part of product handle.
   * Vendor should not be able to change this.
   */
  store_prefix: string;
  /**
   * What is VinoVoss's cut?
   * Vendor should not be able to change this.
   * NOTE: this is currently blank for existing vendors.
   */
  vinovoss_fee_percent?: number;
}

type OrderRequestChangeAction = {
  type: "request_change";
  data: {
    request_text: string;
    requested_at: Date;
    requester: string;
  };
};

type OrderAddNoteAction = {
  type: "add_note";
  data: {
    note: string;
    requested_at: Date;
    requester: string;
  };
};

type OrderSendEmailAction = {
  type: "send_email";
  data: {
    email_content: string;
    requested_at: Date;
    requester: string;
  };
};

type OrderSendEmailMerchantAction = {
  type: "send_email_merchant";
  data: {
    email_content: string;
    requested_at: Date;
    requester: string;
  };
};

type OrderCustomerReplyAction = {
  type: "customer_reply";
  data: {
    email_content: string;
    replied_at: Date;
    name: string;
    from_email: string;
    external_id: string;
  };
};

export type OrderAction =
  | OrderRequestChangeAction
  | OrderAddNoteAction
  | OrderSendEmailAction
  | OrderSendEmailMerchantAction
  | OrderCustomerReplyAction;

export interface OrderMetadata {
  vinovoss_user_id?: string;
  actions?: OrderAction[];
}

export interface StockLocationMetadata {
  /**
   * US States that a merchant ships to
   * MUST be in Medusa format: `us-ca`
   */
  us_market_states: string[];
}

export interface ProductVariantMetadata {
  merchant_product_title: string;
  /**
   * `merchant_product_id` is used for product matching and is critical
   * Other fields are informational
   */
  merchant_product_id: string;
  /**
   * Possibly the merchant has a friendlier SKU to display too
   */
  merchant_additional_sku?: string;
  merchant_product_url?: string;
  merchant_image_url?: string;
}

interface StripePaymentIntentMetadata {
  session_id: string;
}
