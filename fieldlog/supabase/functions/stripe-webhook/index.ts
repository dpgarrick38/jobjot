// supabase/functions/stripe-webhook/index.ts
// Deploy with: supabase functions deploy stripe-webhook
//
// In your Stripe dashboard, set webhook endpoint to:
//   https://<your-project>.supabase.co/functions/v1/stripe-webhook
//
// Events to listen for:
//   customer.subscription.created
//   customer.subscription.updated
//   customer.subscription.deleted
//
// Set secret:
//   supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...

import Stripe from 'https://esm.sh/stripe@14'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!)
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

Deno.serve(async (req) => {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, Deno.env.get('STRIPE_WEBHOOK_SECRET')!)
  } catch (err) {
    return new Response(`Webhook error: ${err.message}`, { status: 400 })
  }

  const sub = event.data.object as Stripe.Subscription

  // Get user by Stripe customer ID
  const customer = await stripe.customers.retrieve(sub.customer as string) as Stripe.Customer
  const { data: users } = await supabase.auth.admin.listUsers()
  const user = users?.users.find(u => u.email === customer.email)
  if (!user) return new Response('User not found', { status: 404 })

  // Upsert subscription record
  const payload = {
    user_id: user.id,
    stripe_customer_id: customer.id,
    stripe_subscription_id: sub.id,
    status: sub.status,
    trial_ends_at: sub.trial_end ? new Date(sub.trial_end * 1000).toISOString() : null,
    current_period_end: new Date(sub.current_period_end * 1000).toISOString()
  }

  await supabase
    .from('subscriptions')
    .upsert(payload, { onConflict: 'user_id' })

  return new Response(JSON.stringify({ received: true }), {
    headers: { 'Content-Type': 'application/json' }
  })
})
