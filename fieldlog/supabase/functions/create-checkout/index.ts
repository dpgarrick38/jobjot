// supabase/functions/create-checkout/index.ts
// Deploy with: supabase functions deploy create-checkout
//
// Required secrets:
//   supabase secrets set STRIPE_SECRET_KEY=sk_live_...
//   supabase secrets set STRIPE_PRICE_ID_SOLO=price_...
//   supabase secrets set STRIPE_PRICE_ID_CREW=price_...
//   supabase secrets set APP_URL=https://yourapp.com

import Stripe from 'https://esm.sh/stripe@14'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!)

Deno.serve(async (req) => {
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return new Response('Unauthorized', { status: 401 })

  const { email, plan } = await req.json()

  // Validate plan
  if (!plan || !['solo', 'crew'].includes(plan)) {
    return new Response('Invalid plan. Must be "solo" or "crew".', { status: 400 })
  }

  // Pick the correct price ID based on plan
  const priceId = plan === 'crew'
    ? Deno.env.get('STRIPE_PRICE_ID_CREW')
    : Deno.env.get('STRIPE_PRICE_ID_SOLO')

  if (!priceId) {
    return new Response(`Missing price ID for plan: ${plan}`, { status: 500 })
  }

  try {
    // Create or retrieve Stripe customer
    const customers = await stripe.customers.list({ email, limit: 1 })
    const customer = customers.data[0] ?? await stripe.customers.create({ email })

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customer.id,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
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