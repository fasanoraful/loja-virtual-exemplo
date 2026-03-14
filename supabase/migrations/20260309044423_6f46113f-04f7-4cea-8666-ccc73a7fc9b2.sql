
-- Fix: orders INSERT policy - require at minimum a customer email
DROP POLICY "Anyone can create orders" ON public.orders;
CREATE POLICY "Authenticated or guest can create orders" ON public.orders FOR INSERT WITH CHECK (
  customer_email IS NOT NULL AND customer_email != ''
);

-- Fix: order_items INSERT policy - require valid order reference
DROP POLICY "Anyone can create order items" ON public.order_items;
CREATE POLICY "Can create order items for existing orders" ON public.order_items FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.orders WHERE orders.id = order_items.order_id)
);
