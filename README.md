RUN:

1 yarn docker:up

2 curl -X POST http://localhost:9000/stores/super -d '{ "email":"admin@test.com", "password": "supersecret"}' -H 'Content-Type: application/json' -H 'Authorization: supersecret'

3 create publish api key and use it pk_e59b536a9470a86098345460de6e0cbdb8f56e950d297e56f30d3aa7dd92b468

```
yarn docker:up

- 1 find and call all apis medusa in next
- 2 inject medusa dev data into medusa local
  3 implement multi merchant o call again apis in next
  3.1 add plugin
  https://medusajs.com/integrations/@techlabimedusa-marketplace-plugin/
  3.2 add feature create new merchant store
  3.3 add feature create new merchant admin
  3.3 add feature create new product for each merchant
  3.4 check merchant data can not be edited by other users
  3.5 in orders panel for admin we need filter by merchants
  3.6 in orders panel for admin we need show merchant in table
  3.7 validation unique store name on create new store
  3.8 in orders panel for merchant we need Show list of products
  3.9 add feature same product name for two merchants and
  expose api show all merchants for a single product name
  3.10 each fullfilment has different orders group by merchants
  3.11 call medusa-multi-merchant apis in demo
  4 move features here:
  4.1 MB-5515 vinovoss.com product details link to admin product
  4.2 orders panel add widget for merchant send email to customers
  4.3 record customer replied email inside the order
  4.4 send two emails to customer and merchant after new order
  4.5 merchant_change_request_text: cancel order reason
  4.6 add multiple trackIds for a shipping
  4.7 MB-4459 merchant generate PDF to put in shipping box
  4.8 add note to order in merchants order panel
  4.9 Rais slack notification on change shipping status or create new order
  4.10 add region to shipping info of stores: metadata: { us_market_states },
  4.11 show if order has to be sent soon with SLA badge orange
  4.12 run a job to check 7das ago payments and capture them
  4.13 MB-5600 implement vinovoss_fee_percent for each merchant application_fee_amount
  4.14 implement medusa-strip
  4.15 tax reporting extention
  5 Future tasks:
  5.1 importing data from aktenzo system
  5.2 CRM update for product details modification
  5.3 Daily job for save history of product imported from feed
  5.4 support discount
  5.5 Implement a Platform for tracking FedEx and UPS parcels
  5.6 logging about who/what/when changed in order and shipping
  5.7 shopify api integration, raise shopify notification after getting new order in medusa
  5.8 apple pay
  5.9 add paypal
  5.10 Send VinoVoss notification email on auto payment capture
```
