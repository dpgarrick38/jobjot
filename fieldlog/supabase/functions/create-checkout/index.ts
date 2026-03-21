// supabase/functions/create-checkout/index.ts
// Deploy with: supabase functions deploy create-checkout
//
// Set these secrets first:
//   supabase secrets set STRIPE_SECRET_KEY=sk_live_...
//   supabase secrets set STRIPE_PRICE_ID=price_...
//   supabase secrets set APP_URL=https://yourapp.com

import Stripe from 'https://esm.sh/stripe@14'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!)

Deno.serve(async (req) => {
  const { email } = await req.json()

  // Get user from JWT
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return new Response('Unauthorized', { status: 401 })

  try {
    // Create or retrieve Stripe customer
    const customers = await stripe.customers.list({ email, limit: 1 })
    const customer = customers.data[0] ?? await stripe.customers.create({ email })

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customer.id,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: Deno.env.get('STRIPE_PRICE_ID'), quantity: 1 }],
      success_url: `${Deno.env.get('APP_URL')}/?subscribed=true`,
      cancel_url: `${Deno.env.get('APP_URL')}/subscribe`,
      subscription_data: { trial_period_days: 14 }
    })

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 })
  }
})
